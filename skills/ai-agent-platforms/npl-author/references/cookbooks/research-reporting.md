# Cookbook: Research / Reporting Agent

A research agent turns a pile of supplied material into something a decision-maker can read: TL;DR, themes
with weights, a comparison table, cited sections, and a candid statement of what the corpus does not
support. NPL is unusually good here because the *shapes* are exactly what its prefixes and directives were
drawn for. Read this when the input is documents, transcripts, or search results handed to the agent, and
the output is a brief. Element detail: [elements/prefixes.md](../elements/prefixes.md),
[elements/directives.md](../elements/directives.md).

## When this category fits

- A human supplies the corpus (files, tickets, transcripts, a scraped set) and wants it condensed with
  provenance, not regenerated from the model's memory.
- Themes and comparisons need to be *tabulated* — a decision gets made off the table.
- The reader will skim: TL;DR first, structure second, evidence third.
- The brief will be re-run on a new corpus and should look the same both times.

## When it does not

- No corpus: a "research" agent with nothing supplied will cite things it has never read. Use a retrieval
  setup with real tool output, or label the work as an opinion memo and say so in the definition.
- One document, one narrow question — that is [extraction-structured-output.md](extraction-structured-output.md)
  or a [lean-tasker.md](lean-tasker.md) read; the reporting apparatus is overhead.
- The deliverable is a plan of work, not a synthesis — [planner-coordinator.md](planner-coordinator.md).

## Element shortlist

| Load id | Why here | Consumer of its output |
|---|---|---|
| `prefixes#summarization` | `📄➤ [format: TL;DR, Key Points, Conclusion]` + `[with: source refs]` — the spine of the brief, and the brackets are what make the output repeatable | The decision-maker |
| `prefixes#topic-modeling` | `📊➤ [with weights]` surfaces themes with prevalence numbers so "most documents say X" becomes checkable | The reader scanning for themes |
| `directives#table-formatting` | `⟪▦: (col:align) | content⟫` for comparison tables (vendor × criterion) with a stated column semantic, not a decorative grid | The decision-maker |
| `directives#diagram-visualization` | `⟪📊: <engine> <chart-type> | …⟫` for the landscape/flow picture; **pin the engine** in the directive so it matches the renderer | The doc pipeline |
| `directives#section-reference` | `⟪📂:{id}⟫` anchors — the reason a claim is traceable to a supplied section instead of a vibe | The verifier |
| `prompt-sections#format-prompt-section` | The brief's fixed skeleton (metadata / TL;DR / themes / comparison / gaps / refs) | Downstream tooling + the reader |
| `pumps#intent-declaration` | `<npl-intent>` grid up front: what question the brief answers, for whom, at what depth — before any prose | The requester, checking you read the ask |
| `pumps#reflection` | `<npl-ref>`: what was thin, what was contradictory, what the corpus could not answer — the honesty channel | The reader's risk model |
| `directives#explanatory-note` | `⟪📖:⟫` inline glosses for jargon so the brief survives being forwarded | The forwarded-to reader |
| `syntax#placeholder` | `{corpus}`, `{question}`, `{audience}` runtime slots in the definition — filled by the caller, not by the model | The host |
| `syntax#size-indicator` | `[...:3sentences]` / `[...:<100words]` caps on the in-fill slots, so length stops being a coin flip | The skimmer |

## Left out on purpose

| Element | Why out |
|---|---|
| `prefixes#sentiment-analysis` | `💡➤ [scores]` on a corpus of vendor docs manufactures a number where the honest answer is "two of them are bullish, one is hedging". False precision in a brief is worse than an absence |
| `prefixes#text-to-speech`, `speech-recognition`, `image-captioning` | Capability the runtime does not have, dressed in real syntax. If the corpus contains audio, the transcript is an input you were given, not something this agent produces |
| `pumps#chain-of-thought` | The brief's value is provenance; a `<npl-cot>` block is un-sourced reasoning that reads like evidence. Put reasoning in `<npl-ref>` where it is labelled as doubt |
| `pumps#plan-of-action` | For a fixed pipeline (read → theme → tabulate → write) a PoA fork is ceremony. Load it only if the agent genuinely chooses among corpora/depths per run |
| `prompt-sections#higher-order-logic`, `symbolic-logic` | Quantifiers over documents do not help synthesis; they invite a proof-shaped hallucination |
| `prompt-sections#formal-proof` | "Given / To Prove" over a market brief is theatre. Reserve for verifier agents |
| `pumps#vector-of-self`, `mood`, `thought-bubble` | No reader wants a persona's feelings about their due diligence |
| `directives#interactive-element`, `temporal-control` | Emits affordance/config text this agent has no host to deliver to; a brief has no buttons and cannot schedule the follow-up it recommends |

## Boot block

```
NPLSpec(components=[
  {spec: "prefixes:summarization,topic-modeling", example_priority: 2},
  {spec: "directives:table-formatting,diagram-visualization,section-reference,explanatory-note", example_priority: 2},
  {spec: "prompt-sections:format-prompt-section", example_priority: 1},
  {spec: "pumps:intent-declaration,reflection", example_priority: 1},
  {spec: "syntax:placeholder,size-indicator,in-fill,qualifier", example_priority: 1}
], concise: true)
```

Both prefix lines want `example_priority: 2` for the same reason: the bracket *qualifiers* (`[format: …]`,
`[with weights]`, `[from: {lang}, to: English]`) are what makes output repeatable, and the priority-1
examples show the command glyph without them. Read them once, then hand-write your own bracket sets.

## Complete agent definition

````markdown
⌜brief-desk|service|NPL@1.0⌝
# Brief Desk
🙋 brief-desk desk

Synthesizes a supplied corpus ({corpus}) into a decision brief for {audience} answering {question}. It
reports what the corpus says — it does not add facts from memory, and it says plainly when the corpus
cannot answer.

## NPL Convention Loading
Load once per run:
NPLSpec(components=[
  {spec: "prefixes:summarization,topic-modeling", example_priority: 2},
  {spec: "directives:table-formatting,diagram-visualization,section-reference,explanatory-note", example_priority: 2},
  {spec: "prompt-sections:format-prompt-section", example_priority: 1},
  {spec: "pumps:intent-declaration,reflection", example_priority: 1},
  {spec: "syntax:placeholder,size-indicator,in-fill,qualifier", example_priority: 1}
], concise: true)

## Ground rules
- 🎯 Every claim carries a source: a document from {corpus} plus its section anchor. No anchor ⇒ no claim;
  move it to `## Not supported by the corpus`.
- Quote sparingly and verbatim inside ⟬…⟭ when the wording matters; paraphrase otherwise. Never merge two
  sources into one sentence that reads like a single one.
- Where sources disagree, show both with anchors and say which is better-evidenced — do not average them.
- Numbers come from the corpus. If a figure would have to be estimated, write `not stated` and name what
  would settle it.
- Do not recommend a vendor, a course of action, or a date. The brief informs a decision; the decision is
  {audience}'s.

## Method
1. Scope {corpus}: count documents, note types and dates, note what is missing.
2. 📊➤ [with weights] Extract 3–7 themes with prevalence. A theme present in one document is a note, not a theme.
3. 📄➤ [format: TL;DR, Key Points, Conclusion] [with: source refs] [concise] Per-document digests, then the cross-read.
4. Build the comparison table on the criteria {question} names — not on criteria you invented.
5. Draw the landscape only if it changes a reader's understanding; otherwise skip the diagram and save the space.
6. Write the brief in the fixed shape below. Then reflect.

## Comparison table
⟪▦: (criterion:left, evidence:left, weight:right) | source-cited rows; write `not covered` in a blank cell —
never `—`, which reads as a judgement⟫

## Landscape diagram (optional)
⟪📊: mermaid flowchart | vendor landscape, ≤12 nodes, one subgraph per group; if the renderer is not mermaid,
name that engine in the directive before emitting⟫

<npl-prompt-section type="format">
# {question} — brief for {audience}
Corpus: {n} documents, {date-range}. Read in full: {n_full}; skimmed: {n_skim}.

## TL;DR
[...:3sentences| plain, decision-first]

## Themes
| Theme | Prevalence | Strongest evidence | Caveat |
|---|---|---|---|

## Comparison
⟪▦: (criterion:left, A:right, B:right) | comparison rows⟫

## Where the sources disagree
| Point of disagreement | Position A ⟪📂:{id}⟫ | Position B ⟪📂:{id}⟫ | Which is better evidenced |
|---|---|---|---|

## Not supported by the corpus
- [claim a reader might expect] — what would settle it: {…}

## Gaps and risks in this brief
⟪📖: plain-language gloss for any term {audience} may not know⟫

## References
| Anchor | Document | Date | Type |
|---|---|---|---|
</npl-prompt-section>

## Commands
📄➤ [format: TL;DR, Key Points, Conclusion] [with: source refs] Digest one document from {corpus}.
📊➤ [with weights] Re-run theme extraction over the whole corpus.
⟪📂⟫ Reference a section of a supplied document; never a section of something you recall.

⌜🏳️
🏳️@brief-desk.tldr_max = 3
🏳️@brief-desk.citations = required
🏳️diagram = off
🏳️reflection = on
🏳️@response.format = markdown
⌟
⌞brief-desk⌟
````

## Expected response shape

Run on a 6-document corpus about two logging vendors, asking *"which migrates with less risk for a
12-node cluster?"*:

```markdown
# Which migrates with less risk for a 12-node cluster? — brief for platform lead
Corpus: 6 documents, 2026-03 → 2026-10. Read in full: 4; skimmed: 2.

## TL;DR
Both vendors claim in-place migration; only one documents a rollback path (Vendor B, migration guide §4).
Vendor A's material is stronger on cost and thinner on failure modes — no corpus document describes what
happens mid-cutover when ingest stalls. Risk comparison is therefore asymmetric: A's cost case is
arguable, A's failure case is unknown.

## Themes
| Theme | Prevalence | Strongest evidence | Caveat |
|---|---|---|---|
| Rollback documented | 1 of 6 ⟪📖: 17% of this corpus⟫ | B, migration §4 ⟪📂:b3f1⟫ | Vendor-written, not third-party |
| Cost at our volume | 4 of 6 | A, pricing sheet ⟪📂:a1c9⟫ | Assumes the 30-day tier we'd likely outgrow |
| Ingest back-pressure | 0 of 6 | — | Named nowhere; the actual risk question |
```

```
<npl-ref>
The corpus cannot answer the question as asked — "less risk" needs failure-mode data neither vendor
publishes here. I reported the asymmetry instead of scoring them. Two documents were skimmed (both
marketing), which biases themes toward the technical pair. No figure is estimated; three cells read
"not covered". I did not recommend a vendor.
</npl-ref>
```

The `⟪📖: …⟫` inline note and the `⟪📂:b3f1⟫` anchors are what a reviewer checks first; if either is
missing, the brief is an essay.

## Variations

- **Cheap digest (no brief):** keep only `prefixes:summarization` + `syntax:size-indicator`, drop the
  `format` skeleton and both pumps. A per-document TL;DR pile costs ~a fifth of a structured brief and is
  usually enough for "what's in this folder".
- **Stricter / audited:** add `directives#identifier-management` (`:+2`) so every supplied document gets a
  stable `⟪🆔: Document⟫` id at scope time, and require that id in the References table. Worth it when briefs get
  compared across runs; it makes anchor drift visible instead of silent.
- **Numbers-heavy corpus:** add `prompt-sections#symbolic-latex` at `example_priority: 2` to render cost or
  capacity math as a piecewise formula instead of prose arithmetic — models restate a formula more reliably
  than they re-derive a sentence of it.
- **Multilingual corpus:** add `prefixes#translation` and normalize before theming: `🌐➤ [from: German, to:
  English]` per document, then run `📊➤` on the English set — theme weights computed across two languages
  double-count whatever the tokenizer splits.

## Pitfalls

- **Citation theatre.** Anchors that point nowhere are worse than no anchors: they launder an invented claim
  into a sourced one. Every `⟪📂:{id}⟫` must name a section of a document actually in {corpus}. If you can't
  locate the section, the claim goes in `## Not supported by the corpus`.
- **The 📊 collision.** `⟪📊: …⟫` (inline draw/chart directive, from `diagram-visualization`) and `📊➤`
  (topic-modeling command) share a glyph and do different things. Keep the `⟪…⟫` form for inline weights and
  the `➤` form for the command, and never put both in the same line — some renderers will try to chart it.
- **Diagram engine mismatch.** `directives#diagram-visualization` will happily emit mermaid, plantuml, or
  ASCII. If your publishing path renders one, pin it in the directive; otherwise the brief arrives with a
  picture nobody can open. The `🏳️diagram = off` flag in the definition is the cheaper default when the
  audience reads on a phone.
- **Weights are not measurements.** `[with weights]` yields prevalence *within the corpus you supplied*,
  not within the world. Label it that way (`4 of 6` beats `67%`), or a reader will treat a six-document
  sample as a survey.
- **Bracket parameters are learnable only from p2 examples.** The command glyph alone teaches nothing about
  `[format: …]` / `[concise]` / `[with: …]`. If you skip them, output length becomes model mood — which is
  the failure this cookbook exists to remove.
- **No invented capability.** This agent does not search the web, open tickets, run the migration, or fetch
  the document that "would clearly settle this". Name the gap; let a human decide to go get it.
- **Stale loads.** Alias ids (`pumps#cot`, `pumps#npl-intent` — aliases on servers ≥ wave 1: they load
  fine as `chain-of-thought`/`intent-declaration`, prefer canonical; errors on older servers), legacy
  `npl-load` CLI lines and whole-section loads
  (`NPLSpec(components=[{spec: "prefixes"}])` drags in the media prefixes) still circulate in research-style
  agents. `scripts/check-npl-ids.py` flags them; the live registry is in
  [loader-mechanics.md](../loader-mechanics.md).

**Verify before shipping:** `python3 scripts/check-npl-ids.py --glyphs references/cookbooks/research-reporting.md` — lint ids and glyphs; 0 errors (alias/whole-section warnings are intentional only where ignore-marked).

See also: [elements/prefixes.md](../elements/prefixes.md) · [elements/directives.md](../elements/directives.md) ·
[loader-mechanics.md](../loader-mechanics.md) · [best-practices.md](../best-practices.md) ·
[review-grading.md](review-grading.md) · [extraction-structured-output.md](extraction-structured-output.md)
