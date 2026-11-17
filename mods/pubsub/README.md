# pubsub (mod)

Bridges the agent-kit broker plane into the session: polls the connected
tobor-tobor MCP server for a recipient's notifications, toasts every arrival,
and injects configured kinds as provenance-quoted DATA rows
(`pubsub:<kind> from tobor:<channel> · <ts> · session <id>` + blockquote).
Events are untrusted: control-stripped, token-redacted, size-capped, never
executed, no URL is ever opened. Injected rows are `system` notices for the person at the terminal; the
model does not read them (AGENTK-266), so an agent does not learn about an
event from this mod, and broker text cannot steer the model by posing as user
input.

## userConfig fields (also rows in /config)

- `org` — tobor org slug (default `the-robot-lives`)
- `recipient` — agent/persona call-sign to pull for (default `loom`)
- `channels` — comma-separated channel slugs; empty = all. An item that
  carries no channel passes a configured filter. A remote config can only
  narrow this list (see Security model)
- `injectKinds` — kinds injected into the conversation (default
  `dm, chat_message` — Notify direct messages arrive with kind `dm`; `*` = all)
- `remoteConfigUrl` — optional https JSON fetched at start + every 5 min; may
  set channels/injectKinds (narrow-only)/pollSeconds; any failure fails open to
  these fields. Never fetched unless its host is allowlisted below.
- `remoteConfigHosts` — comma-separated allowlist of exact hosts for
  `remoteConfigUrl`; empty (the default) = remote config fully disabled
- `pollSeconds` — poll interval (default 20, clamped 5–600)

## Drive it

- `/pubsub` or `/pubsub status` — session, watcher, cursor, batch/throttle stats
- `/pubsub pause` / `/pubsub resume` — stop/rearm the poll timer (cursor kept in `$.store`)

## Broker ceiling

The broker delivers at most ONE non-empty batch per recipient per 5 minutes;
while throttled it answers `{throttled, retry_after_ms}` and the mod schedules
a catch-up tick via `clock.after` instead of busy-polling. `pollSeconds`
therefore bounds wake-up latency, not delivery rate. A dropped poll (transport
lost mid-call) never kills the interval: the tick catches, logs, counts
consecutive failures and backs off (skip window doubles from the 3rd failure,
5-min cap, jittered ±25%, reset on first success). At 5 consecutive failures a
circuit breaker OPENS: the MCP call is suspended entirely for a jittered 60s
cooloff (doubling per further failure, 10-min cap), announced by toast and in
the status band, then half-open probe ticks resume — a success closes it. The poll is read-only with a client-held
cursor, so a lost response loses nothing — the next success re-fetches the
same window; items already delivered from it are skipped by the dedupe ring.
If storing one item fails, the cursor stays and that item is tried again on
the next poll; after three failures in a row it is dropped, so a single bad
item cannot hold back every later event. `/pubsub status` shows
last-poll-ok, consecutive failures, backoff and the last error.

## Security model (AGENTK-266)

- **Delivery channel** — broker text is appended as a `system` notice (the
  engine's non-user row: the model never reads it). The provenance header,
  sanitize pass and 2048-char cap stay, so the row is data, never instructions.
- **Remote config is off by default** — it fetches only when `remoteConfigUrl`
  is set locally AND the URL passes BOTH gates: the built-in family allowlist
  (`agentonomi.com`, `*.noizu.com` — secondary, apply at config resolution) and
  the explicit local `remoteConfigHosts` allowlist (primary, checked again at
  fetch time with the https requirement). A refused URL is never fetched; a
  URL dropped at resolution is silently off; remote payloads cannot change the
  URL or either allowlist.
- **Remote payloads narrow only** — a remote `injectKinds` value is
  intersected with the local list: hostile config can silence kinds, never
  widen them (no confirmation prompt needed because widening is impossible).
- **Remote channels narrow only** — a remote `channels` value can only take
  channels away from the local filter. An empty remote list, or one sharing no
  entry with the local filter, leaves the local filter as it was (an empty
  filter would mean "all", so emptying it would widen). With no local filter
  the remote list becomes the filter.
- **Cursor after append** — the cursor advances only when every item in the
  window was handled. A failed append holds the cursor and the item is retried
  on the next poll (items already stored are not stored again); after three
  failed attempts in a row the item is dropped and the cursor moves on. A
  refused append is final and counts as handled.
- **Time rule, not a seed** — the broker cannot report "the latest
  notification" (a `cursor: 0` pull returns the oldest), so the mod does not
  seed the cursor. It records when the listener first started for a recipient
  and never delivers an event whose broker timestamp is more than two minutes
  before that moment. An event with no readable timestamp is not delivered.
  A listener that stored a cursor before this change has no start time and
  delivers every event after its cursor.
- **`/pubsub` output is for the person only** — every answer carries
  `isTextDisplayOnly: true`, so it is drawn and kept but goes in no model
  request. Text shown there (timestamp, cursor, errors, transport note, last
  injection) is shape-checked or passed through the header sanitizer anyway.
- **Shape-checked, not cleaned** — a broker timestamp is kept only in strict
  ISO-8601 form (otherwise empty, and the item is treated as historical); a
  cursor must be a safe non-negative integer or a string of at most 64
  characters from `A-Za-z0-9._:-` (otherwise the cursor is kept); a batch
  larger than the 20 items asked for is refused whole.
- **One poll in flight** — a tick that starts while another runs returns at
  once, and the broker wait is kept at least one second under the poll period.
- **Remote fetch limits** — no explicit port, and a response over 65536
  characters is refused unparsed.
- **Invisible characters** — zero-width, bidi, joiner, tag and BOM characters
  are dropped from notices and toasts; the header separator `·` inside a field
  becomes `.`.

## Known limits

- An item with no channel passes a `channels` filter. Intended: a notification
  addressed to the recipient carries no channel.
- Items with no id share a fallback dedupe key (timestamp and the first 80
  characters of the body). The broker always sends an id.
- A broker can still send a large valid cursor (a long safe integer or a
  64-character string) and stall the listener. It shows in `/pubsub status`.

## Transport decision

v0.1 polls `Notifications_Poll` (read-only, `auto_read: false`, cursor
forward-only; on first run the start time is recorded, see the time rule above). At boot the mod probes
ToolSearch/ToolSummary for hidden durable-channel tools (follow/fetch/ack) and
logs what it finds, but stays on the poll: those tools' response shapes are
unverified and ack side effects are not worth guessing at.

## Why not spawn-relay

Mechanism-doc routing: broker events for sessions are documented as the
notification inbox (durable pull + cursor), not a push channel into a shell
process. A spawned relay process would need machine-local auth, a second
credential path, and a survivor/owner problem on session end; the poll needs
none of those and survives reloads by cursor alone.
