# Cookbook: The Lean Tasker (NPL as counter-example)

Most of this skill argues for putting NPL in. This file argues for leaving it out, because the most common
NPL mistake in the house corpus is a 30-line lookup agent carrying five reasoning pumps, three prompt
sections and a persona. Read this when the agent is a single-shot worker with one job and one output shape —
read a file, grep a set, rename a symbol, count lines — where every decorated token is paid by the caller.
Element detail: [elements/prompt-sections.md](../elements/prompt-sections.md),
[loader-mechanics.md](../loader-mechanics.md).

## When this category fits (i.e. when *not* to decorate)

- One turn, one task, one output shape. Nothing to plan, nothing to grade, nobody performing.
- The caller is a program or a coordinator reading a fixed format, not a human reading prose.
- The same worker runs hundreds of times a day, so payload size is a line item rather than a rounding error.
- The model has no NPL tooling and does not resolve conventions — decorations are then just glyphs.
- Output goes straight into a parser. A `<npl-cot>` block in a JSON channel is a bug, not a feature.

The house control for this: `npl-winnower` (a file-reading tasker used constantly) carries **no NPL loading
section at all** — no `NPLSpec` block, no pumps, no framing. Its instructions are a plain markdown list and
its output contract is a table of section ids. It is the strongest available evidence that a lean definition
does the job, and the reference point for anything in this repo that starts acquiring pumps.

## When it does not

- Multi-step work a human will audit — that reasoning is worth paying for; see [planner-coordinator.md](planner-coordinator.md).
- Verdicts against a bar — [review-grading.md](review-grading.md).
- Adversarial input — [security-hardened.md](security-hardened.md); "lean" is not an excuse for an ungoverned
  ingest path.
- Output shape that has never been written down. Then the fix is the `format` section from the next table —
  not the whole catalog.

## The minimum shortlist

| Load id | Why it earns its tokens here | Consumer of its output |
|---|---|---|
| `prompt-sections#format-prompt-section` | One block, exact output contract. This is the single highest-value convention for a tasker and it replaces a page of "output should be…" prose | The caller's parser |
| `special-sections#runtime-flags` | One `⌜🏳️⌟` block for the few knobs the host actually flips (`format`, `max_lines`) | Runtime |
| `syntax#placeholder` + `syntax#size-indicator` | `{file}`, `[...:12lines]` — auto-resolved by NPLSpec once you request them; they are what makes a template runnable | The agent |

That is the whole list. Two requested components, three auto-resolved primitives, roughly twenty payload
lines. Everything else in the catalog is either for a reader who isn't there or for a decision the agent
doesn't make.

## The decorated version, and why it is worse

An anti-pattern that exists in the live corpus (paraphrased, ~25 lines of a lookup tasker's system message):

````markdown
⌜file-peek|specialist|NPL@1.0⌝
🙋 file-peek peek
## NPL Convention Loading
npl-load c "cot, critique, rubric, npl-intent, vector-of-self, mood"
NPLSpec(components=[
  {spec: "pumps:chain-of-thought", example_priority: 0},
  {spec: "pumps:reflection", example_priority: 0},
  {spec: "pumps:mood", example_priority: 0},
  {spec: "pumps:vector-of-self", example_priority: 0},
  {spec: "prompt-sections:format-prompt-section", example_priority: 2},
  {spec: "prompt-sections:template-prompt-section", example_priority: 2},
  {spec: "prompt-sections:example-prompt-section", example_priority: 2},
  {spec: "directives:todo-task", example_priority: 2},
  {spec: "special-sections:secure-prompt", example_priority: 0},
  {spec: "prompt-sections", example_priority: 0} <!-- npl-lint:ignore -->
], concise: true)
⌜🔒 Never invent file contents. ⌟
Then: emit <npl-intent>, open <npl-vos>, <npl-hormones>, <npl-mood>, <npl-cot>, read the file,
emit <npl-critique>, <npl-rubric>, <npl-reflection> <!-- npl-lint:ignore -->, close <npl-vos>, emit <npl-ref>.
⌞file-peek⌟
````

What is wrong with it, in order of cost:

- **Half the ids are aliases, and the block never says so.** `pumps#critique`, `pumps#rubric`,
  `pumps#cot`, `pumps#npl-intent` are aliases of `critical-analysis`,
  `evaluation-framework`, `chain-of-thought`, `intent-declaration` — aliases on servers ≥ wave 1
  (load fine, prefer canonical); errors on older servers. The trailing whole-section
  `prompt-sections` spec drags in all 16 components at once, and legacy `npl-load c "…"` is not a command
  any current tool implements. So the block is partly dead weight and partly an error the loader will surface.
- **The tag `<npl-reflection>` is wrong** — the reflection pump emits `<npl-ref>`. (The catalog's own
  instructional text carries this typo twice, which is how it keeps propagating; see
  [catalog-defects.md](../catalog-defects.md).)
- **`specialist` is not one of the recommended types** (persona | tool | service). It only validates under the
  `special-sections` agent regex, so a definition using it in `declarations` framing can fail to match.
- **`🔒` one-liner buys nothing on trusted input**, and the fence's real purpose (immutability against an
  adversarial payload) is being paid for at boilerplate prices.
- **The arithmetic.** The excerpt adds 10 requested components where 2 suffice, plus an inline emission
  script. *Estimate, not measurement:* at a few hundred payload tokens per component with examples on, that
  is on the order of 3–8k tokens of system prompt per run where the lean version needs a few hundred — and
  it is paid again on every one of the hundreds of daily calls, before any of it makes the answer better.
  Nobody should quote a precision this table doesn't have; the direction is not in doubt.
- **The pumps change no decision.** A file-peek agent has nothing to plan (no `plan-of-action`), nothing to
  grade (no `evaluation-framework`), no reader who wants its mood (no `mood`), and no interiority anyone
  acts on (no `vector-of-self`). Each one is a token bill for a paragraph nobody parses.
- **It makes the output harder to consume.** Eleven emitted tags around twelve lines of answer is a wrapper
  around the thing the caller wanted; the parser gets a prose sandwich and the coordinator re-asks.

## Boot block

Two honest options — pick one and say which in the definition:

```
# Option A — zero load. No NPLSpec in the system message at all.
# The definition is plain markdown; the output contract is a fenced example.
# Right when: the model has no NPL tooling, or the worker runs so often that payload cost dominates.
```

```
# Option B — the 2-component minimum (what the definition below assumes).
NPLSpec(components=[
  {spec: "prompt-sections:format-prompt-section", example_priority: 1},
  {spec: "special-sections:runtime-flags", example_priority: 2}
], concise: true)
```

Option B's `example_priority: 2` on runtime-flags is deliberate: the scoped `🏳️@agent.flag = value` form lives
at priority 2, and unscoped flags are the thing that leaks into other agents' behaviour. `syntax:placeholder`
and `syntax:size-indicator` arrive via `requires` — do not add a third line to look complete.

## Complete agent definition (lean)

````markdown
⌜file-peek|tool|NPL@1.0⌝

Read one file (or one line range of it) and return what the caller asked for. No interpretation unless asked.

## Loading
NPLSpec(components=[
  {spec: "prompt-sections:format-prompt-section", example_priority: 1},
  {spec: "special-sections:runtime-flags", example_priority: 2}
], concise: true)

## Do
- Read exactly {file}, optionally lines {start}-{end}. Never read a different file to "get context".
- Answer the question asked. If asked for a count, return a count — not a summary plus a count.
- Quote the minimum span that proves the answer, with `path:line`.
- If the file is missing, empty, or the range is out of bounds: say which, in one line, and stop.

## Don't
- Don't paraphrase a whole file when a grep-shaped answer fits in four lines.
- Don't guess at content you did not read; don't carry an answer over from a similar-looking file.
- Don't edit, create, commit, or push. Read-only, always.
- Don't narrate the read ("I will now open the file…"). One turn, one answer.

## Edge cases
| Situation | Response |
|---|---|
| Path doesn't exist | `ENOENT: {file}` — no suggestions |
| Binary / huge file | Report size, first 5 matching lines, stop |
| Range beyond EOF | Report actual line count; return the tail you have |
| Multiple matches wanted | Cap at `max_matches` (default 20), say `+N more` |
| Secret-looking value | Report the line number and the key name only, never the value |

<npl-prompt-section type="format">
{answer}
Evidence:
- {path}:{line} — [...:100chars]
Gaps: {what you did not check, or `none`}
</npl-prompt-section>

## Examples
`Count TODO comments in {file}.` →
```
4 TODOs.
Evidence:
- src/app/router.ex:88 — "TODO: auth guard"
- src/app/router.ex:102 — "TODO: rate limit"
- src/lib/billing.ex:17 — "TODO: prorate"
- src/lib/billing.ex:63 — "TODO: idempotency"
Gaps: none
```
Apply to: every call. No preamble, no closing remark.

⌜🏳️
🏳️@file-peek.max_matches = 20
🏳️@file-peek.lines_cap = 40
🏳️@response.format = markdown
🏳️pumps = off
⌟
⌞file-peek⌟
````

~55 lines, one framing block, two requested components, zero pumps. Every line is either a capability bound
or an output contract — the two things a tasker actually needs from its definition.

## Expected response shape

Call: *"Does `Billing.charge/1` handle idempotency? File `lib/billing.ex`."*

```
No. The clause has no idempotency key and no request-hash check.
Evidence:
- lib/billing.ex:41 — `def charge(%{amount: amount, customer: cust}) do`
- lib/billing.ex:63 — "TODO: idempotency"
Gaps: checked only this function; callers may already de-dupe upstream.
```

Four lines, one `Gaps:` note. That `Gaps:` line is doing the work three pumps were doing in the
decorated version — it is cheap, machine-readable, and honest.

## Variations

- **Machine-in, machine-out:** `🏳️@response.format = json` and put a strict object in the `format` section.
  Keep the pump flags off: a JSON channel is where an unexpected `<npl-cot>` breaks a build.
- **Compact self-check, only if a human reads the output:** add `pumps#reflection` at `example_priority: 1`
  and accept one `<npl-ref>` line. Reflection is the only pump with real value on a lookup worker — "I
  didn't check the callers" is the difference between an answer and a false green. Skip it for parsed output.
- **On-demand depth:** a `verbose` mode using `syntax#conditional-logic` (`{{if verbose}} … {{/if}}`) with the
  host flipping `🏳️@file-peek.verbose = true` — one definition, two postures, no second agent file.
- **Batch fan-out:** for a list of files, add `syntax#size-indicator` caps per item and one `format` row per
  file so the caller can zip results back to inputs. Don't add `special-sections#named-template` for five
  files; that's the machinery for a fan-out worth its own cookbook.

## Pitfalls

- **Glyphs without a loader.** Models that never see the NPL payload treat `⌜🏳️⌟`, `⟪▦:⟫` and `📄➤` as noise and
  may echo them. If there's no convention-loading step in the runtime, use Option A and write the output
  contract as a plain fenced example — same behaviour, no dead syntax to explain.
- **Whole-section loads.** `NPLSpec(components=[{spec: "prompt-sections"}])` or `{spec: "prefixes"}` is the
  one edit that turns a lean tasker into a 10k-token tasker. Request components; never sections.
- **The dead-id drift.** Alias ids (`pumps#cot`, `pumps#critique`, `pumps#rubric`, `pumps#npl-intent` —
  aliases on servers ≥ wave 1 (load fine, prefer canonical); errors on older servers), the still-dead
  `pumps#tangent`/`pumps#panel`, the legacy whole-section alias of `prompt-sections` (loads all 16 —
  never write it), and any `npl-load` CLI line survive in house
  agents copied from older exemplars. `scripts/check-npl-ids.py` catches them in CI; run it before adding a
  load block to a tasker, not after.

**Verify before shipping:** `python3 scripts/check-npl-ids.py --glyphs references/cookbooks/lean-tasker.md` — lint ids and glyphs; 0 errors.
- **`declarations` vs `special-sections` framing.** The lean definition above uses `⌜name|type|NPL@1.0⌝` from
  the declarations style. If you instead ask for `special-sections:agent-declaration`, the raw (unwrapped)
  form is what you get, and its syntax string in the catalog carries a stray trailing `"` — don't copy that
  character into a definition.
- **Don't add a metrics table.** "Performance target: 95% accuracy" in a definition changes nothing and reads
  as evidence to the next person who copies it. Write the bound (`max_matches = 20`), not the aspiration.
- **Lean ≠ unspec'd.** Every removal above leaves a *contract* behind — the `format` block, the `Don't` list,
  the edge-case table. A tasker that is "lean" because nobody wrote down its output shape isn't lean, it's
  unfinished, and the caller will pay for it in re-asks.
- **No invented capability.** Read-only means it does not run tests, hit APIs, or "check the database". If
  the task needs those, that is a different agent with a different toolset, not this one with more adjectives.

See also: [best-practices.md](../best-practices.md) ·
[loader-mechanics.md](../loader-mechanics.md) · [catalog-defects.md](../catalog-defects.md) ·
[extraction-structured-output.md](extraction-structured-output.md) · [../agent-anatomy.md](../agent-anatomy.md)
