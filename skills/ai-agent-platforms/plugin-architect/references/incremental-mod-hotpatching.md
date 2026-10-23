# Incremental Mod Development — repo-backed hot-patching with stub-visible UI

A working pattern for building Claude Code mods (and comparable plugin UIs) under
active development, where progress is reviewed by watching the live artifact and
worker restarts are routine. Proven on the `delayed-chat-sidebar` mod (P1→P3,
2026-10-20/21), which survived two session restarts and one agent-freeze incident
using exactly this discipline.

## The three rules

### 1. Repo first — before any build step

```bash
cd ~/.claude/dev-mods/<session-uuid>/<mod-name>
git init -b main && printf '.claude-plugin/types/claude-code/\n' > .gitignore
git add -A && git commit -m "scaffold"
```

- Engine-laid type shims (`.claude-plugin/types/claude-code/`) are generated — ignore them.
- Commit message states what is true *now*, not the phase label you intended —
  verify the gate on the exact tree before describing it.
- The repo converts a session restart from "lost work + forensics" into
  `git log` + re-dispatch with a baseline hash in the brief.

### 2. Hot-patch cadence — one green gate, one commit

- Increment = one coherent change (a feature, a test-debt fix, a constraint fix).
- Gate before every commit: `claude plugin validate .` → ✔ and
  `claude plugin test .` → 0 fail.
- Pathspec-explicit staging (`git add <files>`), never `-A` mid-stream, never stash.
- The last green commit is the rollback point; never build on red, never commit red.
- Single-writer discipline: parallel agents on one mod dir require seam contracts
  and no-clobber guards; when a writer drifts out of scope, halt it at the next
  file boundary, gate, and reconcile — the no-clobber guard (a re-read before
  every edit; refuse if mtime/content moved) is what saved this codebase twice.

### 3. Stub-visible elements — the artifact shows its own progress

Every element present in the UI contract renders from the moment its slot
exists, even before it is live:

- A not-yet-wired view renders a dim stub row: `no results yet — type a query
  and press Enter`, `…not yet live`, `lands in P3` (pre-implementation form).
- When the feature lands, the stub flips to the live rendering **in place** —
  same slot, same hotkey, no layout churn.
- Blank/absent is a bug: if a mode can render nothing, render an explanatory
  empty-state row. The user watches the sidebar and sees the system grow.

## Engine gotchas that shaped the pattern

- **Stale compile cache:** gate errors can quote *compiled* code that no longer
  exists in source. When an error survives its own fix, `touch` the changed
  modules and re-run before editing again.
- **`$` scanner:** `$` nouns only as `$.noun.method(...)` at the call site —
  no binding to locals, no passing `$` where a value is read. Error text
  reports the *compiled* line, not your source line.
- **No fade primitive:** stepped ThemeKey epochs (full → dim → subtle → inactive)
  driven by the worker clock emulate TTL fading; colors are ThemeKeys only.
- **Restart orphaning:** background agents die with the session; the durable
  state is the repo + the ledger file, never the agent's working memory.

## Field checklist

- [ ] `git init` before scaffolding; baseline commit of empty scaffold
- [ ] Gate green → commit, per increment
- [ ] Every new UI slot lands with a visible stub same-day
- [ ] No-clobber guard on every agent edit (re-read before write)
- [ ] After any anomaly, verify the gate on the *committed* tree, not memory of it
