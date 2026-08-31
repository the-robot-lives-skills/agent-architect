#!/usr/bin/env bash
# pubsub-monitor foreman-side watchdog: sweep the roster with Notify pings and
# report members that never ponged. Harness-agnostic — run in a Monitor loop,
# or `--once` for a single sweep. Members are only ever REFERENCED in emitted
# events; the foreman skill owns relaunch decisions. Never message a stopped
# member from this script — it only reports.
#
# Env:
#   TOBOR_MCP_URL         MCP endpoint (default https://tobor.locker/custom/675b1b4be7e3/mcp)
#   TOBOR_PUBSUB_TOKEN    Bearer token (falls back to TOBOR_AUTH_TOKEN)
#   TOBOR_ORG             organization slug (default noizu-labs)
#   WATCHDOG_LEAD         foreman persona slug (required; ping sender + pong recipient)
#   WATCHDOG_ROSTER_SLUG  roster instruction slug, e.g. team-roster-<project> (required)
#   WATCHDOG_INTERVAL     sweep seconds (default 600)
#
# Output: silent on an all-healthy sweep; otherwise one line per member with
# no pong this sweep:
#   {"event":"member_offline","member":"<slug>","strikes":N}
# Strikes persist in ${TMPDIR:-/tmp}/pubsub-watchdog-<lead>.json and reset on
# a pong. The first sweep only primes state (pings + cursor) and stays silent.

set -euo pipefail

TOBOR_MCP_URL="${TOBOR_MCP_URL:-https://tobor.locker/custom/675b1b4be7e3/mcp}"
TOBOR_ORG="${TOBOR_ORG:-noizu-labs}"
WATCHDOG_INTERVAL="${WATCHDOG_INTERVAL:-600}"
WATCHDOG_LEAD="${WATCHDOG_LEAD:?WATCHDOG_LEAD is required (foreman persona slug)}"
WATCHDOG_ROSTER_SLUG="${WATCHDOG_ROSTER_SLUG:?WATCHDOG_ROSTER_SLUG is required (e.g. team-roster-<project>)}"
STATE_FILE="${PUBSUB_WATCHDOG_STATE:-${TMPDIR:-/tmp}/pubsub-watchdog-${WATCHDOG_LEAD}.json}"

TOKEN="${TOBOR_PUBSUB_TOKEN:-${TOBOR_AUTH_TOKEN:-}}"
if [ -z "$TOKEN" ]; then
  echo "watchdog.sh: no TOBOR_PUBSUB_TOKEN (or TOBOR_AUTH_TOKEN) set" >&2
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
        --data '{"jsonrpc":"2.0","id":0,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"pubsub-watchdog","version":"1.0"}}}' 2>/dev/null \
        | tr -d '\r' | sed -n 's/^[Mm][Cc][Pp]-[Ss]ession-[Ii]d: //p') || true
  if [ -z "$sid" ]; then
    echo "watchdog.sh: MCP initialize returned no session id (continuing unsessioned)" >&2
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

# mcp_call <tool-name> <arguments-json>  → prints the result content text (may be empty)
mcp_call() {
  local tool="$1" args="$2" body resp http_code payload
  body=$(printf '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"%s","arguments":%s}}' \
    "$tool" "$args")
  local sid_args=()
  [ -n "$MCP_SESSION_ID" ] && sid_args=(-H "Mcp-Session-Id: $MCP_SESSION_ID")
  if ! resp=$(curl -sS --max-time 30 -w $'\n%{http_code}' \
        -X POST "$TOBOR_MCP_URL" \
        -H "Authorization: Bearer $TOKEN" \
        -H "Content-Type: application/json" \
        -H "Accept: application/json, text/event-stream" \
        "${sid_args[@]}" \
        --data "$body" 2>/dev/null); then
    echo "watchdog.sh: MCP call to $tool failed (transient; skipping sweep)" >&2
    return 1
  fi
  http_code="${resp##*$'\n'}"
  payload="${resp%$'\n'*}"
  if [ "$http_code" != "200" ]; then
    echo "watchdog.sh: HTTP $http_code from MCP on $tool (transient; skipping sweep)" >&2
    return 1
  fi
  if [[ "$payload" == *"data:"* ]]; then
    payload=$(printf '%s\n' "$payload" | sed -n 's/^data:[[:space:]]*//p' | tail -n 1)
  fi
  printf '%s' "$payload" | python3 -c '
import json, sys
try:
    outer = json.load(sys.stdin)
    content = (outer.get("result") or {}).get("content") or []
    sys.stdout.write("".join(c.get("text", "") for c in content if isinstance(c, dict)))
except Exception:
    pass
'
}

# Member slugs from the rendered roster YAML — forgiving parse: any
# "- slug: <name>" list item, trailing comments stripped.
roster_members() {
  printf '%s' "$1" | sed -n 's/^[[:space:]]*-[[:space:]]*slug:[[:space:]]*//p' \
    | awk '{print $1}' | sed 's/[",].*$//' | grep -v '^$' || true
}

sweep() {
  local roster_body pings members member cursor state_exists pong_body

  # 1. Render the roster. A failed/unparseable roster ends this sweep quietly.
  roster_body=$(mcp_call "Instruction_Render" \
    "{\"instruction\":\"$WATCHDOG_ROSTER_SLUG\",\"organization\":\"$TOBOR_ORG\"}") || return 0
  members=$(roster_members "$roster_body")
  if [ -z "$members" ]; then
    echo "watchdog.sh: no members parsed from roster '$WATCHDOG_ROSTER_SLUG'" >&2
    return 0
  fi

  # 2. Collect pongs that arrived since the last sweep (cursor from state).
  cursor=0
  state_exists=0
  if [ -f "$STATE_FILE" ]; then
    state_exists=1
    cursor=$(python3 -c '
import json, sys
try:
    print(json.load(open(sys.argv[1])).get("cursor", 0))
except Exception:
    print(0)
' "$STATE_FILE")
  fi

  pong_body=$(mcp_call "Notifications_Get" \
    "{\"organization\":\"$TOBOR_ORG\",\"recipient\":\"$WATCHDOG_LEAD\",\"kinds\":[\"pong\"],\"cursor\":$cursor,\"max\":50}") || pong_body=""
  local next_cursor
  next_cursor=$(printf '%s' "$pong_body" | python3 -c '
import json, sys
try:
    print(json.load(sys.stdin).get("next_cursor", 0))
except Exception:
    print(0)
')

  # 3. Ping every roster member.
  while IFS= read -r member; do
    [ -n "$member" ] || continue
    mcp_call "Notify" \
      "{\"organization\":\"$TOBOR_ORG\",\"sender\":\"$WATCHDOG_LEAD\",\"recipient\":\"$member\",\"ping\":true,\"body\":\"liveness probe (foreman watchdog)\"}" \
      >/dev/null 2>&1 || echo "watchdog.sh: ping to $member failed (transient; continuing)" >&2
  done <<<"$members"

  # 4. Score strikes: a member slug seen in the pong window resets; others miss.
  #    First run primes state only (no pong history yet — nobody is "offline").
  STATE_FILE="$STATE_FILE" members="$members" pong_body="$pong_body" \
  next_cursor="$next_cursor" state_exists="$state_exists" python3 <<'PY'
import json, os, sys

state_path = os.environ["STATE_FILE"]
members = [m for m in os.environ["members"].splitlines() if m]
pong_text = os.environ["pong_body"]
next_cursor = os.environ["next_cursor"]
priming = os.environ["state_exists"] != "1"

try:
    state = json.load(open(state_path))
except Exception:
    state = {"cursor": 0, "strikes": {}}
strikes = state.get("strikes", {})

if not priming:
    for member in members:
        ponged = member in pong_text
        if ponged:
            strikes[member] = 0
        else:
            strikes[member] = strikes.get(member, 0) + 1
            print(json.dumps({"event": "member_offline",
                              "member": member, "strikes": strikes[member]}))

json.dump({"cursor": next_cursor, "strikes": strikes}, open(state_path, "w"))
PY
}

while true; do
  mcp_session_init
  sweep
  [ "$ONCE" -eq 1 ] && break
  sleep "$WATCHDOG_INTERVAL"
done
