# Load-Block Template — three verified variants

The `## NPL Convention Loading` block an agent definition ships. Pick ONE primary variant (usually V1) plus V3 only if the agent grows mid-session. All expressions verified live 2026-11-11 against the tobor NPL MCP; behavior and budget: `../references/loader-mechanics.md`. Replace ids ONLY with entries from the live registry; re-lint after editing (`python3 scripts/check-npl-ids.py <file> --conventions <npl-conventions-dir>`; env `NPL_CONVENTIONS_DIR` is honored if set).

## V1 — NPLSpec self-boot payload (default for agents with MCP access)

```markdown
## NPL Convention Loading
Before your first task, load your conventions once — this call is your
vocabulary for the whole session; do NOT reload it on later turns:

NPLSpec(components=[{spec: "pumps:intent-declaration,reflection", example_priority: 1},
                    {spec: "prompt-sections:format-prompt-section", example_priority: 1},
                    {spec: "special-sections:runtime-flags,secure-prompt"}],
         concise: true)

Use the returned ⌜NPL@1.0⌝ block as binding convention: emit the TAGS it
defines (<npl-intent>, <npl-ref>, …) exactly as shown there.
```

Budget: ~3–6k tokens for a set this size — combined category examples render whether you ask or not, so don't expect dedup by deleting components later. Trim the list to what Behavior actually emits.

## V2 — NPLLoad mid-task refresh (agent already booted; needs one element reminded)

```markdown
## NPL Convention Loading
Conventions are assumed loaded from boot. If a task needs an element that was
not part of the boot set, refresh just it (cheap, titles-only reference):

NPLLoad("pumps#reflection:+1")

Then emit its tag (<npl-ref>) per the id/tag table in the loaded text. Never
load whole sections (`pumps`, `syntax`), never subtract-at-runtime, and never
re-run this for an element already in context.
```

NPLLoad output is a cheat-sheet read, not a framed payload: requires are LISTED only (`*Requires: syntax.omission…*`) — if the refresh needs those deps too, add them as extra terms in the same call.

## V3 — NPLSpec extension (append to an already-in-context spec)

```markdown
## NPL Convention Loading (extension turn)
When the session grows a new capability, load ONLY the delta, flagged as an
extension, with already-rendered specs marked so they aren't re-sent:

NPLSpec(components=[{spec: "pumps:plan-of-action", example_priority: 2}],
         extension: true,
         rendered: [{spec: "pumps:intent-declaration"}, {spec: "pumps:reflection"}])

The payload arrives framed ⌜extend:NPL@1.0⌝ … ⌞extend:NPL@1.0⌟ — it adds to,
and never replaces, the boot conventions.
```

Gotchas (live-probed): `rendered` items are **objects** `{spec: …}` — bare strings are rejected; `skip:` on NPLLoad takes bare strings — don't cross the two; and `rendered` does NOT suppress the category-combined example bodies, so the first load still carries them.

### Host-side alternative (no agent MCP access)

Run the V1 call yourself and paste its full `⌜NPL@1.0⌝ … ⌞NPL@1.0⌟` output above the definition, then replace the agent's Loading section with: *"The NPL conventions for this session are the ⌜NPL@1.0⌝ block above. Use them; do not attempt to load more."* Keep the block verbatim; extend via V3 rather than re-rendering.

See also: `agent-definition-template.md` (where the block lives) · `../references/loader-mechanics.md` (grammar, registry, dead ids) · `../references/best-practices.md` (budget bands).
