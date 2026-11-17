// pubsub mod — runtime wiring.
//
// Bridges the agent-kit broker plane into the session: polls the connected
// tobor-tobor MCP server for this recipient's notifications, toasts every
// arrival, and stores configured kinds as provenance-quoted notice rows. A
// notice is for the person at the terminal: the model never reads it
// (AGENTK-266), so broker text cannot steer the agent through this mod.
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
  HISTORY_SKEW_MS,
  INJECT_MAX_ATTEMPTS,
  POLL_MAX,
  REMOTE_CONFIG_MAX_CHARS,
  REMOTE_REFRESH_MS,
  type CursorValue,
  type InjectOutcome,
  type InjectRetry,
  type NormalizedItem,
  type ResolvedConfig,
  asCursor,
  backoffSkipMs,
  breakerCooloffMs,
  breakerOpen,
  cursorAdvances,
  drainItems,
  headerField,
  isThrottled,
  isTransportDrop,
  jitterMs,
  mergeRemoteConfig,
  parsePollResult,
  payloadText,
  pollWaitMs,
  tickMayStart,
  TICK_STALE_MS,
  provenanceNotice,
  resolveUserConfig,
  throttleDeadline,
  toastLine,
  validateRemoteConfigUrl,
} from './logic';

const SERVER = 'tobor-tobor';
const POLL_TOOL = 'Notifications_Poll';
// Fast-return poll: long-held MCP calls (25s wait_ms) repeatedly dropped on
// this transport ("transport dropped mid-call") while short calls never do.
// POLL_WAIT_MS (5s, logic.ts) keeps the call short; pollWaitMs() keeps it under
// the poll period so one call never outlasts the timer that starts the next.
const THROTTLE_CATCHUP_SLACK_MS = 250;

// --- per-register-instance state (one record per module load) ---

type Runtime = {
  baseConfig: ResolvedConfig;
  cfg: ResolvedConfig;
  sessionId: string;
  cursor: CursorValue | undefined;
  /** When this listener first started for the recipient, ms; 0 until known. Older events are never delivered. */
  sinceMs: number;
  commandRegistered: boolean;
  probed: boolean;
  /** The item whose injection last failed, and how many times in a row. */
  injectRetry: InjectRetry | null;
  historySkipped: number;
  injectDropped: number;
  paused: boolean;
  booted: boolean;
  booting: boolean;
  /** A tick is running: the next one returns at once (AGENTK-266). */
  ticking: boolean;
  /** When the running tick started, ms (valid while `ticking`). */
  tickStartedAt: number;
  /** Id of the newest tick; only that tick may clear `ticking`. */
  tickSeq: number;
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
    sinceMs: 0,
    commandRegistered: false,
    probed: false,
    injectRetry: null,
    historySkipped: 0,
    injectDropped: 0,
    paused: false,
    booted: false,
    booting: false,
    ticking: false,
    tickStartedAt: 0,
    tickSeq: 0,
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

/**
 * Error text for any surface the person reads (log, toast, `/pubsub`): one line,
 * no control or invisible characters, at most 140 characters (AGENTK-266). An
 * MCP error message is server-controlled, so it is cleaned where it is made.
 */
function errText(err: unknown): string {
  const raw = err instanceof Error ? err.message : typeof err === 'string' ? err : 'unknown error';
  return headerField(raw, 140);
}

/** One-line, bounded reason for status surfaces and logs. */
function shortReason(err: unknown): string {
  return errText(err);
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

/**
 * `sinceMs` for a listener that ran before AGENTK-266: its stored value has a
 * cursor and no `since`. That cursor is already past everything the listener
 * consumed, so every event after it is new to it and none is held back for
 * its age.
 */
const NO_AGE_LIMIT_MS = 1;

/**
 * Reads what an earlier session stored for this recipient: the cursor, and
 * `since`, the time the listener first started. Whatever is missing or
 * unreadable stays unset and boot fills it in.
 */
function loadStored($: EngineInterface, rt: Runtime): Promise<void> {
  return $.store
    .get(storeKey(rt))
    .then((stored) => {
      if (typeof stored !== 'object' || stored === null) return;
      const kept = stored as { cursor?: unknown; since?: unknown };
      const storedCursor = asCursor(kept.cursor);
      if (storedCursor !== undefined) rt.cursor = storedCursor;
      if (typeof kept.since === 'number' && Number.isFinite(kept.since) && kept.since > 0) {
        rt.sinceMs = kept.since;
      } else if (rt.cursor !== undefined) {
        rt.sinceMs = NO_AGE_LIMIT_MS;
      }
    })
    .catch((err: unknown) => logLine($, rt, `stored state unreadable (${errText(err)}); starting from now`));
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
      rt.transportNote = headerField(`probe failed (${errText(err)}); Notifications_Poll`, 140);
      logLine($, rt, `probe failed (${errText(err)}) — staying on Notifications_Poll`);
      return;
    }
  }
  const names = new Set<string>((text ?? '').match(/[A-Za-z_]*[Pp]ub[Ss]ub[A-Za-z_]*/g) ?? []);
  names.delete('PubSub');
  if (names.size > 0) {
    const found = [...names].slice(0, 5).join(', ');
    rt.transportNote = headerField(`durable tools present (${found}); using Notifications_Poll (shapes unverified)`, 140);
    logLine(
      $,
      rt,
      `probe found ${headerField([...names].join(', '), 140)} — staying on Notifications_Poll for v0.1: response shapes unverified and the poll is read-only + cursor-safe`,
    );
  } else {
    rt.transportNote = 'no durable channel tools surfaced; Notifications_Poll';
    logLine($, rt, 'probe found no durable pubsub channel tools — Notifications_Poll transport confirmed');
  }
}

async function refreshRemoteConfig($: EngineInterface, rt: Runtime): Promise<void> {
  if (rt.cfg.remoteConfigUrl === '') return;
  // AGENTK-266: a remote URL is fetched only when validateRemoteConfigUrl
  // passes it: https, no credentials, host on the explicit local allowlist
  // (remoteConfigHosts) and inside the built-in host family. Anything else
  // leaves remote config off: the URL is never fetched.
  const check = validateRemoteConfigUrl(rt.cfg.remoteConfigUrl, rt.cfg.remoteConfigHosts);
  if (!check.ok) {
    logLine($, rt, `remote config off (${check.error}); using local settings`);
    return;
  }
  try {
    const res = await $.http.fetch(check.url);
    if (!res.ok) {
      logLine($, rt, `remote config HTTP ${res.status} — failing open to userConfig`);
      return;
    }
    if (typeof res.text === 'string' && res.text.length > REMOTE_CONFIG_MAX_CHARS) {
      logLine($, rt, 'remote config too large — failing open to userConfig');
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

/**
 * Boot. AGENTK-266: there is no "seed the cursor at latest" call any more.
 * The broker cannot answer it (a `cursor: 0, max: 1` pull returns the oldest
 * notification), so a seeded cursor started at the beginning of history and a
 * failed seed left the cursor unknown. What stops history from replaying is
 * `sinceMs`: the time this listener first started for the recipient, stored
 * beside the cursor. The poll loop never delivers an event older than that
 * (logic.isHistorical), whatever the cursor says. Each step that must happen
 * once is flagged, so a boot retried after a failure repeats nothing.
 */
async function ensureBoot($: EngineInterface, rt: Runtime): Promise<void> {
  if (rt.booted || rt.booting) return;
  rt.booting = true;
  armPoll($, rt);
  try {
    rt.sessionId = await $.session.id();
    if (!rt.commandRegistered) {
      await $.command.register({
        name: 'pubsub',
        description: 'pubsub listener: status, pause, resume.',
        argumentHint: '[status|pause|resume]',
      });
      rt.commandRegistered = true;
    }
    await loadStored($, rt);
    if (rt.sinceMs === 0) {
      rt.sinceMs = await $.clock.now();
      await persistCursor($, rt);
      logLine(
        $,
        rt,
        `first start for ${rt.cfg.recipient}@${rt.cfg.org}: delivering events from now on; earlier ones are skipped`,
      );
    }
    await refreshRemoteConfig($, rt);
    if (!rt.probed) {
      await probeTransport($, rt);
      rt.probed = true;
    }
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
  // AGENTK-266: one tick at a time. The periodic timer and the throttle catch-up
  // timer both land here; a tick that started while another still runs would
  // fetch the same window and deliver it twice.
  // F3c: a tick open for TICK_STALE_MS or longer (a poll that never settles)
  // no longer blocks; a clock failure means "do not start".
  let startNow: number;
  try {
    startNow = await $.clock.now();
  } catch {
    return;
  }
  // No await between the check and the claim: two ticks cannot both pass.
  if (!tickMayStart(rt.ticking, rt.tickStartedAt, startNow)) return;
  if (rt.ticking) logLine($, rt, `previous poll still open after ${TICK_STALE_MS / 1000}s; starting a new one`);
  rt.ticking = true;
  rt.tickStartedAt = startNow;
  const mine = ++rt.tickSeq;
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
  } finally {
    // A late finish of a passed-over tick must not clear a newer tick's flag.
    if (rt.tickSeq === mine) rt.ticking = false;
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
    wait_ms: pollWaitMs(rt.cfg.pollMs),
    max: POLL_MAX,
  });
  const outcome = parsePollResult(result, POLL_MAX);
  rt.batchesReceived++;
  if (outcome.type === 'error') {
    // The broker answered — transport is up. Payload problems count as neither
    // failures (no backoff) nor successes; the reason is surfaced only.
    rt.lastError = headerField(outcome.reason, 140);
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
  // items, in order (AGENTK-266). logic.drainItems makes every decision: which
  // items are skipped, toasted or injected, whether a failed injection holds
  // the cursor, and when a failing item is dropped. This function only applies
  // what it returns.
  // The items are already normalized by parsePollResult: normalizing them a
  // second time read the wrong field names and lost the broker id, the subject
  // and the payload.
  const drained = await drainItems(
    outcome.items,
    outcome.nextCursor,
    { cfg: rt.cfg, sinceMs: rt.sinceMs, seen: rt.seenSet, retry: rt.injectRetry, cursor: rt.cursor },
    {
      announce: (item) => announce($, rt, item),
      inject: (item) => inject($, rt, item),
      remember: (key) => remember(rt, key),
    },
  );
  rt.injectRetry = drained.retry;
  rt.historySkipped += drained.historySkipped;
  if (drained.dropped > 0) {
    rt.injectDropped += drained.dropped;
    logLine($, rt, `dropped ${drained.dropped} event(s) after ${INJECT_MAX_ATTEMPTS} failed injections each`);
  }
  if (drained.cursor !== undefined) {
    rt.cursor = drained.cursor;
    await persistCursor($, rt);
  }
  if (drained.delivered > 0) showStatus($, rt);
}

function persistCursor($: EngineInterface, rt: Runtime): Promise<void> {
  const value = rt.cursor === undefined ? { since: rt.sinceMs } : { cursor: rt.cursor, since: rt.sinceMs };
  return $.store
    .set(storeKey(rt), value)
    .catch((err: unknown) => logLine($, rt, `cursor persist failed (${errText(err)})`));
}

// --- delivery (hybrid) ---

/** Counts an arrival and toasts it. Every delivered item is announced, injected or not. */
function announce($: EngineInterface, rt: Runtime, item: NormalizedItem): void {
  rt.eventsSeen++;
  rt.lastEventTs = headerField(item.ts !== '' ? item.ts : new Date().toISOString(), 140);
  try {
    $.ui.toast(toastLine(item.kind, item.body));
  } catch {
    // non-fatal
  }
}

/**
 * One injection attempt, awaited by the poll tick. AGENTK-266: broker text
 * enters the conversation as a `system` notice — a channel the model never
 * reads — never as a user-role row, closing the prompt-injection path. The
 * provenance quoting and hygiene caps stay: a future engine that surfaces
 * notices still meets an untrusted-data row, not instructions.
 */
async function inject($: EngineInterface, rt: Runtime, item: NormalizedItem): Promise<InjectOutcome> {
  const text = provenanceNotice(item, rt.sessionId, new Date().toISOString());
  try {
    const res = await $.session.append({ message: { type: 'system', content: [{ type: 'text', text }] } });
    if (res.deny !== undefined) {
      rt.lastInject = headerField(`refused: ${res.deny}`, 140);
      return 'refused';
    }
    rt.lastInject = `stored (${res.uuid.slice(0, 8)})`;
    return 'stored';
  } catch (err) {
    rt.lastInject = headerField(`failed: ${errText(err)}`, 140);
    return 'failed';
  }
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
    `cursor: ${rt.cursor === undefined ? '(none yet)' : String(rt.cursor)}`,
    `delivering events newer than: ${
      rt.sinceMs === 0
        ? '(pending)'
        : rt.sinceMs === NO_AGE_LIMIT_MS
          ? 'the stored cursor (no age limit)'
          : new Date(rt.sinceMs - HISTORY_SKEW_MS).toISOString()
    }`,
    `batches received: ${rt.batchesReceived} · throttles hit: ${rt.throttlesHit} · events seen: ${rt.eventsSeen}`,
    `history skipped: ${rt.historySkipped} · injections dropped: ${rt.injectDropped}`,
    `last poll ok: ${rt.lastPollOk === 0 ? '(never)' : new Date(rt.lastPollOk).toISOString()}`,
    `consecutive failures: ${rt.consecutiveFailures} · transport drops: ${rt.dropCount} · backoff until: ${rt.backoffUntil === 0 ? '-' : new Date(rt.backoffUntil).toISOString()}`,
    `circuit: ${rt.breakerOpenUntil > now ? `OPEN until ${new Date(rt.breakerOpenUntil).toISOString()}` : 'closed'} · opens at ${BREAKER_FAILURES_TO_OPEN} consecutive failures`,
    `last error: ${rt.lastError === '' ? '(none)' : rt.lastError}`,
    `last event: ${rt.lastEventTs === '' ? '(none)' : rt.lastEventTs}`,
    `last injection: ${rt.lastInject}`,
    `remote config: ${
      rt.cfg.remoteConfigUrl === ''
        ? 'off'
        : `${rt.cfg.remoteConfigUrl} · hosts ${rt.cfg.remoteConfigHosts.length === 0 ? 'NONE (allowlist empty — disabled)' : rt.cfg.remoteConfigHosts.join(', ')}`
    }`,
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
    // AGENTK-266: the answer is for the person alone; it goes in no model request.
    return { text: await runCommand($, rt, e.args), isTextDisplayOnly: true };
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
