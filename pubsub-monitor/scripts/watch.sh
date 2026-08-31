#!/usr/bin/env bash
# pubsub-monitor member watcher: poll PubSub_FetchAll on an interval and emit
# one JSON event line per non-empty channel. Harness-agnostic — run it in a
# Monitor tool loop, or `--once` for a single iteration (smoke tests).
#
# Env:
#   TOBOR_MCP_URL      MCP endpoint (default https://tobor.locker/custom/675b1b4be7e3/mcp)
#   TOBOR_PUBSUB_TOKEN Bearer token (falls back to TOBOR_AUTH_TOKEN)
#   TOBOR_ORG          organization slug (default noizu-labs)
#   PUBSUB_PERSONA     my persona slug (required)
#   PUBSUB_INTERVAL    poll seconds (default 45)
#
# Output: silent when all channels are empty; otherwise one line per
# non-empty channel:
#   {"event":"pubsub_inbound","channel":"<id>","head_seq":N,"pending":N,"persona":"<slug>"}
# Errors go to stderr; transient failures never crash the loop.

set -euo pipefail

TOBOR_MCP_URL="${TOBOR_MCP_URL:-https://tobor.locker/custom/675b1b4be7e3/mcp}"
TOBOR_ORG="${TOBOR_ORG:-noizu-labs}"
PUBSUB_INTERVAL="${PUBSUB_INTERVAL:-45}"
PUBSUB_PERSONA="${PUBSUB_PERSONA:?PUBSUB_PERSONA is required (my persona slug)}"

TOKEN="${TOBOR_PUBSUB_TOKEN:-${TOBOR_AUTH_TOKEN:-}}"
if [ -z "$TOKEN" ]; then
  echo "watch.sh: no TOBOR_PUBSUB_TOKEN (or TOBOR_AUTH_TOKEN) set" >&2
  exit 1
fi

ONCE=0
if [ "${1:-}" = "--once" ]; then
  ONCE=1
fi

MCP_SESSION_ID=""
mcp_session_init() {
  local sid
  sid=$(curl -sS --max-time 30 -D - -o /dev/null \
        -X POST "$TOBOR_MCP_URL" \
        -H "Authorization: Bearer $TOKEN" \
        -H "Content-Type: application/json" \
        -H "Accept: application/json, text/event-stream" \
        --data '{"jsonrpc":"2.0","id":0,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"pubsub-watch","version":"1.0"}}}' 2>/dev/null \
        | tr -d '\r' | sed -n 's/^[Mm][Cc][Pp]-[Ss]ession-[Ii]d: //p') || true
  if [ -z "$sid" ]; then
    echo "watch.sh: MCP initialize returned no session id (continuing unsessioned)" >&2
    return 0
  fi
  MCP_SESSION_ID="$sid"
  curl -sS --max-time 30 -o /dev/null \
    -X POST "$TOBOR_MCP_URL" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -H "Accept: application/json, text/event-stream" \
    -H "Mcp-Session-Id: $MCP_SESSION_ID" \
    --data '{"jsonrpc":"2.0","method":"notifications/initialized"}' 2>/dev/null || true
}

fetch_all() {
  local body resp http_code payload
  body=$(printf '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"PubSub_FetchAll","arguments":{"organization":"%s","persona":"%s","limit":20}}}' \
    "$TOBOR_ORG" "$PUBSUB_PERSONA")
  local sid_args=()
  [ -n "$MCP_SESSION_ID" ] && sid_args=(-H "Mcp-Session-Id: $MCP_SESSION_ID")
  if ! resp=$(curl -sS --max-time 30 -w $'\n%{http_code}' \
        -X POST "$TOBOR_MCP_URL" \
        -H "Authorization: Bearer $TOKEN" \
        -H "Content-Type: application/json" \
        -H "Accept: application/json, text/event-stream" \
        "${sid_args[@]}" \
        --data "$body" 2>/dev/null); then
    echo "watch.sh: fetch failed (transient; continuing)" >&2
    return 0
  fi
  http_code="${resp##*$'\n'}"
  payload="${resp%$'\n'*}"
  if [ "$http_code" != "200" ]; then
    echo "watch.sh: HTTP $http_code from MCP (transient; continuing)" >&2
    return 0
  fi
  # SSE responses prefix event lines with "data:"; take the last event's payload
  if [[ "$payload" == *"data:"* ]]; then
    payload=$(printf '%s\n' "$payload" | sed -n 's/^data:[[:space:]]*//p' | tail -n 1)
  fi
  printf '%s' "$payload"
}

# Parse the MCP result payload and emit one event per non-empty channel.
# (Program passed via -c so stdin stays free for the piped payload — a
# heredoc here would override the pipe.)
EMIT_PY='
import json, sys

persona = sys.argv[1]
try:
    outer = json.load(sys.stdin)
except Exception:
    sys.exit(0)  # unparseable payload: stay silent, next poll retries
if not isinstance(outer, dict):
    sys.exit(0)
if "error" in outer:
    err = outer.get("error")
    msg = err.get("message") if isinstance(err, dict) else err
    print(f"watch.sh: JSON-RPC error from PubSub_FetchAll: {msg}", file=sys.stderr)
    sys.exit(0)
result = outer.get("result") or {}
if result.get("isError"):
    msg = "".join(c.get("text", "") for c in result.get("content") or []
                  if isinstance(c, dict)).strip()
    print(f"watch.sh: tool error from PubSub_FetchAll: {msg}", file=sys.stderr)
    sys.exit(0)
content = result.get("content") or []
text = "".join(c.get("text", "") for c in content if isinstance(c, dict))
try:
    data = json.loads(text)
except Exception:
    sys.exit(0)

channels = data if isinstance(data, list) else data.get("channels") or data.get("result") or []
if not isinstance(channels, list):
    sys.exit(0)
for ch in channels:
    if not isinstance(ch, dict):
        continue
    pending = ch.get("pending") or ch.get("pending_count") or 0
    head = ch.get("head_seq") or ch.get("head") or 0
    chan = ch.get("channel") or ch.get("id") or ch.get("name")
    if not chan or not (pending > 0 or head > 0):
        continue  # empty channel: silent
    print(json.dumps({"event": "pubsub_inbound", "channel": chan,
                      "head_seq": head, "pending": pending, "persona": persona}))
'

emit_events() {
  python3 -c "$EMIT_PY" "$PUBSUB_PERSONA"
}

mcp_session_init

while true; do
  fetch_all | emit_events
  [ "$ONCE" -eq 1 ] && break
  sleep "$PUBSUB_INTERVAL"
done
