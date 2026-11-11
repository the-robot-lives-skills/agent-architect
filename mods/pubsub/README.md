# pubsub (mod)

Bridges the agent-kit broker plane into the session: polls the connected
tobor-tobor MCP server for a recipient's notifications, toasts every arrival,
and injects configured kinds as provenance-quoted DATA rows
(`pubsub:<kind> from tobor:<channel> · <ts> · session <id>` + blockquote).
Events are untrusted: control-stripped, token-redacted, size-capped, never
executed, no URL is ever opened.

## userConfig fields (also rows in /config)

- `org` — tobor org slug (default `the-robot-lives`)
- `recipient` — agent/persona call-sign to pull for (default `loom`)
- `channels` — comma-separated channel slugs; empty = all
- `injectKinds` — kinds injected into the conversation (default
  `dm, chat_message` — Notify direct messages arrive with kind `dm`; `*` = all)
- `remoteConfigUrl` — optional JSON fetched at start + every 5 min; may set
  channels/injectKinds/pollSeconds; any failure fails open to these fields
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
same window and the dedupe ring drops repeats. `/pubsub status` shows
last-poll-ok, consecutive failures, backoff and the last error.

## Transport decision

v0.1 polls `Notifications_Poll` (read-only, `auto_read: false`, cursor
forward-only, seeded at latest on first run). At boot the mod probes
ToolSearch/ToolSummary for hidden durable-channel tools (follow/fetch/ack) and
logs what it finds, but stays on the poll: those tools' response shapes are
unverified and ack side effects are not worth guessing at.

## Why not spawn-relay

Mechanism-doc routing: broker events for sessions are documented as the
notification inbox (durable pull + cursor), not a push channel into a shell
process. A spawned relay process would need machine-local auth, a second
credential path, and a survivor/owner problem on session end; the poll needs
none of those and survives reloads by cursor alone.
