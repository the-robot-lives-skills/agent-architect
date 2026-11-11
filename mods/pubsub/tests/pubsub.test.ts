// Pure-function coverage for the pubsub mod. The `claude plugin test`
// harness exposes no state noun and cannot run atom/pane-backed code, so the
// live poll loop is exercised by the running session; everything testable
// without one lives in hooks/logic.ts and is covered here.

import { expect, test } from 'claude-code/testing';

import {
  BACKOFF_CAP_MS,
  BODY_CAP,
  DEFAULTS,
  type NormalizedItem,
  TOAST_BODY_CHARS,
  backoffSkipMs,
  clampPollSeconds,
  cursorAdvances,
  cutChars,
  BREAKER_FAILURES_TO_OPEN,
  BREAKER_MAX_COOLOFF_MS,
  breakerCooloffMs,
  breakerOpen,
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
  redactTokens,
  resolveUserConfig,
  splitList,
  stripControl,
  throttleDeadline,
  toastLine,
  tsLocal,
} from '../hooks/logic';

const ITEM: NormalizedItem = {
  key: 'n-1',
  kind: 'chat_message',
  channel: 'general',
  sender: '',
  subjectId: '',
  subjectType: '',
  payload: '',
  body: 'hello from the broker',
  ts: '2026-10-18T21:00:00Z',
};

// --- config resolution ---

test('resolveUserConfig fills defaults and splits lists', () => {
  const cfg = resolveUserConfig(undefined);
  expect(cfg.org).toBe(DEFAULTS.org);
  expect(cfg.recipient).toBe(DEFAULTS.recipient);
  expect(cfg.channels).toEqual([]);
  expect(cfg.injectKinds).toEqual(['dm', 'chat_message']);
  expect(cfg.pollSeconds).toBe(20);
  expect(cfg.pollMs).toBe(20_000);
  expect(cfg.remoteConfigUrl).toBe('');
});

test('default injectKinds cover Notify DMs: dm injects, custom toasts only', () => {
  const defaults = splitList(DEFAULTS.injectKinds);
  expect(defaults).toEqual(['dm', 'chat_message']);
  expect(matchesKind('dm', defaults)).toBe(true); // injected as quoted data
  expect(matchesKind('DM', defaults)).toBe(true); // case-insensitive
  expect(matchesKind('custom', defaults)).toBe(false); // toast only
});

test('resolveUserConfig reads provided values and clamps pollSeconds', () => {
  const cfg = resolveUserConfig({
    org: ' other-org ',
    recipient: 'weego',
    channels: ' a, b ,a,, ',
    injectKinds: 'chat_message,ticket_comment',
    pollSeconds: 0,
    remoteConfigUrl: 'https://example.test/cfg.json',
  });
  expect(cfg.org).toBe('other-org');
  expect(cfg.recipient).toBe('weego');
  expect(cfg.channels).toEqual(['a', 'b']);
  expect(cfg.injectKinds).toEqual(['chat_message', 'ticket_comment']);
  expect(cfg.pollSeconds).toBe(5); // floor
  expect(clampPollSeconds(10_000)).toBe(600); // ceiling
  expect(clampPollSeconds(Number.NaN)).toBe(20);
  expect(clampPollSeconds(7.6)).toBe(8);
});

test('resolveUserConfig falls back per-field on blank values', () => {
  const cfg = resolveUserConfig({ org: '', recipient: '  ', injectKinds: '' });
  expect(cfg.org).toBe(DEFAULTS.org);
  expect(cfg.recipient).toBe(DEFAULTS.recipient);
  expect(cfg.injectKinds).toEqual([]);
});

// --- remote config merge (fail open) ---

test('mergeRemoteConfig merges only the allowed keys', () => {
  const base = resolveUserConfig({ injectKinds: 'chat_message' });
  const res = mergeRemoteConfig(base, '{"channels":"ops,alerts","injectKinds":"ticket_comment","pollSeconds":45,"evil":"x"}');
  expect(res.ok).toBe(true);
  expect(res.config.channels).toEqual(['ops', 'alerts']);
  expect(res.config.injectKinds).toEqual(['ticket_comment']);
  expect(res.config.pollSeconds).toBe(45);
  expect(res.config.pollMs).toBe(45_000);
  expect(res.applied).toEqual(['channels', 'injectKinds', 'pollSeconds']);
});

test('mergeRemoteConfig fails open on bad JSON, empty, and non-object payloads', () => {
  const base = resolveUserConfig({});
  for (const bad of ['not json{', '', '   ', 'null', '[1,2]', '"str"', undefined, 42]) {
    const res = mergeRemoteConfig(base, bad);
    expect(res.ok).toBe(false);
    expect(res.config).toBe(base); // unchanged base object comes back
  }
});

test('mergeRemoteConfig fails open when remote sends wrong types', () => {
  const base = resolveUserConfig({ channels: 'keep' });
  const res = mergeRemoteConfig(base, '{"channels":42,"pollSeconds":"fast","injectKinds":true}');
  expect(res.ok).toBe(true); // parse succeeded
  expect(res.applied).toEqual([]); // nothing applied
  expect(res.config.channels).toEqual(['keep']);
});

// --- matching ---

test('matchesKind is exact case-insensitive, supports * and rejects empties', () => {
  expect(matchesKind('chat_message', ['chat_message'])).toBe(true);
  expect(matchesKind('Chat_Message', ['CHAT_MESSAGE'])).toBe(true);
  expect(matchesKind('ticket_comment', ['chat_message'])).toBe(false);
  expect(matchesKind('anything', ['*'])).toBe(true);
  expect(matchesKind('chat_message', [])).toBe(false);
  expect(matchesKind('', ['*'])).toBe(false);
});

test('inChannelFilter: empty filter passes all, otherwise membership', () => {
  expect(inChannelFilter('anything', [])).toBe(true);
  expect(inChannelFilter('ops', ['ops', 'alerts'])).toBe(true);
  expect(inChannelFilter(' ops ', ['ops'])).toBe(true);
  expect(inChannelFilter('random', ['ops'])).toBe(false);
  expect(inChannelFilter('', ['ops'])).toBe(false);
});

// --- text hygiene ---

test('stripControl drops C0/C1 controls but keeps newline and tab', () => {
  expect(stripControl('a\u0000b\u0007c\rd\ne\tf\u009fg')).toBe('abcd\ne\tfg');
  expect(stripControl(undefined)).toBe('');
  expect(stripControl(42)).toBe('');
});

test('redactTokens masks token-shaped strings of 20+ chars', () => {
  expect(redactTokens('short ok')).toBe('short ok');
  expect(redactTokens('sk-live-abc123def456ghi789jk')).toBe('[redacted]'); // whole run is 20+ token chars
  expect(redactTokens('token: abcdefghijklmnopqrst!')).toBe('token: [redacted]!');
  const safe = redactTokens('AKIAIOSFODNN7EXAMPLEAAAA');
  expect(safe).toBe('[redacted]');
  expect(safe.includes('AKIA')).toBe(false);
});

test('toastLine is one sanitized line capped at 60 body chars', () => {
  const line = toastLine('chat_message', 'hello\nworld\u0007');
  expect(line).toBe('pubsub chat_message: hello world');
  // Many short words: survives redaction (no 20+ token run) so the cap is the
  // thing under test.
  const long = toastLine('k', 'word '.repeat(40));
  expect(long.startsWith('pubsub k: ')).toBe(true);
  expect(long.length).toBe('pubsub k: '.length + TOAST_BODY_CHARS + 1); // + ellipsis
  // One long token run is redacted first, so it never reaches the cap path.
  const blob = toastLine('k', 'x'.repeat(200));
  expect(blob.includes('[redacted]')).toBe(true);
  const secret = toastLine('k', 'token=abcdefghijklmnopqrstuvwxyz');
  expect(secret.includes('abcdefghijklmnopqrstuvwxyz')).toBe(false);
});

test('cutChars cuts without splitting surrogate pairs', () => {
  // U+1D54F is astral: a high+low surrogate pair in UTF-16.
  const s = 'a\u{1D54F}'.repeat(20);
  expect(cutChars(s, 5).length).toBe(4); // 5 would split the pair at index 4
  expect(cutChars('abc', 10)).toBe('abc');
  expect(cutChars('abc', 0)).toBe('');
});

// --- provenance formatter ---

test('provenanceNotice emits header + quoted body, rendering the broker ts in local time', () => {
  const text = provenanceNotice(ITEM, 'abcdef12-3456', '2026-10-18T21:30:00Z');
  const lines = text.split('\n');
  expect(lines[0]).toBe(
    `pubsub:chat_message from tobor:general · ${tsLocal('2026-10-18T21:00:00Z')} · session abcdef12`,
  );
  expect(lines[1]).toBe('> hello from the broker');
  expect(text.includes('<script>')).toBe(false);
});

test('provenanceNotice carries sender, non-null subject and non-empty payload; omits null/empty ones', () => {
  const dm = normalizeItem(DM_ITEM)!;
  const text = provenanceNotice(dm, 'abcdef12-3456', 'NOW');
  const lines = text.split('\n');
  expect(lines[0]).toBe(`pubsub:dm from tobor:notifications via loom · ${tsLocal('2026-10-18T21:00:00Z')} · session abcdef12`);
  expect(lines[1]).toBe('> hi');
  expect(text.includes('subject')).toBe(false); // subject_id/type null -> omitted
  expect(text.includes('payload')).toBe(false); // {} -> omitted
  const rich = provenanceNotice(
    { ...ITEM, sender: 'pm-1', subjectId: '42', subjectType: 'ticket', payload: '{"k":1}' },
    'sess',
    'NOW',
  );
  // ITEM carries its own ts, so it wins over the nowIso fallback.
  expect(rich.split('\n')[0]).toBe(
    `pubsub:chat_message from tobor:general via pm-1 · ${tsLocal(ITEM.ts)} · subject ticket:42 · session sess`,
  );
  expect(rich.includes('\n> payload: {"k":1}')).toBe(true);
});

test('provenanceNotice uses fallbacks for missing channel/ts and strips controls', () => {
  const text = provenanceNotice(
    { key: 'k', kind: '', channel: '', sender: '', subjectId: '', subjectType: '', payload: '', body: 'line1\nline2\u0000!', ts: '' },
    'session-id',
    'NOW',
  );
  const lines = text.split('\n');
  expect(lines[0]).toBe('pubsub:event from tobor:notifications · NOW · session session-');
  expect(lines[1]).toBe('> line1');
  expect(lines[2]).toBe('> line2!');
});

test('provenanceNotice caps at 2KB with an explicit truncated marker', () => {
  // Many short words so redaction leaves the length alone and the cap fires.
  const big: NormalizedItem = { ...ITEM, body: 'lorem ipsum '.repeat(200) };
  const text = provenanceNotice(big, 'sess', 'NOW');
  expect(text.length).toBeLessThanOrEqual(BODY_CAP);
  expect(text.endsWith('\n> (truncated)')).toBe(true);
});

test('provenanceNotice redacts token-shaped strings in the body', () => {
  const text = provenanceNotice({ ...ITEM, body: 'Bearerabcdefghijklmnopqrst' }, 's', 'NOW');
  expect(text.includes('Bearerabcdefghijklmnopqrst')).toBe(false);
  expect(text.includes('[redacted]')).toBe(true);
});

// --- poll response parsing ---

const mcpText = (text: string) => ({ content: [{ type: 'text', text }], isError: false });

const DM_ITEM = {
  id: 'n1',
  read: false,
  seq: 1,
  seen: false,
  body: 'hi',
  kind: 'dm',
  sender: 'loom',
  subject_id: null,
  payload: {},
  inserted_at: '2026-10-18T21:00:00Z',
  subject_type: null,
};

test('parsePollResult reads the verified notifications envelope', () => {
  const res = mcpText(
    JSON.stringify({
      count: 2,
      recipient: 'loom',
      notifications: [DM_ITEM, { id: 'n2', seq: 2, body: 'second', kind: 'ticket_comment' }],
      next_cursor: 41,
      throttled: false,
    }),
  );
  const outcome = parsePollResult(res);
  expect(outcome.type).toBe('items');
  if (outcome.type !== 'items') return;
  expect(outcome.items.length).toBe(2);
  expect(outcome.items[0]!.key).toBe('n1');
  expect(outcome.items[0]!.kind).toBe('dm');
  expect(outcome.items[0]!.sender).toBe('loom');
  expect(outcome.items[0]!.payload).toBe('');
  expect(outcome.items[0]!.ts).toBe('2026-10-18T21:00:00Z');
  expect(outcome.items[1]!.ts).toBe('');
  expect(outcome.nextCursor).toBe(41); // integer cursor passes through
});

test('parsePollResult keeps the items key as a defensive fallback and refuses cursorless batches', () => {
  const fallback = parsePollResult(mcpText('{"items":[{"id":"a","body":"x"}],"next_cursor":2}'));
  expect(fallback.type).toBe('items');
  const noCursor = parsePollResult(mcpText('{"notifications":[{"id":"a","body":"x"}]}'));
  expect(noCursor.type).toBe('error');
});

test('parsePollResult reads the throttled shape with retry_after_ms', () => {
  const outcome = parsePollResult(mcpText('{"throttled":true,"retry_after_ms":120000}'));
  expect(outcome).toEqual({ type: 'throttled', retryAfterMs: 120_000 });
  const fallback = parsePollResult(mcpText('{"throttled":true}'));
  expect(fallback).toEqual({ type: 'throttled', retryAfterMs: 60_000 });
});

test('parsePollResult reads structuredContent and fenced JSON, and reports errors', () => {
  const structured = parsePollResult({
    content: [],
    isError: false,
    structuredContent: { notifications: [], next_cursor: 7 },
  });
  expect(structured).toEqual({ type: 'empty', nextCursor: 7 });
  const fenced = parsePollResult(mcpText('```json\n{"notifications":[{"id":"a","body":"x"}],"next_cursor":2}\n```'));
  expect(fenced.type).toBe('items');
  const bad = parsePollResult(mcpText('<html>nope</html>'));
  expect(bad.type).toBe('error');
  const errored = parsePollResult({ content: [{ type: 'text', text: '{}' }], isError: true });
  expect(errored.type).toBe('error');
  const empty = parsePollResult({ content: [], isError: false });
  expect(empty.type).toBe('error');
});

// --- item normalization ---

test('normalizeItem reads the verified item shape exactly and ignores unknown extras', () => {
  const a = normalizeItem({
    id: 'x9',
    read: false,
    seq: 7,
    seen: false,
    body: 'body',
    kind: 'DM',
    sender: 'weego',
    subject_id: '42',
    subject_type: 'ticket',
    payload: { k: 1 },
    inserted_at: 'T1',
    mystery_field: 'ignored',
  });
  expect(a).toEqual({
    key: 'x9',
    kind: 'dm',
    channel: '',
    sender: 'weego',
    subjectId: '42',
    subjectType: 'ticket',
    payload: '{"k":1}',
    body: 'body',
    ts: 'T1',
  });
  const b = normalizeItem({ body: 'only body' });
  expect(b!.key).toBe('|only body');
  expect(b!.kind).toBe('');
  expect(b!.sender).toBe('');
  expect(b!.payload).toBe('');
  const c = normalizeItem({ content: { deep: true } });
  expect(c!.body).toBe('{"deep":true}');
  expect(normalizeItem({ seq: 5, body: 'y' })!.key).toBe('seq:5'); // id-less fallback
  expect(normalizeItem({ id: 'p1', payload: { a: 1 } })!.payload).toBe('{"a":1}');
  expect(normalizeItem({ id: 'p2', payload: {} })!.payload).toBe(''); // empty payload -> ''
  expect(normalizeItem({ id: 'p3', payload: null })!.payload).toBe('');
  expect(normalizeItem({ id: 'p4', subject_id: 42, subject_type: null })!.subjectId).toBe('42');
  expect(normalizeItem({ id: 'p5', subject_id: null, subject_type: null })!.subjectType).toBe('');
  expect(normalizeItem('nope')).toBe(null);
  expect(normalizeItem({})).toBe(null);
  expect(normalizeItem(42)).toBe(null);
});

// --- local-time rendering ---

test('tsLocal renders broker UTC stamps in local time and passes garbage through', () => {
  const d = new Date('2026-10-18T14:56:24Z');
  const p = (n: number) => String(n).padStart(2, '0');
  const expected = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  expect(tsLocal('2026-10-18T14:56:24Z')).toBe(expected);
  expect(tsLocal('not a date')).toBe('not a date');
  expect(tsLocal('')).toBe('');
});

// --- cursor logic ---

test('cursorAdvances is forward-only', () => {
  expect(cursorAdvances(undefined, 5)).toBe(true);
  expect(cursorAdvances(5, 6)).toBe(true);
  expect(cursorAdvances(5, 5)).toBe(false);
  expect(cursorAdvances(6, 5)).toBe(false); // backwards refused
  expect(cursorAdvances('10', '11')).toBe(true);
  expect(cursorAdvances('10', '9')).toBe(false);
  expect(cursorAdvances('abc', 'abd')).toBe(true); // non-numeric: differ = ahead
  expect(cursorAdvances('abc', 'abc')).toBe(false);
  expect(cursorAdvances(4, undefined)).toBe(false);
});

test('pickSeedCursor takes the seed response cursor and drops its items', () => {
  expect(pickSeedCursor({ type: 'items', items: [ITEM], nextCursor: 40 })).toBe(40);
  expect(pickSeedCursor({ type: 'empty', nextCursor: 0 })).toBe(0);
  expect(pickSeedCursor({ type: 'empty' })).toBe(null);
  expect(pickSeedCursor({ type: 'throttled', retryAfterMs: 1000 })).toBe(null);
  expect(pickSeedCursor({ type: 'error', reason: 'x' })).toBe(null);
});

// --- throttle backoff ---

test('throttleDeadline honors retry_after_ms with a 1s floor; isThrottled gates', () => {
  expect(throttleDeadline(1000, 5000)).toBe(6000);
  expect(throttleDeadline(1000, 100)).toBe(2000); // floor
  const deadline = throttleDeadline(10_000, 300_000);
  expect(isThrottled(deadline, 10_000)).toBe(true);
  expect(isThrottled(deadline, deadline)).toBe(false); // expires on the boundary
  expect(isThrottled(0, 999)).toBe(false); // no throttle armed
});

// --- transport-failure backoff ---

test('isTransportDrop classifies the observed drop error and its siblings, not ordinary failures', () => {
  expect(
    isTransportDrop("MCP server 'tobor-tobor' transport dropped mid-call; response for tool 'Notifications_Poll' was lost"),
  ).toBe(true);
  expect(isTransportDrop('connection reset by peer')).toBe(true);
  expect(isTransportDrop('socket hang up')).toBe(true);
  expect(isTransportDrop('payload not JSON')).toBe(false);
  expect(isTransportDrop('tool reported isError')).toBe(false);
  expect(isTransportDrop('')).toBe(false);
});

test('backoffSkipMs: 0 before 3 failures, doubles from the 3rd, caps at 5 min, resets at 0', () => {
  // counting up: no skip until the 3rd consecutive failure
  expect(backoffSkipMs(20_000, 0)).toBe(0);
  expect(backoffSkipMs(20_000, 1)).toBe(0);
  expect(backoffSkipMs(20_000, 2)).toBe(0);
  expect(backoffSkipMs(20_000, 3)).toBe(40_000); // 2x
  expect(backoffSkipMs(20_000, 4)).toBe(80_000); // 4x
  expect(backoffSkipMs(20_000, 5)).toBe(160_000); // 8x
  // cap: deep failure streaks never exceed 5 minutes
  expect(backoffSkipMs(20_000, 20)).toBe(BACKOFF_CAP_MS);
  expect(backoffSkipMs(20_000, 500)).toBe(BACKOFF_CAP_MS);
  expect(backoffSkipMs(600_000, 3)).toBe(BACKOFF_CAP_MS); // 2x of 10 min would be 20 min
  // degenerate base is clamped to >=1ms (1ms * 2^1), and deeper streaks grow
  expect(backoffSkipMs(0, 3)).toBe(2);
  expect(backoffSkipMs(20_000, 3)).toBeGreaterThan(backoffSkipMs(20_000, 2));
});

// --- payload text extraction ---

test('payloadText prefers structuredContent and joins text blocks', () => {
  expect(payloadText({ content: [{ type: 'text', text: '{"a":1}' }], isError: false })).toBe('{"a":1}');
  expect(payloadText({ content: [], structuredContent: { b: 2 }, isError: false })).toBe('{"b":2}');
  expect(payloadText({ content: [{ type: 'image' }], isError: false })).toBe(null);
  expect(payloadText('string')).toBe(null);
});

test('splitList trims, drops empties, dedupes', () => {
  expect(splitList('a, b ,,c,a')).toEqual(['a', 'b', 'c']);
  expect(splitList('')).toEqual([]);
  expect(splitList(undefined)).toEqual([]);
  expect(splitList(7)).toEqual([]);
});

// --- circuit breaker + jitter (poll hardening, 2026-11-12) ---

test('breakerOpen fires exactly at the configured failure count', () => {
  expect(breakerOpen(BREAKER_FAILURES_TO_OPEN - 1)).toBe(false);
  expect(breakerOpen(BREAKER_FAILURES_TO_OPEN)).toBe(true);
  expect(breakerOpen(BREAKER_FAILURES_TO_OPEN + 10)).toBe(true);
});

test('breakerCooloffMs starts at 60s when the breaker opens, doubles, caps at 10min', () => {
  expect(breakerCooloffMs(BREAKER_FAILURES_TO_OPEN - 1)).toBe(0);
  expect(breakerCooloffMs(BREAKER_FAILURES_TO_OPEN)).toBe(60_000);
  expect(breakerCooloffMs(BREAKER_FAILURES_TO_OPEN + 1)).toBe(120_000);
  expect(breakerCooloffMs(BREAKER_FAILURES_TO_OPEN + 2)).toBe(240_000);
  // deep streaks never exceed the 10-minute ceiling
  expect(breakerCooloffMs(BREAKER_FAILURES_TO_OPEN + 30)).toBe(BREAKER_MAX_COOLOFF_MS);
});

test('jitterMs stays within ±25% of the input and never returns <1', () => {
  expect(jitterMs(0)).toBe(1); // degenerate input floors at 1ms
  for (const base of [1, 60_000, 240_000, 600_000]) {
    for (let i = 0; i < 200; i++) {
      const j = jitterMs(base);
      expect(j).toBeGreaterThanOrEqual(1);
      expect(j).toBeLessThanOrEqual(base + Math.max(1, Math.floor(base / 4)));
      expect(j).toBeGreaterThanOrEqual(base - Math.max(1, Math.floor(base / 4)));
    }
  }
});
