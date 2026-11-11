// pubsub mod — runtime wiring.
//
// Bridges the agent-kit broker plane into the session: polls the connected
// tobor-tobor MCP server for this recipient's notifications, toasts every
// arrival, and injects configured kinds as provenance-quoted DATA rows.
//
// Layout: every untrusted-data and state-transition rule lives in ./logic.ts
// as a pure function (the plugin test harness covers pure functions only);
// this file wires them to `$`. Every `$`-taking helper is a top-level
// function declaration taking ($, rt): the engine's `$`-flow scan follows `$`
// into those and nowhere else. Timer callbacks capture the `$` they were
// armed with (the documented clock pattern — `$.clock.every(ms, () =>
// $.ui.status(...))`); `$` itself is never bound into state, and a hot
// reload rebuilds both the state and its timers under the new engine.

import type { EngineInterface, Register, Timer } from 'claude-code';

import {
  BACKOFF_MIN_FAILURES,
  BREAKER_FAILURES_TO_OPEN,
  CACHE_CAP,
  REMOTE_REFRESH_MS,
  type CursorValue,
  type NormalizedItem,
  type PollOutcome,
  type ResolvedConfig,
  backoffSkipMs,
  breakerCooloffMs,
  breakerOpen,
  cursorAdvances,
  inChannelFilter,
  isThrottled,
  isTransportDrop,
  jitterMs,
  matchesKind,
  mergeRemoteConfig,
  normalizeItem,
  parsePollResult,
  payloadText,
  pickSeedCursor,
  provenanceNotice,
  resolveUserConfig,
  throttleDeadline,
  toastLine,
} from './logic';

const SERVER = 'tobor-tobor';
const POLL_TOOL = 'Notifications_Poll';
const GET_TOOL = 'Notifications_Get';
// Fast-return poll: long-held MCP calls (25s wait_ms) repeatedly dropped on
// this transport ("transport dropped mid-call") while short calls never do.
// 5s keeps the call short; the poll interval already bounds delivery latency
// (worst case ~pollSeconds + 5s).
const POLL_WAIT_MS = 5_000;
const POLL_MAX = 20;
const THROTTLE_CATCHUP_SLACK_MS = 250;

// --- per-register-instance state (one record per module load) ---

type Runtime = {
  baseConfig: ResolvedConfig;
  cfg: ResolvedConfig;
  sessionId: string;
  cursor: CursorValue | undefined;
  seeded: boolean;
  paused: boolean;
  booted: boolean;
  booting: boolean;
  pollTimer: Timer | null;
  throttleTimer: Timer | null;
  remoteTimer: Timer | null;
  throttleUntil: number;
  backoffUntil: number;
  breakerOpenUntil: number;
  breakerAnnounced: boolean;
  consecutiveFailures: number;
  dropCount: number;
  lastPollOk: number;
  lastError: string;
  seen: string[];
  seenSet: Set<string>;
  batchesReceived: number;
  throttlesHit: number;
  eventsSeen: number;
  lastEventTs: string;
  transportNote: string;
  lastInject: string;
};

function newRuntime(baseConfig: ResolvedConfig): Runtime {
  return {
    baseConfig,
    cfg: baseConfig,
    sessionId: '',
    cursor: undefined,
    seeded: false,
    paused: false,
    booted: false,
    booting: false,
    pollTimer: null,
    throttleTimer: null,
    remoteTimer: null,
    throttleUntil: 0,
    backoffUntil: 0,
    breakerOpenUntil: 0,
    breakerAnnounced: false,
    consecutiveFailures: 0,
    dropCount: 0,
    lastPollOk: 0,
    lastError: '',
    seen: [],
    seenSet: new Set<string>(),
    batchesReceived: 0,
    throttlesHit: 0,
    eventsSeen: 0,
    lastEventTs: '',
    transportNote: 'not probed',
    lastInject: '(none yet)',
  };
}

// --- small helpers ($-free) ---

function errText(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  return 'unknown error';
}

/** One-line, bounded reason for status surfaces and logs. */
function shortReason(err: unknown): string {
  return errText(err)
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, 140);
}

function storeKey(rt: Runtime): string {
  return `pubsub:cursor:${rt.cfg.org}:${rt.cfg.recipient}`;
}

function statusText(rt: Runtime): string {
  const cursor = rt.cursor === undefined ? '-' : String(rt.cursor);
  const breaker =
    rt.breakerOpenUntil > 0
      ? ` · circuit OPEN until ${new Date(rt.breakerOpenUntil).toISOString()}`
      : '';
  return `pubsub: ${rt.cfg.recipient}@${rt.cfg.org} · cursor ${cursor} · ${rt.paused ? 'paused' : 'active'}${breaker}`;
}

function remember(rt: Runtime, key: string): boolean {
  if (rt.seenSet.has(key)) return false;
  rt.seenSet.add(key);
  rt.seen.push(key);
  while (rt.seen.length > CACHE_CAP) {
    const dropped = rt.seen.shift();
    if (dropped !== undefined) rt.seenSet.delete(dropped);
  }
  return true;
}

// --- $-taking helpers (top-level declarations; the scan follows $ into these) ---

function logLine($: EngineInterface, rt: Runtime, text: string): void {
  try {
    $.ui.log(`pubsub: ${text}`);
  } catch {
    // logging must never take the listener down
  }
}

function showStatus($: EngineInterface, rt: Runtime): void {
  try {
    $.ui.status(statusText(rt));
  } catch {
    // non-fatal
  }
}

function loadStoredCursor($: EngineInterface, rt: Runtime): Promise<void> {
  return $.store
    .get(storeKey(rt))
    .then((stored) => {
      if (typeof stored === 'object' && stored !== null) {
        const raw = (stored as { cursor?: unknown }).cursor;
        if (typeof raw === 'number' && Number.isFinite(raw)) {
          rt.cursor = raw;
          rt.seeded = true;
          return;
        }
        if (typeof raw === 'string' && raw !== '') {
          rt.cursor = raw;
          rt.seeded = true;
        }
      }
    })
    .catch((err: unknown) => logLine($, rt, `cursor load failed (${errText(err)}); will seed from the broker`));
}

/** One probe for hidden durable-channel tools; decision recorded, v0.1 stays on the poll. */
async function probeTransport($: EngineInterface, rt: Runtime): Promise<void> {
  let text: string | null = null;
  try {
    const res = await $.mcp.call(SERVER, 'ToolSearch', { query: 'pubsub channel fetch ack follow', limit: 10 });
    text = payloadText(res);
  } catch (err) {
    logLine($, rt, `ToolSearch probe failed (${errText(err)}); trying ToolSummary`);
  }
  if (text === null) {
    try {
      const res = await $.mcp.call(SERVER, 'ToolSummary', { filter: 'PubSub' });
      text = payloadText(res);
    } catch (err) {
      rt.transportNote = `probe failed (${errText(err)}); Notifications_Poll`;
      logLine($, rt, `probe failed (${errText(err)}) — staying on Notifications_Poll`);
      return;
    }
  }
  const names = new Set<string>((text ?? '').match(/[A-Za-z_]*[Pp]ub[Ss]ub[A-Za-z_]*/g) ?? []);
  names.delete('PubSub');
  if (names.size > 0) {
    const found = [...names].slice(0, 5).join(', ');
    rt.transportNote = `durable tools present (${found}); using Notifications_Poll (shapes unverified)`;
    logLine(
      $,
      rt,
      `probe found ${[...names].join(', ')} — staying on Notifications_Poll for v0.1: response shapes unverified and the poll is read-only + cursor-safe`,
    );
  } else {
    rt.transportNote = 'no durable channel tools surfaced; Notifications_Poll';
    logLine($, rt, 'probe found no durable pubsub channel tools — Notifications_Poll transport confirmed');
  }
}

async function refreshRemoteConfig($: EngineInterface, rt: Runtime): Promise<void> {
  if (rt.cfg.remoteConfigUrl === '') return;
  try {
    const res = await $.http.fetch(rt.cfg.remoteConfigUrl);
    if (!res.ok) {
      logLine($, rt, `remote config HTTP ${res.status} — failing open to userConfig`);
      return;
    }
    const merged = mergeRemoteConfig(rt.baseConfig, res.text);
    if (!merged.ok) {
      logLine($, rt, `remote config unusable (${merged.error ?? 'unknown'}) — failing open to userConfig`);
      return;
    }
    const pollMsChanged = merged.config.pollMs !== rt.cfg.pollMs;
    rt.cfg = merged.config;
    logLine($, rt, `remote config applied: ${merged.applied.join(', ') || 'no changes'}`);
    if (pollMsChanged && rt.pollTimer !== null) {
      rt.pollTimer.cancel();
      rt.pollTimer = null;
      armPoll($, rt);
    }
  } catch (err) {
    logLine($, rt, `remote config fetch failed (${errText(err)}) — failing open to userConfig`);
  }
}

async function seed($: EngineInterface, rt: Runtime): Promise<void> {
  if (rt.seeded) return;
  let outcome: PollOutcome;
  try {
    const res = await $.mcp.call(SERVER, GET_TOOL, {
      organization: rt.cfg.org,
      recipient: rt.cfg.recipient,
      cursor: 0,
      max: 1,
      auto_read: false,
    });
    outcome = parsePollResult(res);
  } catch (err) {
    logLine($, rt, `seed call failed (${errText(err)}); will retry on the next tick`);
    return;
  }
  if (outcome.type === 'throttled') {
    armThrottleCatchup($, rt, outcome.retryAfterMs);
    return;
  }
  const seedCursor = pickSeedCursor(outcome);
  if (seedCursor === null) {
    logLine($, rt, 'seed response carried no cursor; will retry on the next tick');
    return;
  }
  rt.cursor = seedCursor;
  rt.seeded = true;
  await persistCursor($, rt);
  logLine($, rt, `seeded at latest (cursor ${String(rt.cursor)}); earlier notifications are skipped`);
  showStatus($, rt);
}

async function ensureBoot($: EngineInterface, rt: Runtime): Promise<void> {
  if (rt.booted || rt.booting) return;
  rt.booting = true;
  armPoll($, rt);
  try {
    rt.sessionId = await $.session.id();
    await $.command.register({
      name: 'pubsub',
      description: 'pubsub listener: status, pause, resume.',
      argumentHint: '[status|pause|resume]',
    });
    await loadStoredCursor($, rt);
    await refreshRemoteConfig($, rt);
    await probeTransport($, rt);
    await seed($, rt);
    if (rt.remoteTimer === null) {
      rt.remoteTimer = $.clock.every(REMOTE_REFRESH_MS, () => {
        void refreshRemoteConfig($, rt);
      });
    }
    rt.booted = true;
    showStatus($, rt);
    logLine($, rt, `listening ${rt.cfg.recipient}@${rt.cfg.org} — ${rt.transportNote}`);
  } catch (err) {
    logLine($, rt, `boot incomplete (${errText(err)}); the poll tick self-heals`);
  } finally {
    rt.booting = false;
  }
}

// --- timers ---

function armPoll($: EngineInterface, rt: Runtime): void {
  if (rt.pollTimer !== null) return;
  const periodMs = Math.max(1, rt.cfg.pollMs);
  rt.pollTimer = $.clock.every(periodMs, () => {
    void tick($, rt);
  });
}

function armThrottleCatchup($: EngineInterface, rt: Runtime, retryAfterMs: number): void {
  if (rt.throttleTimer !== null) rt.throttleTimer.cancel();
  rt.throttleTimer = $.clock.after(Math.max(1, retryAfterMs + THROTTLE_CATCHUP_SLACK_MS), () => {
    void tick($, rt);
  });
}

// --- poll tick ---

async function tick($: EngineInterface, rt: Runtime): Promise<void> {
  // The clock.every interval must outlive any single failure: NOTHING inside
  // tickBody may propagate. A rejected mcp.call or any throw lands here as
  // one counted, logged failure with a backoff window (logic.backoffSkipMs).
  // The cursor is untouched on failure: Notifications_Poll is read-only with
  // a client-held cursor (auto_read is false; next_cursor only ever lands
  // via store.set), so a lost response advances nothing anywhere — the next
  // successful poll re-fetches the same window and the dedupe ring drops
  // repeats.
  try {
    await tickBody($, rt);
  } catch (err) {
    try {
      const now = await $.clock.now();
      rt.consecutiveFailures++;
      rt.lastError = shortReason(err);
      if (isTransportDrop(rt.lastError)) rt.dropCount++; // tally the drop class separately
      rt.backoffUntil = now + jitterMs(backoffSkipMs(Math.max(1, rt.cfg.pollMs), rt.consecutiveFailures));
      // Circuit breaker: at BREAKER_FAILURES_TO_OPEN consecutive failures,
      // suspend the MCP call entirely for a jittered cooloff window (doubling
      // per further failure, capped) — half-open probes resume when it
      // elapses, and a success closes the breaker again.
      if (breakerOpen(rt.consecutiveFailures)) {
        rt.breakerOpenUntil = now + jitterMs(breakerCooloffMs(rt.consecutiveFailures));
        if (!rt.breakerAnnounced) {
          rt.breakerAnnounced = true;
          const secs = Math.round((rt.breakerOpenUntil - now) / 1000);
          try {
            $.ui.toast(
              `pubsub circuit OPEN — polling suspended ~${secs}s after ${rt.consecutiveFailures} consecutive failures (${rt.lastError})`,
            );
          } catch {
            // toast is best-effort; the status band still carries the state
          }
        }
        logLine(
          $,
          rt,
          `circuit OPEN until ${new Date(rt.breakerOpenUntil).toISOString()} (${rt.consecutiveFailures} failures)`,
        );
      }
      const backed = rt.consecutiveFailures >= BACKOFF_MIN_FAILURES ? ' — backing off' : '';
      logLine($, rt, `poll failed (${rt.lastError}); retrying next tick${backed}`);
      showStatus($, rt);
    } catch {
      // never let the failure handler itself throw into the clock
    }
  }
}

async function tickBody($: EngineInterface, rt: Runtime): Promise<void> {
  if (rt.paused) return;
  if (!rt.booted) {
    await ensureBoot($, rt);
    return;
  }
  const now = await $.clock.now();
  if (isThrottled(rt.throttleUntil, now)) return;
  if (isThrottled(rt.backoffUntil, now)) return; // transport-failure backoff
  // Circuit breaker OPEN: no MCP call at all until the cooloff elapses. When
  // it does, the next tick is a half-open probe — a failure re-opens with a
  // doubled cooloff (tick's breaker block), a success closes the breaker.
  if (now < rt.breakerOpenUntil) return;
  // Not wrapped: a rejection propagates to tick() and is counted there.
  const result = await $.mcp.call(SERVER, POLL_TOOL, {
    organization: rt.cfg.org,
    recipient: rt.cfg.recipient,
    ...(rt.cursor !== undefined ? { cursor: rt.cursor } : {}),
    auto_read: false,
    wait_ms: POLL_WAIT_MS,
    max: POLL_MAX,
  });
  const outcome = parsePollResult(result);
  rt.batchesReceived++;
  if (outcome.type === 'error') {
    // The broker answered — transport is up. Payload problems count as neither
    // failures (no backoff) nor successes; the reason is surfaced only.
    rt.lastError = outcome.reason;
    logLine($, rt, `poll unusable: ${outcome.reason}`);
    return;
  }
  // The broker answered and the payload parsed: reset the backoff machine and
  // close the circuit breaker.
  rt.lastPollOk = now;
  rt.consecutiveFailures = 0;
  rt.lastError = '';
  rt.backoffUntil = 0;
  if (rt.breakerOpenUntil !== 0 || rt.breakerAnnounced) {
    rt.breakerOpenUntil = 0;
    rt.breakerAnnounced = false;
    logLine($, rt, 'circuit CLOSED — broker answering again');
  }
  if (outcome.type === 'throttled') {
    rt.throttlesHit++;
    rt.throttleUntil = throttleDeadline(now, outcome.retryAfterMs);
    armThrottleCatchup($, rt, outcome.retryAfterMs);
    logLine($, rt, `throttled by broker; retrying in ~${Math.round(outcome.retryAfterMs / 1000)}s`);
    showStatus($, rt);
    return;
  }
  rt.throttleUntil = 0;
  if (outcome.type === 'empty') {
    if (outcome.nextCursor !== undefined && cursorAdvances(rt.cursor, outcome.nextCursor)) {
      rt.cursor = outcome.nextCursor;
      await persistCursor($, rt);
      showStatus($, rt);
    }
    return;
  }
  // items: deliver first, advance the cursor only after processing.
  let delivered = 0;
  for (const raw of outcome.items) {
    const item = normalizeItem(raw);
    if (item === null) continue;
    if (item.channel !== '' && !inChannelFilter(item.channel, rt.cfg.channels)) continue;
    if (!remember(rt, item.key)) continue;
    deliver($, rt, item);
    delivered++;
  }
  if (cursorAdvances(rt.cursor, outcome.nextCursor)) {
    rt.cursor = outcome.nextCursor;
    await persistCursor($, rt);
  }
  if (delivered > 0) showStatus($, rt);
}

function persistCursor($: EngineInterface, rt: Runtime): Promise<void> {
  return $.store
    .set(storeKey(rt), { cursor: rt.cursor, seededAt: new Date().toISOString() })
    .catch((err: unknown) => logLine($, rt, `cursor persist failed (${errText(err)})`));
}

// --- delivery (hybrid) ---

function deliver($: EngineInterface, rt: Runtime, item: NormalizedItem): void {
  rt.eventsSeen++;
  rt.lastEventTs = item.ts !== '' ? item.ts : new Date().toISOString();
  try {
    $.ui.toast(toastLine(item.kind, item.body));
  } catch {
    // non-fatal
  }
  if (!matchesKind(item.kind, rt.cfg.injectKinds)) return;
  const text = provenanceNotice(item, rt.sessionId, new Date().toISOString());
  // The promise callbacks write to rt only — no $ crosses a closure.
  void $.session
    .append({ message: { type: 'user', content: [{ type: 'text', text }] } })
    .then(
      (res) => {
        rt.lastInject = res.deny !== undefined ? `refused: ${res.deny}` : `stored (${res.uuid.slice(0, 8)})`;
      },
      (err: unknown) => {
        rt.lastInject = `failed: ${errText(err)}`;
      },
    );
}

// --- /pubsub command ---

async function runCommand($: EngineInterface, rt: Runtime, args: string): Promise<string> {
  const sub = args.trim().toLowerCase();
  if (sub === 'pause') {
    rt.paused = true;
    rt.pollTimer?.cancel();
    rt.pollTimer = null;
    rt.throttleTimer?.cancel();
    rt.throttleTimer = null;
    showStatus($, rt);
    return `pubsub paused (${statusText(rt)}). The store keeps the cursor.`;
  }
  if (sub === 'resume') {
    rt.paused = false;
    armPoll($, rt);
    showStatus($, rt);
    return `pubsub resumed (${statusText(rt)}).`;
  }
  if (sub !== '' && sub !== 'status') {
    return 'usage: /pubsub [status|pause|resume]';
  }
  const channels = rt.cfg.channels.length === 0 ? 'all' : rt.cfg.channels.join(', ');
  const kinds = rt.cfg.injectKinds.length === 0 ? '(none)' : rt.cfg.injectKinds.join(', ');
  const now = await $.clock.now();
  return [
    'pubsub listener',
    `session: ${rt.sessionId !== '' ? rt.sessionId : '(pending)'}`,
    `watching: ${rt.cfg.recipient}@${rt.cfg.org}`,
    `channels: ${channels}`,
    `inject kinds: ${kinds}`,
    `transport: ${POLL_TOOL} — ${rt.transportNote}`,
    `poll every: ${rt.cfg.pollSeconds}s (broker delivers at most one non-empty batch per recipient per 5 min)`,
    `cursor: ${rt.cursor === undefined ? '(unseeded)' : String(rt.cursor)} ${rt.seeded ? '(seeded)' : '(unseeded)'}`,
    `batches received: ${rt.batchesReceived} · throttles hit: ${rt.throttlesHit} · events seen: ${rt.eventsSeen}`,
    `last poll ok: ${rt.lastPollOk === 0 ? '(never)' : new Date(rt.lastPollOk).toISOString()}`,
    `consecutive failures: ${rt.consecutiveFailures} · transport drops: ${rt.dropCount} · backoff until: ${rt.backoffUntil === 0 ? '-' : new Date(rt.backoffUntil).toISOString()}`,
    `circuit: ${rt.breakerOpenUntil > now ? `OPEN until ${new Date(rt.breakerOpenUntil).toISOString()}` : 'closed'} · opens at ${BREAKER_FAILURES_TO_OPEN} consecutive failures`,
    `last error: ${rt.lastError === '' ? '(none)' : rt.lastError}`,
    `last event: ${rt.lastEventTs === '' ? '(none)' : rt.lastEventTs}`,
    `last injection: ${rt.lastInject}`,
    `remote config: ${rt.cfg.remoteConfigUrl === '' ? '(none)' : rt.cfg.remoteConfigUrl}`,
    `state: ${rt.paused ? 'paused' : 'active'}`,
  ].join('\n');
}

// --- hooks ---

export const register: Register = (on, options) => {
  const rt = newRuntime(resolveUserConfig(options as Record<string, unknown> | undefined));

  on('session.start', async ($, e, next) => {
    await ensureBoot($, rt);
    return next(e);
  });

  // Hot-reload safety net: a reload drops this module's timers and never
  // re-fires session.start, so the next turn re-boots the listener.
  on('turn.start', ($, e, next) => {
    void ensureBoot($, rt);
    return next(e);
  });

  on('command.run', { command: 'pubsub' }, async ($, e) => {
    await ensureBoot($, rt);
    return { text: await runCommand($, rt, e.args) };
  });

  on('session.end', ($, e, next) => {
    rt.pollTimer?.cancel();
    rt.pollTimer = null;
    rt.throttleTimer?.cancel();
    rt.throttleTimer = null;
    rt.remoteTimer?.cancel();
    rt.remoteTimer = null;
    rt.paused = true;
    try {
      $.ui.status(undefined);
    } catch {
      // session is ending anyway
    }
    return next(e);
  });
};
