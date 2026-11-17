// Pure logic for the pubsub mod: config resolution/merge, poll-response
// parsing, item normalization, untrusted-text sanitization (strip/redact/
// cap), provenance formatting, and cursor/throttle transitions.
//
// No `$` calls in here — the plugin test harness runs pure functions only,
// so everything the tests must cover lives in this module. `register.ts`
// wires these into the engine.

// --- config ---

export const DEFAULTS = {
  org: 'the-robot-lives',
  recipient: 'loom',
  channels: '',
  // Notify direct messages arrive with kind "dm" (verified live); chat_message
  // kept for broader events. userConfig may narrow the list.
  injectKinds: 'dm, chat_message',
  remoteConfigUrl: '',
  // AGENTK-266: explicit host allowlist — remote config stays OFF unless a
  // URL is set AND its host is listed in this local field.
  remoteConfigHosts: '',
  pollSeconds: 20,
} as const;

export const MIN_POLL_SECONDS = 5;
export const MAX_POLL_SECONDS = 600;
/** Remote config re-fetch cadence (spec: every 5 min). */
export const REMOTE_REFRESH_MS = 5 * 60 * 1000;
/** Injection row total cap, characters. */
export const BODY_CAP = 2048;
/** Toast body preview, characters after the kind prefix. */
export const TOAST_BODY_CHARS = 60;
/** In-memory dedupe ring cap (spec: last 50 events). */
export const CACHE_CAP = 50;
/** Most items one poll asks for; a larger answer is refused (AGENTK-266). Must stay <= CACHE_CAP. */
export const POLL_MAX = 20;

export type ResolvedConfig = {
  org: string;
  recipient: string;
  channels: string[];
  injectKinds: string[];
  remoteConfigUrl: string;
  remoteConfigHosts: string[];
  pollSeconds: number;
  pollMs: number;
};

/** "a,b , c" -> ["a","b","c"]; deduped, empty parts dropped. */
export function splitList(value: unknown): string[] {
  if (typeof value !== 'string') return [];
  const out: string[] = [];
  for (const part of value.split(',')) {
    const slug = part.trim();
    if (slug !== '' && !out.includes(slug)) out.push(slug);
  }
  return out;
}

export function clampPollSeconds(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return DEFAULTS.pollSeconds;
  return Math.min(MAX_POLL_SECONDS, Math.max(MIN_POLL_SECONDS, Math.round(n)));
}

function str(value: unknown, fallback: string): string {
  const s = typeof value === 'string' ? value.trim() : '';
  return s === '' ? fallback : s;
}

// --- remote config gating (AGENTK-266) ---

/**
 * SECONDARY gate (defense-in-depth, AGENTK-266): the built-in host family a
 * remote config URL may point at even when remote config is explicitly
 * enabled. A bare entry matches that host exactly; a `*.host` entry matches
 * subdomains of host (not the apex). This applies IN ADDITION to the PRIMARY
 * gate (remoteConfigHosts + validateRemoteConfigUrl) — a URL must pass both.
 */
export const REMOTE_HOST_ALLOWLIST = ['agentonomi.com', '*.noizu.com'] as const;

/**
 * SECONDARY gate (AGENTK-266): a remote config URL is usable only over https,
 * with no credentials embedded, from a host on the built-in allowlist.
 * Anything else fails CLOSED to remote-config-off (the feature is default-off:
 * only a local userConfig value can enable it, and a disallowed value is
 * dropped here before any fetch path can see it).
 */
export function remoteUrlAllowed(url: string, allowlist: readonly string[] = REMOTE_HOST_ALLOWLIST): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:') return false;
  if (parsed.username !== '' || parsed.password !== '') return false;
  const host = parsed.hostname.toLowerCase();
  return allowlist.some((entry) => {
    const e = entry.trim().toLowerCase();
    if (e.startsWith('*.')) {
      const suffix = e.slice(1); // '.noizu.com'
      return host.endsWith(suffix) && host.length > suffix.length;
    }
    return host === e;
  });
}

/**
 * userConfig options -> runtime config. Fails closed to defaults per field:
 * a missing/blank/ill-typed value never fails the load (the harness refuses
 * required fields with no value, so nothing here may be load-fatal).
 */
export function resolveUserConfig(options: Record<string, unknown> | undefined | null): ResolvedConfig {
  const o: Record<string, unknown> = options ?? {};
  const pollSeconds = clampPollSeconds(o['pollSeconds']);
  return {
    org: str(o['org'], DEFAULTS.org),
    recipient: str(o['recipient'], DEFAULTS.recipient),
    // A key the config omitted falls back to its DEFAULT; a key present but
    // blank means the user turned the list off deliberately -> empty.
    channels: splitList(o['channels'] === undefined ? DEFAULTS.channels : o['channels']),
    injectKinds: splitList(o['injectKinds'] === undefined ? DEFAULTS.injectKinds : o['injectKinds']),
    remoteConfigUrl: remoteUrlAllowed(str(o['remoteConfigUrl'], '')) ? str(o['remoteConfigUrl'], '') : '',
    remoteConfigHosts: splitList(
      o['remoteConfigHosts'] === undefined ? DEFAULTS.remoteConfigHosts : o['remoteConfigHosts'],
    ),
    pollSeconds,
    pollMs: pollSeconds * 1000,
  };
}

export type MergeResult = {
  config: ResolvedConfig;
  ok: boolean;
  error?: string;
  applied: string[];
};

/**
 * Merge a remote JSON config over the userConfig base. Remote may set
 * channels / injectKinds / pollSeconds only; anything else is ignored (the
 * URL and its allowlist are local-only — a remote payload can never repoint
 * the fetch target). channels and injectKinds are NARROW-ONLY (AGENTK-266):
 * each remote list can only take entries away from the local one, so a remote
 * payload cannot widen what reaches the session.
 * Any fetch/parse/type problem leaves the local base config in force (ok: false).
 */
export function mergeRemoteConfig(base: ResolvedConfig, rawText: unknown): MergeResult {
  if (typeof rawText !== 'string' || rawText.trim() === '') {
    return { config: base, ok: false, error: 'remote config empty', applied: [] };
  }
  if (rawText.length > REMOTE_CONFIG_MAX_CHARS) {
    return { config: base, ok: false, error: 'remote config too large', applied: [] };
  }
  let data: unknown;
  try {
    data = JSON.parse(stripJsonFence(rawText));
  } catch {
    return { config: base, ok: false, error: 'remote config not JSON', applied: [] };
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return { config: base, ok: false, error: 'remote config not an object', applied: [] };
  }
  const d = data as Record<string, unknown>;
  const merged: ResolvedConfig = { ...base };
  const applied: string[] = [];
  if (typeof d['channels'] === 'string') {
    // AGENTK-266: narrow-only, like injectKinds. An empty filter means "every
    // channel", so a remote payload must never be able to empty or swap it.
    merged.channels = narrowChannels(base.channels, splitList(d['channels']));
    applied.push('channels (narrow-only)');
  }
  if (typeof d['injectKinds'] === 'string') {
    // AGENTK-266: narrow-only merge — a hostile payload can turn kinds off,
    // never on.
    merged.injectKinds = narrowInjectKinds(base.injectKinds, splitList(d['injectKinds']));
    applied.push('injectKinds (narrow-only)');
  }
  if (typeof d['pollSeconds'] === 'number') {
    merged.pollSeconds = clampPollSeconds(d['pollSeconds']);
    merged.pollMs = merged.pollSeconds * 1000;
    applied.push('pollSeconds');
  }
  return { config: merged, ok: true, applied };
}

// --- text hygiene (untrusted event bodies) ---

/**
 * Invisible format characters that can hide or reorder text (AGENTK-266):
 * U+200B-U+200F (zero-width, marks), U+202A-U+202E (bidi embedding/override),
 * U+2060-U+2064 (word joiner, invisible operators), U+2066-U+2069 (bidi
 * isolates), U+061C (Arabic letter mark), U+FEFF (BOM) and U+E0000-U+E007F
 * (tag characters).
 */
function isInvisibleFormat(code: number): boolean {
  return (
    (code >= 0x200b && code <= 0x200f) ||
    (code >= 0x202a && code <= 0x202e) ||
    (code >= 0x2060 && code <= 0x2064) ||
    (code >= 0x2066 && code <= 0x2069) ||
    code === 0x061c ||
    code === 0xfeff ||
    (code >= 0xe0000 && code <= 0xe007f)
  );
}

/**
 * Drops C0 controls (except \n and \t), \r, and C1 controls. The Unicode line
 * and paragraph separators (U+2028, U+2029) become \n, so a renderer that
 * breaks on them cannot start a line the quoting never saw. Bidi embedding,
 * override and isolate controls (U+202A–U+202E, U+2066–U+2069) are dropped:
 * they can reorder what a reader sees. Everything else passes through; sizing
 * happens after.
 */
export function stripControl(text: unknown): string {
  if (typeof text !== 'string') return '';
  let out = '';
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code === 0x09 || code === 0x0a) {
      out += ch;
    } else if (code === 0x2028 || code === 0x2029) {
      out += '\n';
    } else if (code < 0x20 || (code >= 0x7f && code <= 0x9f)) {
      // dropped control
    } else if (isInvisibleFormat(code)) {
      // dropped bidi, zero-width, joiner and tag characters
    } else {
      out += ch;
    }
  }
  return out;
}

/**
 * Redacts obvious token-shaped strings (20+ of [A-Za-z0-9_-]) as [redacted].
 * Over-matches on long words by design: toasts and injections must never
 * carry a credential.
 */
export function redactTokens(text: string): string {
  return text.replace(/[A-Za-z0-9_-]{20,}/g, '[redacted]');
}

/** stripControl + redactTokens, the minimum hygiene for any surfaced text. */
export function sanitize(text: unknown): string {
  return redactTokens(stripControl(text));
}

/** Cap for one untrusted field of the provenance header, characters. */
export const HEADER_FIELD_CAP = 64;
/** Cap for the kind (header and toast), characters. */
export const HEADER_KIND_CAP = 32;

/**
 * One untrusted broker field (kind, channel, sender, subject, timestamp) made
 * safe to sit on the provenance header line (AGENTK-266): controls stripped,
 * every whitespace run — newlines and tabs included — folded to one space,
 * trimmed, runs of 40+ token characters redacted, and cut to `max` characters
 * with an ellipsis. The result never contains a line break, so no field can
 * start a line of its own or outgrow its cap. The 40-character threshold keeps
 * slugs and UUIDs readable; bodies keep the stricter 20 (`redactTokens`).
 */
export function headerField(value: unknown, max: number = HEADER_FIELD_CAP): string {
  const flat = stripControl(value)
    .replace(/·/g, '.') // the header's own field separator: a field cannot forge a segment
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[A-Za-z0-9_-]{40,}/g, '[redacted]');
  if (flat.length <= max) return flat;
  return `${cutChars(flat, Math.max(1, max - 1))}…`;
}

/** One-line toast form: `pubsub <kind>: <first 60 chars>`, sanitized. */
export function toastLine(kind: string, body: unknown): string {
  const clean = sanitize(body).replace(/[\n\t]+/g, ' ').trim();
  const cut = cutChars(clean, TOAST_BODY_CHARS);
  const suffix = clean.length > cut.length ? '…' : '';
  const label = headerField(kind, HEADER_KIND_CAP);
  return `pubsub ${label !== '' ? label : 'event'}: ${cut}${suffix}`;
}

// --- matching ---

/** Exact (case-insensitive) kind match; `*` in the list matches everything. */
export function matchesKind(kind: string, injectKinds: readonly string[]): boolean {
  if (injectKinds.length === 0) return false;
  const k = kind.trim().toLowerCase();
  if (k === '') return false;
  return injectKinds.some((want) => want === '*' || want.toLowerCase() === k);
}

/** Empty filter = every channel passes; otherwise trimmed slug membership. */
export function inChannelFilter(channel: string, channels: readonly string[]): boolean {
  if (channels.length === 0) return true;
  const c = channel.trim();
  if (c === '') return false;
  return channels.includes(c);
}

// --- poll response parsing ---

/**
 * The verified broker envelope (Notifications_Get, live): {"count", "recipient",
 * "notifications": [...], "next_cursor": <integer>, "throttled": false}.
 * "items" is kept as a defensive fallback key.
 */
export type NormalizedItem = {
  key: string;
  kind: string;
  channel: string;
  sender: string;
  subjectId: string;
  subjectType: string;
  /** Compact JSON of a non-empty payload object; '' when absent/empty. */
  payload: string;
  body: string;
  ts: string;
};

export type PollOutcome =
  | { type: 'items'; items: NormalizedItem[]; nextCursor: number | string }
  | { type: 'empty'; nextCursor?: number | string }
  | { type: 'throttled'; retryAfterMs: number }
  | { type: 'error'; reason: string };

/** Concatenated text of an McpToolResult, preferring structuredContent. */
export function payloadText(result: unknown): string | null {
  if (typeof result !== 'object' || result === null) return null;
  const r = result as { structuredContent?: unknown; content?: unknown };
  if (r.structuredContent !== undefined && r.structuredContent !== null) {
    try {
      return JSON.stringify(r.structuredContent);
    } catch {
      // fall through to text blocks
    }
  }
  if (!Array.isArray(r.content)) return null;
  const texts: string[] = [];
  for (const block of r.content) {
    if (typeof block === 'object' && block !== null) {
      const b = block as { type?: unknown; text?: unknown };
      if (b.type === 'text' && typeof b.text === 'string') texts.push(b.text);
    }
  }
  return texts.length === 0 ? null : texts.join('\n');
}

/** Strips a ```json fence if the whole payload is fenced. */
export function stripJsonFence(text: string): string {
  const t = text.trim();
  const m = /^```(?:json)?\s*\n([\s\S]*?)\n```$/.exec(t);
  return m && m[1] !== undefined ? m[1].trim() : t;
}

/** A string cursor: short, from a safe charset (AGENTK-266). */
const CURSOR_STRING = /^[A-Za-z0-9._:-]{1,64}$/;

/**
 * The one cursor check, for a broker `next_cursor` and for a stored cursor
 * (AGENTK-266): a safe non-negative integer, or a short string from a safe
 * charset. Anything else is `undefined` and the caller keeps its cursor.
 */
export function asCursor(value: unknown): number | string | undefined {
  if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) return value;
  if (typeof value === 'string' && CURSOR_STRING.test(value)) return value;
  return undefined;
}

/**
 * Parses a Notifications_Get / Notifications_Poll MCP result into a PollOutcome.
 * Both shapes handled: `{items, next_cursor}` and `{throttled, retry_after_ms}`.
 * `maxItems` is the maximum the caller asked for; more rows than that is an error.
 */
export function parsePollResult(result: unknown, maxItems: number = Number.POSITIVE_INFINITY): PollOutcome {
  if (typeof result === 'object' && result !== null && (result as { isError?: unknown }).isError === true) {
    return { type: 'error', reason: 'tool reported isError' };
  }
  const text = payloadText(result);
  if (text === null) return { type: 'error', reason: 'no text payload' };
  let data: unknown;
  try {
    data = JSON.parse(stripJsonFence(text));
  } catch {
    return { type: 'error', reason: 'payload not JSON' };
  }
  if (typeof data !== 'object' || data === null) return { type: 'error', reason: 'payload not an object' };
  const d = data as Record<string, unknown>;

  if (d['throttled'] === true) {
    const raw = typeof d['retry_after_ms'] === 'number' ? d['retry_after_ms'] : Number(d['retry_after_ms']);
    const ms = Number.isFinite(raw) && raw > 0 ? raw : 60_000;
    return { type: 'throttled', retryAfterMs: ms };
  }

  const nextCursor = asCursor(d['next_cursor']);
  const rawItems = Array.isArray(d['notifications'])
    ? d['notifications']
    : Array.isArray(d['items'])
      ? d['items']
      : undefined;
  if (rawItems === undefined) {
    // No items array at all: treat as an empty poll, cursor kept if given.
    return nextCursor === undefined ? { type: 'empty' } : { type: 'empty', nextCursor };
  }
  // AGENTK-266: the broker was asked for at most `maxItems`; a larger answer is
  // refused whole (nothing delivered, cursor kept) rather than trimmed.
  if (rawItems.length > maxItems) return { type: 'error', reason: 'batch larger than requested' };
  const items: NormalizedItem[] = [];
  for (const raw of rawItems) {
    const item = normalizeItem(raw);
    if (item !== null) items.push(item);
  }
  if (items.length === 0 && nextCursor === undefined) return { type: 'empty' };
  if (items.length === 0) return { type: 'empty', nextCursor };
  return nextCursor === undefined
    ? { type: 'error', reason: 'items without next_cursor' }
    : { type: 'items', items, nextCursor };
}

function pickString(raw: Record<string, unknown>, keys: readonly string[]): string {
  for (const k of keys) {
    const v = raw[k];
    if (typeof v === 'string' && v.trim() !== '') return v.trim();
    if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  }
  return '';
}

/** Nullable string-or-number field -> trimmed string; null/undefined/other -> ''. */
function nullableStr(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

/** Non-empty object -> compact JSON; empty object, null, or anything else -> ''. */
function payloadJson(value: unknown): string {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return '';
  const keys = Object.keys(value);
  if (keys.length === 0) return '';
  try {
    return JSON.stringify(value);
  } catch {
    return '';
  }
}

const ISO_TS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,9})?(Z|[+-]\d{2}:\d{2})$/;

/**
 * Exact-shape reader for the verified broker item: {id, read, seq, seen,
 * body, kind, sender, subject_id|null, payload:{}, inserted_at, subject_type|null}.
 * Unknown extra fields are ignored; the secondary probes are defensive only.
 * Returns null only for non-object rows.
 */
export function normalizeItem(raw: unknown): NormalizedItem | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const d = raw as Record<string, unknown>;
  let body = pickString(d, ['body', 'text']);
  if (body === '') {
    const content = d['content'];
    if (typeof content === 'string' && content.trim() !== '') body = content.trim();
    else if (typeof content === 'object' && content !== null) {
      try {
        body = JSON.stringify(content);
      } catch {
        body = '';
      }
    }
  }
  // AGENTK-266: a timestamp is kept only in strict ISO-8601 shape; anything else
  // becomes '' (so planItem treats the item as historical and skips it).
  const rawTs = pickString(d, ['inserted_at', 'created_at', 'timestamp', 'ts']);
  const ts = ISO_TS.test(rawTs) ? rawTs : '';
  let key = pickString(d, ['id']);
  if (key === '' && typeof d['seq'] === 'number' && Number.isFinite(d['seq'])) key = `seq:${d['seq']}`;
  if (key === '') key = `${ts}|${body.slice(0, 80)}`;
  if (body === '' && key === '|') return null;
  return {
    key,
    kind: pickString(d, ['kind', 'event_kind']).toLowerCase(),
    channel: pickString(d, ['channel', 'channel_slug', 'channel_name', 'room']),
    sender: pickString(d, ['sender', 'from']),
    subjectId: nullableStr(d['subject_id']),
    subjectType: nullableStr(d['subject_type']),
    payload: payloadJson(d['payload']),
    body,
    ts,
  };
}

// --- provenance formatting ---

/**
 * Broker ts (ISO-8601 UTC, e.g. 2026-10-18T14:56:24Z) rendered in LOCAL time
 * (house convention); unparseable input passes through unchanged.
 */
export function tsLocal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

/** "ticket" + "42" -> "ticket:42"; either side alone stands in; both empty -> ''. */
function subjectLabel(subjectType: string, subjectId: string): string {
  if (subjectType !== '' && subjectId !== '') return `${subjectType}:${subjectId}`;
  return subjectType !== '' ? subjectType : subjectId;
}

/** Smallest total the notice is ever held to, so a tiny `cap` still leaves room for a header. */
export const MIN_NOTICE_CAP = 64;

const TRUNCATED_LINE = '> (truncated)';

/**
 * The provenance header: ONE line, built only from fields that went through
 * `headerField` (AGENTK-266). The broker controls kind, channel, sender,
 * subject and timestamp; none of them can break the line, so nothing a sender
 * writes there can pose as a second header or as unquoted text. Bounded: the
 * fixed text plus the per-field caps come to at most 346 characters.
 */
export function provenanceHeader(item: NormalizedItem, sessionId: string, nowIso: string): string {
  const kind = headerField(item.kind, HEADER_KIND_CAP);
  const source = headerField(item.channel);
  let header = `pubsub:${kind !== '' ? kind : 'event'} from tobor:${source !== '' ? source : 'notifications'}`;
  const sender = headerField(item.sender);
  if (sender !== '') header += ` via ${sender}`;
  header += ` · ${headerField(tsLocal(item.ts !== '' ? item.ts : nowIso), HEADER_KIND_CAP)}`;
  const subject = subjectLabel(headerField(item.subjectType, HEADER_KIND_CAP), headerField(item.subjectId));
  if (subject !== '') header += ` · subject ${subject}`;
  header += ` · session ${headerField(sessionId.slice(0, 8), 8)}`;
  return header;
}

/**
 * Block-quotes `lines` into at most `budget` characters. Every line it emits
 * starts with "> " — a line cut short and the "(truncated)" marker included —
 * so no cut can leave body text outside the quote (AGENTK-266). Returns '' when
 * the budget cannot hold even the marker.
 */
export function quoteLines(lines: readonly string[], budget: number): string {
  const all = lines.map((line) => `> ${line}`).join('\n');
  if (all.length <= budget) return all;
  if (budget < TRUNCATED_LINE.length) return '';
  const room = budget - TRUNCATED_LINE.length - 1; // the marker and the newline before it
  const out: string[] = [];
  let used = 0;
  for (const line of lines) {
    const sep = out.length === 0 ? 0 : 1;
    const left = room - used - sep;
    if (left < 2) break; // not even an empty "> " line fits
    const quoted = `> ${line}`;
    if (quoted.length <= left) {
      out.push(quoted);
      used += sep + quoted.length;
      continue;
    }
    out.push(cutChars(quoted, left)); // left >= 2, so the "> " prefix survives the cut
    break;
  }
  out.push(TRUNCATED_LINE);
  return out.join('\n');
}

/**
 * The injection row: line 1 the provenance header, then the body (plus a
 * payload line when the item carries one) as block-quoted DATA. Never phrased
 * as instructions. Two guarantees hold for any input (AGENTK-266): the header
 * is the only line that does not start with "> ", and the whole row is at
 * most `max(cap, MIN_NOTICE_CAP)` characters, with an explicit `(truncated)`
 * marker when the body was cut.
 */
export function provenanceNotice(
  item: NormalizedItem,
  sessionId: string,
  nowIso: string,
  cap: number = BODY_CAP,
): string {
  const limit = Math.max(MIN_NOTICE_CAP, cap);
  const header = cutChars(provenanceHeader(item, sessionId, nowIso), limit);
  const full = item.payload === '' ? item.body : `${item.body}\npayload: ${item.payload}`;
  const quoted = quoteLines(sanitize(full).split('\n'), limit - header.length - 1); // header + newline
  return quoted === '' ? header : `${header}\n${quoted}`;
}

/** Cuts to at most max characters without splitting a surrogate pair. */
export function cutChars(text: string, max: number): string {
  if (max <= 0) return '';
  if (text.length <= max) return text;
  let end = max;
  const last = text.charCodeAt(max - 1);
  const next = max < text.length ? text.charCodeAt(max) : 0;
  if (last >= 0xd800 && last <= 0xdbff && next >= 0xdc00 && next <= 0xdfff) end = max - 1;
  return text.slice(0, end);
}

// --- cursor + throttle state ---

export type CursorValue = number | string;

/**
 * Forward-only: a new cursor is taken only when it moves ahead of the old
 * one (numeric compare when both sides are numeric), or when both are
 * non-numeric and differ. Equal or backwards cursors are refused.
 */
export function cursorAdvances(oldCursor: CursorValue | undefined, newCursor: CursorValue | undefined): boolean {
  if (newCursor === undefined) return false;
  if (oldCursor === undefined) return true;
  const o = typeof oldCursor === 'number' ? oldCursor : Number(oldCursor);
  const n = typeof newCursor === 'number' ? newCursor : Number(newCursor);
  if (Number.isFinite(o) && Number.isFinite(n)) return n > o;
  return String(newCursor) !== String(oldCursor);
}

// --- what to do with one polled item (AGENTK-266) ---

/** Clock difference tolerated between this machine and the broker when judging "before we started". */
export const HISTORY_SKEW_MS = 2 * 60 * 1000;

/**
 * True when an item predates this listener's first start for the recipient
 * and must never be delivered: its broker timestamp is more than
 * HISTORY_SKEW_MS older than `sinceMs`. An item with no readable timestamp
 * counts as historical (fail closed): unknown age means not delivered.
 *
 * This replaces "seed the cursor at latest". The broker has no such read: a
 * `cursor: 0, max: 1` pull returns the OLDEST notification and its seq
 * (verified live 2026-11-17), so a cursor seeded that way starts at the
 * beginning of history. Age is judged per item instead, whatever the cursor.
 */
export function isHistorical(itemTs: string, sinceMs: number): boolean {
  const at = Date.parse(itemTs);
  if (!Number.isFinite(at)) return true;
  return at < sinceMs - HISTORY_SKEW_MS;
}

export type ItemPlan = 'skip-seen' | 'skip-channel' | 'skip-history' | 'toast-only' | 'inject';

/**
 * The one decision the poll loop makes per item, checked in this order:
 * already consumed on an earlier pass over the same window; outside the
 * channel filter (an item with no channel passes a configured filter, as
 * before); older than the listener (`isHistorical`); a kind the user did not
 * ask to have injected; otherwise inject.
 */
export function planItem(
  item: NormalizedItem,
  cfg: Pick<ResolvedConfig, 'channels' | 'injectKinds'>,
  sinceMs: number,
  seen: ReadonlySet<string>,
): ItemPlan {
  if (seen.has(item.key)) return 'skip-seen';
  if (item.channel !== '' && !inChannelFilter(item.channel, cfg.channels)) return 'skip-channel';
  if (isHistorical(item.ts, sinceMs)) return 'skip-history';
  if (!matchesKind(item.kind, cfg.injectKinds)) return 'toast-only';
  return 'inject';
}

/** Injection attempts for one item before it is dropped so the cursor can move on. */
export const INJECT_MAX_ATTEMPTS = 3;

export type InjectRetry = { key: string; attempts: number };

/**
 * Books one failed injection of `key`. `giveUp` turns true on the
 * INJECT_MAX_ATTEMPTS-th failure in a row of the same item: the caller then
 * treats the item as consumed, so one row the session keeps failing to store
 * cannot hold the cursor, and every later event, forever. A different key
 * starts a fresh count.
 */
export function noteInjectFailure(prev: InjectRetry | null, key: string): { retry: InjectRetry; giveUp: boolean } {
  const attempts = prev !== null && prev.key === key ? prev.attempts + 1 : 1;
  return { retry: { key, attempts }, giveUp: attempts >= INJECT_MAX_ATTEMPTS };
}

/** What one delivery attempt came to: kept by the session, refused by a hook (final), or it threw. */
export type InjectOutcome = 'stored' | 'refused' | 'failed';

/** The side effects drainItems asks its caller to perform. */
export type DrainPorts = {
  /** Shows the item to the person (toast, counters). */
  announce: (item: NormalizedItem) => void;
  /** Stores the item as a notice. */
  inject: (item: NormalizedItem) => Promise<InjectOutcome>;
  /** Adds the key to the dedupe ring that `DrainState.seen` reads. */
  remember: (key: string) => void;
};

export type DrainState = {
  cfg: Pick<ResolvedConfig, 'channels' | 'injectKinds'>;
  sinceMs: number;
  /** The live dedupe ring: `ports.remember` adds to this same set. */
  seen: ReadonlySet<string>;
  /** The failed item carried over from the last window, if any. */
  retry: InjectRetry | null;
  cursor: CursorValue | undefined;
};

export type DrainResult = {
  /** A failed injection stopped the window: the same window is fetched again. */
  held: boolean;
  /** The cursor to store, or undefined to keep the one in `DrainState`. */
  cursor: CursorValue | undefined;
  delivered: number;
  historySkipped: number;
  /** Items given up on after INJECT_MAX_ATTEMPTS failures in a row. */
  dropped: number;
  retry: InjectRetry | null;
};

/**
 * Works through one polled window in order and says what the caller must keep
 * (AGENTK-266). Every decision of the items branch lives here so a test can
 * make an injection fail, which the engine's test kit cannot.
 *
 * The cursor moves only when the whole window was consumed. An injection that
 * failed stops the window and holds the cursor, so the next poll fetches the
 * same window again; the items consumed on the first pass are in the dedupe
 * ring by then and are skipped, so nothing is stored twice. The failed item is
 * tried again, and after INJECT_MAX_ATTEMPTS failures in a row it is dropped so
 * it cannot hold every later event. A retried item is announced again.
 */
export async function drainItems(
  items: readonly NormalizedItem[],
  nextCursor: CursorValue | undefined,
  state: DrainState,
  ports: DrainPorts,
): Promise<DrainResult> {
  const out: DrainResult = {
    held: false,
    cursor: undefined,
    delivered: 0,
    historySkipped: 0,
    dropped: 0,
    retry: state.retry,
  };
  for (const item of items) {
    const plan = planItem(item, state.cfg, state.sinceMs, state.seen);
    if (plan === 'skip-seen' || plan === 'skip-channel') continue;
    if (plan === 'skip-history') {
      out.historySkipped++;
      continue;
    }
    ports.announce(item);
    if (plan === 'toast-only') {
      ports.remember(item.key);
      continue;
    }
    const result = await ports.inject(item);
    if (result === 'failed') {
      const booked = noteInjectFailure(out.retry, item.key);
      out.retry = booked.retry;
      if (!booked.giveUp) {
        out.held = true; // cursor stays; this item is retried on the next poll
        return out;
      }
      out.dropped++;
    } else {
      out.delivered++;
    }
    out.retry = null;
    ports.remember(item.key); // final: stored, refused by a hook, or dropped
  }
  if (cursorAdvances(state.cursor, nextCursor)) out.cursor = nextCursor;
  return out;
}

/** Throttle deadline: honor retry_after_ms, at least 1 s, from now. */
export function throttleDeadline(nowMs: number, retryAfterMs: number): number {
  return nowMs + Math.max(1000, Math.round(retryAfterMs));
}

export function isThrottled(deadline: number, nowMs: number): boolean {
  return deadline > 0 && nowMs < deadline;
}

// --- transport-failure backoff ---

/** Backoff starts on the 3rd consecutive transport failure. */
export const BACKOFF_MIN_FAILURES = 3;
/** Backoff skip-window cap: 5 minutes. */
export const BACKOFF_CAP_MS = 5 * 60 * 1000;

/**
 * Skip window (ms) to add after a failed poll tick, from the base poll
 * interval: 0 before the 3rd consecutive failure, then doubling per further
 * failure (2x, 4x, 8x, ...) capped at BACKOFF_CAP_MS. Resetting is simply
 * counting back to 0 (skip 0 again).
 */
export function backoffSkipMs(baseMs: number, consecutiveFailures: number): number {
  if (consecutiveFailures < BACKOFF_MIN_FAILURES) return 0;
  const doubles = consecutiveFailures - BACKOFF_MIN_FAILURES + 1;
  return Math.min(BACKOFF_CAP_MS, Math.max(1, baseMs) * 2 ** doubles);
}

/**
 * Classifies a short failure reason as a transport drop (e.g. "MCP server
 * 'tobor' transport dropped mid-call; response ... was lost"). Tallying this
 * class separately lets us correlate drops with long-held calls.
 */
export function isTransportDrop(reason: string): boolean {
  return /transport|dropp|lost|disconnect|econn|reset|socket/i.test(reason);
}

// --- circuit breaker (poll hardening, 2026-11-12) ---

/** Consecutive failures at which the breaker opens (polling suspended). */
export const BREAKER_FAILURES_TO_OPEN = 5;
/** Breaker cooloff when it first opens. */
export const BREAKER_BASE_COOLOFF_MS = 60 * 1000;
/** Breaker cooloff ceiling: 10 minutes (hard-open, never busy-flapping). */
export const BREAKER_MAX_COOLOFF_MS = 10 * 60 * 1000;

/**
 * Cooloff (ms) to suspend polling once the breaker is open: 60s at 5
 * consecutive failures, doubling per further failure, capped at 10 minutes.
 * While open the tick loop stays alive but skips the MCP call entirely, so no
 * call can approach the client idle timeout during an outage.
 */
export function breakerCooloffMs(consecutiveFailures: number): number {
  if (consecutiveFailures < BREAKER_FAILURES_TO_OPEN) return 0;
  const doubles = consecutiveFailures - BREAKER_FAILURES_TO_OPEN;
  return Math.min(BREAKER_MAX_COOLOFF_MS, BREAKER_BASE_COOLOFF_MS * 2 ** doubles);
}

export function breakerOpen(consecutiveFailures: number): boolean {
  return consecutiveFailures >= BREAKER_FAILURES_TO_OPEN;
}

/**
 * ±25% jitter around a wait (jittered exponential backoff): keeps concurrent
 * listeners off a synchronized retry beat so a recovering broker is not hit by
 * a thundering herd of polls at the same instant.
 */
export function jitterMs(ms: number): number {
  const half = Math.max(1, Math.floor(ms / 4));
  return Math.max(1, ms - half + Math.floor(Math.random() * (half * 2 + 1)));
}

// --- remote config security (AGENTK-266) ---

/** A remote config response longer than this many characters is refused unparsed. */
export const REMOTE_CONFIG_MAX_CHARS = 65536;

/** Wait the broker is asked to hold a poll: below the poll period, never the whole of it. */
export const POLL_WAIT_MS = 5_000;

/** `wait_ms` for a poll period: at most POLL_WAIT_MS and at least one second under the period. */
export function pollWaitMs(pollMs: number): number {
  return Math.min(POLL_WAIT_MS, Math.max(0, pollMs - 1000));
}

/** A tick running this long (ms) no longer blocks the next one: its poll is presumed stuck (AGENTK-266). */
export const TICK_STALE_MS = 120_000;

/** May a new tick start? Yes when none runs, or the running one began TICK_STALE_MS or more ago. */
export function tickMayStart(ticking: boolean, startedAtMs: number, nowMs: number): boolean {
  return !ticking || nowMs - startedAtMs >= TICK_STALE_MS;
}

/** Remote config URLs must be https — no http, no other scheme. */
export const REMOTE_CONFIG_SCHEME = 'https:';

export type RemoteUrlCheck = { ok: true; url: string } | { ok: false; error: string };

/**
 * The fetch-time gate — validates a remoteConfigUrl BEFORE it is ever fetched
 * (AGENTK-266), and is sufficient on its own: it does not rely on any earlier
 * check having run. A URL is a fetch target only when it is absolute, https,
 * carries no credentials, names a host on the explicit local allowlist
 * (remoteConfigHosts userConfig; exact match, so a subdomain is not covered by
 * its parent) AND that host is inside the built-in family (`family`,
 * REMOTE_HOST_ALLOWLIST by default). Fails closed: a refused URL is never
 * fetched, and an empty local allowlist disables remote config entirely even
 * when a URL is set.
 */
export function validateRemoteConfigUrl(
  raw: unknown,
  allowedHosts: readonly string[],
  family: readonly string[] = REMOTE_HOST_ALLOWLIST,
): RemoteUrlCheck {
  if (typeof raw !== 'string' || raw.trim() === '') return { ok: false, error: 'no url' };
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return { ok: false, error: 'not an absolute URL' };
  }
  if (url.protocol !== REMOTE_CONFIG_SCHEME) {
    return { ok: false, error: `scheme ${url.protocol} refused (https only)` };
  }
  if (url.username !== '' || url.password !== '') {
    return { ok: false, error: 'credentials in the URL refused' };
  }
  if (url.port !== '') return { ok: false, error: 'explicit port refused' };
  const host = url.hostname.toLowerCase();
  if (!allowedHosts.some((h) => h.toLowerCase() === host)) {
    return { ok: false, error: `host ${host} not on the remoteConfigHosts allowlist` };
  }
  if (!remoteUrlAllowed(url.toString(), family)) {
    return { ok: false, error: `host ${host} outside the built-in host family` };
  }
  return { ok: true, url: url.toString() };
}

/**
 * Remote payloads may only NARROW the channel filter, never widen it
 * (AGENTK-266). An empty local filter means "every channel", so the remote
 * list then becomes the filter. A non-empty local filter keeps only the
 * entries the remote list also names. A remote list that would leave nothing
 * (empty, or sharing no entry with the local one) is ignored and the local
 * filter kept: an empty filter means "all", so emptying it would widen.
 */
export function narrowChannels(base: readonly string[], remote: readonly string[]): string[] {
  if (remote.length === 0) return [...base];
  if (base.length === 0) return [...remote];
  const kept = base.filter((channel) => remote.includes(channel));
  return kept.length === 0 ? [...base] : kept;
}

/**
 * Remote payloads may only NARROW injectKinds, never widen (AGENTK-266): the
 * merged list is the intersection of the local base and the remote list.
 * `*` in the base admits whatever the remote lists; a remote `*` survives
 * only when the base itself carries it. Widening is structurally impossible,
 * so no confirmation prompt is needed.
 */
export function narrowInjectKinds(base: readonly string[], remote: readonly string[]): string[] {
  const baseSet = new Set(base.map((k) => k.trim().toLowerCase()));
  const out: string[] = [];
  for (const kind of remote) {
    const k = kind.trim().toLowerCase();
    if (k === '') continue;
    const admitted = k === '*' ? baseSet.has('*') : baseSet.has(k) || baseSet.has('*');
    if (admitted && !out.includes(k)) out.push(k);
  }
  return out;
}
