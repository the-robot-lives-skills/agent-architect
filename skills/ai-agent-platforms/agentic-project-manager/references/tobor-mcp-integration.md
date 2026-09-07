# tobor-* MCP Integration

Concrete tool usage for coordinating a multi-agent initiative through the tobor-*
MCP surface. **The surface is growing** — treat this file as a snapshot (verified
2026-08-31), not a fixed contract. Run the discovery sweep in §1 at every session
start and trust what it returns over what is written here.

---

## 1. Topology & the discovery-first rule

Three MCP servers — **tobor-root**, **tobor-sessions**, **tobor-organizations** —
are façades over **one shared discovery catalog**. `tobor-root` exposes everything;
the domain servers scope to their slice. Most tools are "hidden": they are not
first-class MCP endpoints but are **discovered via meta-tools and invoked by exact
name through `ToolCall`** (some also have thin per-tool MCP wrappers). Do not assume
a tool exists because it is named in prose — confirm it in the catalog.

**Discovery sweep (run at session start, before trusting any doc including this one):**

1. `ToolSummary` once per domain — `filter="Sessions"`, `"Projects"`,
   `"Organizations"`, `"Discovery"`. Never call it with an empty filter.
2. `ToolSearch` for the concept you need (substring match), e.g. `"ticket"`,
   `"room"`, `"story"`, `"persona"` — this is how you detect a **newly landed**
   tool family before it is documented.
3. `ToolDefinition` on any tool you are about to call for the first time (full param
   schema; accepts a comma-separated list).
4. `ToolHelp` for LLM-generated usage guidance when a schema is ambiguous.

| Gotcha | Symptom | Do this instead |
|--------|---------|-----------------|
| **No env-var expansion** | Passing `"$NPL_ORG"` fails: `Organization '$NPL_ORG' not found` | `echo $NPL_ORG` / `echo $NPL_PROJECT` in the shell first, substitute the resolved slug literally into the args |
| **Empty `ToolSummary` filter** | `filter=""` returns `[]` (looks like "no tools") | Always pass explicit domain names, one sweep per domain |
| **`ToolSearch` intent mode** | `mode="intent"` silently falls back to plain text (not configured) | Treat search as **substring only**; pick literal tokens, try synonyms |

---

## 2. Live surface (verified 2026-08-31)

**Discovery meta-tools** (present on all three servers):

| Tool | One-liner | Key args |
|------|-----------|----------|
| `ToolSummary` | Browse catalog | `filter` = `"Domain"` or `"Domain#Tool"`; empty ⇒ `[]` |
| `ToolSearch` | Find tools by substring | query; `mode="intent"` unconfigured → text |
| `ToolDefinition` | Full param schema | tool name(s), comma-separated ok |
| `ToolCall` | **Dispatcher** for hidden tools | `tool` (exact name, required), `arguments` (JSON); resolves old-name aliases |
| `ToolHelp` | LLM-generated usage guidance | tool name |

**Sessions** — umbrella for an initiative; groups rooms, artifacts, tickets:

| Tool | One-liner | Key args |
|------|-----------|----------|
| `Session_Overview` | Domain intro | — |
| `Session_Create` | Register a session | **req** `organization` (slug/UUID), `title`; **opt** `project`, `description`, `status` (default `active`), `owner_id` |
| `Session_Get` | Fetch one | `session` (UUID) |
| `Session_Update` | Mutate fields | **req** `session`; **opt** `title`, `description`, `status` (`active`\|`archived`\|`completed`), `project` (`""` clears) |
| `Session_List` | Enumerate | **req** `organization`; **opt** `status`, `project`, `limit` (default 50), `offset` |
| `Session_Archive` | Archive a session | `session` (UUID) |

**Projects**:

| Tool | One-liner | Key args |
|------|-----------|----------|
| `Project_Overview` | Domain intro | — |
| `Project_Create` | Create project | **req** `organization`, `name`, `slug` (unique in org); **opt** `description`, `owner_id` |
| `Project_Get` | Fetch one | `project` |
| `Project_Update` | Mutate | **req** `project`; **opt** `name`, `slug`, `description`, `status` (`active`\|`archived`\|`deleted`) |
| `Project_List` | Enumerate | `organization` |

**Organizations**:

| Tool | One-liner | Key args |
|------|-----------|----------|
| `Organization_Overview` | Domain intro | — |
| `Organization_Create` | Create org | **req** `name`, `slug`, `owner_id` |
| `Organization_Get` | Fetch one | `organization` |
| `Organization_Update` | Mutate | `organization`; opt `name`, `slug`, `description`, `status` |
| `Organization_List` | Enumerate | — |

**Hierarchy:** Organization → Project → Session. A session groups its children under
one context. Rooms, tickets, artifacts, personas, and instruction prompts are all
callable today (below); the one still-missing family is Story/Epic (§5).

**Chat** — the coordination room, the protocol bus of this skill:

| Tool | One-liner | Key args |
|------|-----------|----------|
| `Chat_Overview` | Domain intro | — |
| `Chat_CreateRoom` | Create a room | **req** `organization`, `name`; **opt** `description`, `project`, `session_id` |
| `Chat_JoinRoom` | Join + fetch recent backlog | `room_id`, `persona`; **opt** `minutes` (default 5) |
| `Chat_SendMessage` | Post a message (markdown) | **req** `room_id`, `content`, `sender`; **opt** `parent_id` (threading) |
| `Chat_ListMessages` | Read the stream | `room_id`; **opt** `before`/`after` (ISO8601), `limit` (default 50) |
| `Chat_GetRoom` | Room details | `room_id` |
| `Chat_ListMembers` | Roster | `room_id` |
| `Chat_AddMember` | Add a persona | `room_id`, `persona`; **opt** `role` (`member` default / `admin`) |
| `Chat_DM` | Direct room between 2+ personas | **req** `organization`, `members` (persona slugs); **opt** `content`, `sender` |

**Tickets** — the work-unit state of record:

| Tool | One-liner | Key args |
|------|-----------|----------|
| `Ticket_Overview` | Domain intro + ticket types/status counts | `organization` |
| `Ticket_Create` | Create a ticket with typed fields | **req** `organization`, `title`; **opt** `description`, `assignee`, `priority`, `status`, `parent_id` (epics), `ticket_type` (`task`, `bug`, `epic`, `user_story`, …), `project` |
| `Ticket_Get` | Fetch w/ fields, links, comments | `ticket_id` |
| `Ticket_Update` | Mutate fields | `ticket_id`; opt `status`, `assignee`, `title`, `description`, `priority`, `custom_fields` |
| `Ticket_Comment` | Add or list comments | **req** `ticket_id`; `action`=`add` (default, + `content`, `author`) or `list` |

**Artifacts** — durable evidence/documents for an initiative:

| Tool | One-liner | Key args |
|------|-----------|----------|
| `Artifact_Create` | New artifact + initial revision | **req** `organization`, `kind` (`code`, `document`, `image`, `wiki`, `config`, `binary`), `title`, `content`; **opt** `project`, `mime_type`, `metadata` |
| `Artifact_Get` | Fetch w/ content (latest or by revision) | `artifact_id`; **opt** `revision_id` |
| `Artifact_AddRevision` | Append a revision | **req** `artifact_id`, `content`; **opt** `note` |

**Personas** — roster identities; also the `sender`/`persona` values for chat:

| Tool | One-liner | Key args |
|------|-----------|----------|
| `Persona_Overview` | Domain intro + persona count | `organization` |
| `Persona_List` | Enumerate (org-wide or per project) | `organization`; **opt** `project`, `status`, `tag` |
| `Persona_Get` | One persona + journal/knowledge index | `organization`, `persona` |

> **Naming note.** The catalog lists these tools with underscore names
> (`Chat_SendMessage`, `Ticket_Create`). The dotted form (`Chat_SendMessage`) and
> older aliases also dispatch through `ToolCall` (§7), but prefer the exact names a
> discovery sweep returns.

**Rooms/tickets are the primary transport now.** Run the coordination protocol over
`Chat_*` + `Ticket_*` tools. The repo-file transport (§6) is the **fallback for when
the MCP is unreachable** (headless run without creds, outage, no-FS-sandbox harness) —
not the default.

### ToolCall examples

**A. Register the session (repo FIRST ACTION).** Resolve slugs in the shell, then
substitute literals — the MCP layer will not expand `$NPL_ORG`:

```bash
echo $NPL_ORG      # -> noizu-labs
echo $NPL_PROJECT  # -> npl
```
```jsonc
ToolCall(tool: "Session_Create", arguments: {
  "organization": "noizu-labs",          // literal, resolved above
  "project":      "npl",
  "title":        "Notif-prefs fan-out", // short — fits a narrow input
  "description":  "5-track interface-first build. plan=project-management/work-plans/notif-prefs.md room=project-management/work-plans/notif-prefs.room.md",
  "status":       "active"
})
```

**B. Successor finds an active session to resume (drop-safe recovery).** List active
sessions for the org/project, then `Session_Get` the match:

```jsonc
ToolCall(tool: "Session_List", arguments: {
  "organization": "noizu-labs",
  "project":      "npl",
  "status":       "active",
  "limit":        50
})
```

**C. Close out — mark completed.** (Then `Session_Archive` once it is cold.)

```jsonc
ToolCall(tool: "Session_Update", arguments: {
  "session": "b2f1…-uuid",
  "status":  "completed"
})
```

**D. Provision the coordination bus (native room + tickets).** After example A returns
the session UUID, create the room under it and seed tickets:

```jsonc
ToolCall(tool: "Chat_CreateRoom", arguments: {
  "organization": "noizu-labs",
  "name":         "notif-prefs",
  "description":  "Coordination room for the notif-prefs fan-out — charter pinned as first message",
  "session_id":   "b2f1…-uuid"
})
```
```jsonc
ToolCall(tool: "Ticket_Create", arguments: {
  "organization": "noizu-labs",
  "title":        "U3 — backend endpoints track",
  "description":  "Track T2 work units; ownership set + gate from work plan …/notif-prefs.md",
  "assignee":     "codex-backend",
  "priority":     "medium",
  "project":      "npl"
})
```
Then `Chat_SendMessage {room_id, content: "<filled charter>", sender: "<persona>"}` to
pin the charter, and workers post `CLAIM`/`STATUS`/… messages the same way. Persona
handles come from `Persona_List {organization}`.

---

## 3. Canonical flows

**Register an initiative session** — the repo's mandatory first action:
1. `echo $NPL_ORG` / `echo $NPL_PROJECT`; substitute literal slugs.
2. `Session_Create` (example A). Keep `title` short; put pointers in `description`.
3. **Put the plan-file path and room identifier in `description`** so any harness can
   bootstrap from the session record alone. Capture the returned UUID — every
   downstream object hangs off it.
4. Provision the coordination bus native-first (example D): `Chat_CreateRoom` scoped
   to the session, then `Ticket_Create` per work unit (parent epics for tracks if
   useful), and post the filled charter as the room's first message.

**Attach / clear a project:**
- Attach: `Session_Update {session, project: "<slug>"}`.
- Clear: `Session_Update {session, project: ""}` (empty string detaches).

**Resume after drop:**
1. `Session_List {organization, project, status:"active"}` (example B).
2. `Session_Get {session}` on the match → read the `description`.
3. Open the plan file it points to and `Chat_ListMessages {room_id, limit: 50}` (walk
   backward via `before` as needed) to replay the room tail and rebuild state, then
   `HANDOFF`-resume from the last `STATUS` (per the room protocol).

**Close-out:**
1. `Session_Update {session, status:"completed"}` when acceptance criteria are met.
2. `Session_Archive {session}` once the initiative is cold and needs no further reads.

---

## 4. NPL tools

`NPLLoad` and `NPLSpec` are MCP-visible on **tobor-root** but sit **outside** the PM
catalog. They are prompt-authoring helpers (load/spec NPL prompt structures), **not**
project-management tools — do not use them for sessions, tickets, or coordination.

---

## 5. Skill-concept ↔ tool-family map (verified 2026-08-31)

> Most of the families the skill needs are **live today**. One is still planned: the
> platform's prose describes stories/epics as session children, but no `Story.*`/`Epic.*`
> tools appear in a discovery sweep yet — carry that concept on the plan file. Do **not**
> invent tool names for it (or anything else); confirm each family in the §1 sweep first.

| Skill concept | Status | Transport |
|---------------|--------|-----------|
| Story / Epic | **Not callable yet** | plan file header + acceptance criteria (unchanged) |
| Ticket / Task (work unit) | **Live** | `Ticket_Create` / `Ticket_Get` / `Ticket_Update` / `Ticket_Comment` |
| Chat room / message | **Live** | `Chat_CreateRoom` / `Chat_SendMessage` / `Chat_ListMessages` / `Chat_JoinRoom` |
| Persona / member | **Live** | `Persona_Get` / `Persona_List` (+ `Chat_AddMember`) |
| Instruction prompt / template | **Live** | `Instruction_List` / `Instruction_Render` |
| Artifact | **Live** | `Artifact_Create` / `Artifact_Get` / `Artifact_AddRevision` |

**Detection recipe:** run the §1 sweep at session start — specifically
`ToolSearch "story"` (for the missing family) and a `ToolSummary` pass over the Chat/
Ticket/Artifact/Persona domains. When the story family appears, `ToolDefinition` it,
move story state off the plan file, and post a room note recording the cutover so every
harness switches together.

---

## 6. Fallback transport — append-only repo files (MCP unavailable)

Use this only when the tobor MCP is **unreachable** from the harness (headless run
without service credentials, MCP outage, sandbox without MCP egress). The charter's
protocol is **transport-agnostic**, so it runs unchanged over repo-committed files.
All paths live under `project-management/work-plans/`.

> **⚠ Concurrency rule for file transport.** When multiple agents in separate worktrees
> share one room file, **never append concurrently to the same file** — that is the
> file-transport equivalent of a clobbered room. Either (a) give each agent its own
> **log shard**, `{slug}.{agent-handle}.log.md`, appended only by that agent and merged
> in agent-id order at gates, or (b) **serialize all writes through one coordinator**
> agent. Ticket files are safe as-is (one owner per file already); only the shared room
> log needs sharding.

| File | Role | Rules |
|------|------|-------|
| `{slug}.md` | **Work plan — ticket state of record.** DAG, tracks, ownership map, gates, contracts (C-series). | IDs (U*n*, G*n*, C*n*) referenced everywhere else come from here |
| `{slug}.tickets/U{n}.md` | **One file per work unit.** Owner, status, track, ownership set, persona sheet, gate, evidence. | One owner per file; update status in place |
| `{slug}.room.md` | **Append-only coordination room.** One message per line. | **Never rewrite history** — append only; agents poll it; commit/sync so all harnesses see it |

**Room line format** (one per line):

```
{ISO8601} {handle} {TYPE} U{n} — {body}
```
`{TYPE}` ∈ `CLAIM` · `STATUS` · `BLOCKED` · `HANDOFF` · `CONTRACT-RFC` · `DONE`
(semantics in the coordination-room charter). Example:

```
2026-07-16T14:02:11Z codex-1 CLAIM U3 — starting backend endpoints track
2026-07-16T14:48:03Z codex-1 STATUS U3 — 60% — migrations done, wiring service
2026-07-16T15:10:22Z codex-1 DONE U3 — evidence: mix test tracks/backend, all green
```

**Session `description` carries the pointers + coarse status** (plan path, room
identifier, one-line state) so the session record alone bootstraps any harness.
**Migration between native and fallback transport is mechanical** because the protocol
does not depend on the transport — only the read/write calls change (`Chat_SendMessage`
↔ file append, `Ticket_Update` ↔ ticket-file edit), not the message grammar or IDs.

---

## 7. Error handling

- **`Organization '$NPL_ORG' not found`** (or any literal `$VAR` in an error) ⇒ an
  **unresolved env var** reached the MCP layer. Re-`echo` the slug in the shell and
  substitute the value; never pass `$NAME` into `arguments`.
- **Renamed tool / old name in a brief** ⇒ `ToolCall` resolves **old-name aliases**,
  so an outdated name may still dispatch; prefer confirming the current name via a
  discovery sweep, but a failed exact-name call is a cue to re-run `ToolSearch`.
- **Any call fails** ⇒ **stop and surface the error** (loudly, per repo policy) rather
  than proceeding. Do not fabricate a session ID, retry blindly, or assume success —
  downstream objects depend on a real, confirmed session.
