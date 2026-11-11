# Catalog Defects — known bugs in the NPL convention catalog, with workarounds

What this is: every defect the survey notes (00–06) found in the live catalog and loader surface, as a route-around table: where it lives, how it bites an author, the workaround to encode in a definition, and the fix the catalog owner should apply. **Read this before copying any catalog example verbatim** — several "NPL-looking" strings in the catalog are wrong, and agents have propagated them. Line numbers are approximate (from the survey read of `conventions/*.yaml`); re-verify by probe, not by memory.

## Loader & tool surface (notes 00, probes 2026-11-11)

| Defect | Where | Impact on authors | Workaround | Catalog fix |
|---|---|---|---|---|
| Tool docs cited `pumps:npl-intent` | MCP tool description (fixed ≥ wave 1: tag-as-id examples corrected) | resolves as alias on ≥ wave-1 servers, errors on older — tag ≠ canonical id | write `pumps#intent-declaration` / `pumps:intent-declaration` | done ≥ wave 1 (NPL #114 / AKM #461) — tool docs now use canonical ids and list aliases |
| `NPLLoad` lists `requires` but doesn't load them | loader behavior | definitions ship undefined `[___|…]`, `<term>`, 🎯 | add `syntax#placeholder syntax#qualifier syntax#omission syntax#attention` explicitly when loading prompt-sections/directives | auto-resolve like NPLSpec, or say so in docs |
| `:+N` doesn't render example bodies (titles only) | loader behavior | authors expect demos from NPLLoad and think the catalog is broken | bodies ⇒ `NPLSpec(example_priority: N)` | document asymmetry in tool description |
| Loader dep-graph didn't follow alias ids | loader dependency walk (`require:` resolution), pre-wave-1 | an alias load (`pumps#cot`) resolved the pump but dependency/example-selection keyed on the canonical id mis-tracked it | pin canonical ids; on ≥ wave-1 servers the alias resolves to canonical before the dep walk | **fixed ≥ wave 1 (NPL #114 / AKM #461)** — alias resolves to canonical before the dependency walk |
| Instructional entries not loadable (pre-wave-1) | `pumps#pump-ordering`, `pumps#mode-registry`, … | agents instructed to load them died at boot on older servers | on ≥ wave-1 servers load them **by explicit id** (whole-section loads exclude them); inline the content when targeting older (this skill does: response skeleton in [agent-anatomy.md](agent-anatomy.md)) | fixed ≥ wave 1 (NPL #114 / AKM #461) — instructional ids loadable when named |
| `NPLSpec(rendered=[…])` wants objects | parameter schema; `skip=[…]` (NPLLoad) takes strings | loud arg-rejection (`not of type object at #/rendered/0`) when copying `rendered: [term]` shorthand | `rendered: [{spec:"pumps:intent-declaration"}]` | accept both, or document loudly |

## syntax (notes 01)

| Defect | Where | Impact on authors | Workaround | Catalog fix |
|---|---|---|---|---|
| p2 examples teach fake syntax: literal `<npl-{type}>` unsubstituted | `syntax#prompt-section` examples `multi-section-types`, `nested-content-in-section` (labels repeat the placeholder 3×) | model copies a template placeholder as if it were markup | re-teach containers from the category example `containers-combined` (real `<npl-syntax>`/`<npl-example>`/`<npl-note>` tags); don't load `syntax#prompt-section:+2` | substitute the placeholders in the examples <!-- npl-lint:ignore --> — **still open at wave 1** (re-verified in the wave-1 YAML, 2026-11-12) |
| Bogus `require:` metadata | `syntax#highlight` "requires placeholder"; `syntax#attention` "requires qualifier" — contradicted by their own examples | authors over-add deps; distrust all requires | treat `require:` as advisory; add deps only where your text uses them | regenerate requires from actual example content — **still open at wave 1** (requires re-verified present, 2026-11-12) |
| `@index` documented, never exemplified | `syntax#conditional-logic` | authors can't learn the loop-index form from the catalog | show it in your own examples with a note | add an example |
| `syntax#prompt-section` overlaps the `prompt-sections`/`special-sections` sections | same tags (`<npl-note>` etc.), two homes | contradictory container vocabularies (`<npl-note>` vs `<npl-prompt-section type="note">`) | per agent, pick one container dialect and say so in a note (most agents: `prompt-sections#*` typed form) | cross-reference the three; state which is canonical <!-- npl-lint:ignore --> |
| Backtick-container variants (```` ```npl-note ````) have no backing load id | `syntax#prompt-section` | the backtick forms can't be loaded or studied by id | inline them in your definition; study via `npl/npl-full.md`; load the typed form (`prompt-sections#…`) for study | document the variants under prompt-sections |

## pumps (notes 02)

| Defect | Where | Impact on authors | Workaround | Catalog fix |
|---|---|---|---|---|
| `<npl-reflection>` in instructional templates — not the canonical tag | `pumps#reflection`'s instructional entries `agent-integration-patterns`, `planning-implementation` | copying the service template emits an unparseable tag (canonical: `<npl-ref>`) | teach tags from the id/tag table in SKILL.md; fix any copied template | replace `<npl-reflection>` → `<npl-ref>` in both notes <!-- npl-lint:ignore --> — **fixed ≥ wave 1 (NPL #114)** — both notes emit `<npl-ref>` now; old copied templates still carry the stale tag |
| Flag-name drift, no normative registry | `pumps#runtime-flags` examples: `name="hormones"` (id is synthetic-hormones), `name="thought-bubbles"` (plural), `factor.FTG`, `threshold.self-reflection` | flags that silently do nothing because names guessed | use only flag names the examples demonstrate; pin the vocabulary in your definition | publish a flag-name registry |
| `example:` key vs `thread:` key | `pumps#runtime-flags` examples (`security-flags`, `debug-flags`, `tireless-flags`) | those three may render differently through NPLSpec | verify render before relying on them | normalize to `thread:` — **fixed ≥ wave 1 (NPL #114)** — examples now use `thread:` |
| Duplicated duty: thought-bubble `eval` type ≡ reflection `<eval>` annotation | `pumps#thought-bubble` vs `pumps#reflection` | two channels for one eval flag → drift | pick one channel per agent (reflection is the documented home) | cross-reference, deprecate one |
| Near-verbatim duplication inflates payloads | category `planning-combined` reprints `rate-limiting-intent` + `arch-decision`; `reasoning-combined` duplicates `math-cot`; `threshold-reference` restates hormone spec | combined examples are **unsuppressible** at boot (see Budget) so you pay for the dupes anyway | budget 3–6k tokens per boot set; don't add pumps hoping to skip "already-shown" ones | dedupe category examples |
| Type vocabulary `best-practice` vs `best-practices` | instructional entries | cosmetic grep breakage | ignore | normalized ≥ wave 1 |

## prompt-sections (notes 03)

| Defect | Where | Impact on authors | Workaround | Catalog fix |
|---|---|---|---|---|
| `artifact-prompt-section`: canonical syntax is XML `<artifact>`, **all** examples use a ```` ```artifact ```` fence | `prompt-sections#artifact-prompt-section` | internally contradictory component; agents mix the two forms | pick the fence form (matches every example) and never mix within one definition | reconcile syntax line vs examples — **fixed ≥ wave 1 (NPL #114)** — canonical syntax now the ```artifact fence form, matching every example |
| Three brace dialects, no guidance | `prompt-sections#template-prompt-section` single-brace `{if}/{foreach}/@last` vs `prompt-sections#handlebars-instructions` double-brace vs `format` p2 embedding `{{foreach}}` | model mixes dialects in one output | one dialect per agent, declared in a `prompt-sections#note-prompt-section`; default = double-brace (matches `syntax#conditional-logic`) | state a precedence rule in the catalog |
| Duplicate algorithm encodings both at priority 0 | `prompt-sections#alg-prompt-section` + `prompt-sections#alg-pseudo-prompt-section` (tagged) vs `prompt-sections#algorithm-specification` (fenced twins) | two dialects loaded = ambiguity | ship one; fenced only for markdown-native prompts or the ` ```alg-<language>`/` ```alg-flowchart` variants | merge or cross-reference with a decision rule |
| `formal-proof`'s only example sits at priority 2 | `prompt-sections#formal-proof` | `:+1` loads show nothing — looks empty/broken | always `prompt-sections#formal-proof:+2` | add a p1 example |
| Late-added components lack `require:` lists; Title-Case `title:` vs lowercase | `handlebars-instructions`, `algorithm-specification`, `iterative-annotation`, `formal-proof` | under-declared deps; grep inconsistency | add syntax deps manually | normalize second generation |
| `covers:` lists skip 6 of 16 components | category examples | combined demos don't teach the newer half | study late components via their own `:+1` loads | extend covers lists |
| id ≠ tag: `symbolic-logic` renders `type="logic"` | `prompt-sections#symbolic-logic` | load-by-tag errors (`#logic`) | load `symbolic-logic`, write `type="logic"` | table in docs |
| ` ```alg-<language>` and ` ```alg-flowchart` have zero examples | `prompt-sections#algorithm-specification` | unverifiable claims | don't ship them in boot blocks untested | add examples |

## directives & prefixes (notes 04)

| Defect | Where | Impact on authors | Workaround | Catalog fix |
|---|---|---|---|---|
| 📊 means two things | `directives#diagram-visualization` `⟪📊: …⟫` (draw) vs `prefixes#topic-modeling` `📊➤` (analyze) | model mis-routes chart requests | disambiguate in a note inside the definition ("⟪📊: draw; 📊➤ topics") | rename one glyph |
| `➤` overload | directive `⟪➤: …⟫` vs every prefix `❓➤` | parse blur mid-line | prefixes at line start only; directives always inside `⟪⟫` | document the position rule |
| `todo-task` syntax line `⟪⬜: task| details⟫` vs examples without the pipe | `directives#todo-task` | inconsistent emitted form | follow the examples (plain `⟪⬜: task⟫`; pipe for details) | align syntax line — **fixed ≥ wave 1 (NPL #114)** — syntax is now `⟪⬜: task | details⟫`, matching the examples |
| Fake-capability examples | `prefixes#text-to-speech` ("[Audio generated]… WAV 44.1kHz"), `#speech-recognition` (fabricated transcripts), `#image-captioning`; also `directives#temporal-control`, `#interactive-element`, `#identifier-management` (agents can't schedule/click/mint real UUIDs) | catalog teaches hallucinated outputs if loaded verbatim | use only as **spec emitters** for a real backing tool, and say so; else don't load | rewrite examples to emit configs, not fake media — **prefixes leg fixed ≥ wave 1 (NPL #114)** — media-prefix examples now emit tool requests with a "requires a real tool" note; `directives#temporal-control`/`#interactive-element`/`#identifier-management` still open |
| Undocumented qualifier slots | bracket params `[voice: calm]`, `[format: TL;DR, …]`, `[patterns: …]` and a third `| animated: true` segment appear only at example p1–p2, never in `syntax:` lines | default-load authors never learn the real idiom | teach from `:+2` bodies (this skill's elements/prefixes notes do) | add the bracket-qualifier form to syntax lines |
| Category `*-combined` examples have no priority ⇒ likely title-only forever | directives (4) + prefixes (7) | best cross-component demos sit in the least-loadable place | hand-copy into cookbooks (done: `references/cookbooks/`) | give them priority 1 |
| `prefixes.yaml` has `name: prefix` singular and **no `slug:`** | file header | section-name doubt (`prefix` vs `prefixes`) | load `prefixes` (filename key; confirmed live) | add `slug: prefixes` |
| classification vs sentiment-analysis redundant boundary | `prefixes#classification` example demos sentiment | two prefixes, one job | pick one per agent | note the overlap |

## declarations & special-sections (notes 05; trailing-quote case re-confirmed live 2026-11-11)

| Defect | Where | Impact on authors | Workaround | Catalog fix |
|---|---|---|---|---|
| Stray trailing `"` in canonical syntax strings — agents copy it | `special-sections#agent-declaration` (`⌞agent-name⌟"`) and `#npl-extension` (`⌞extend:NPL@version⌟"`) — visible in live NPLLoad output | malformed footers in every generated definition | strip it; correct forms in [agent-anatomy.md](agent-anatomy.md) | delete the quote in both syntax strings — **fixed ≥ wave 1 (NPL #114)** — both strings clean; old copied definitions still carry the quote |
| Type drift: `specialist` | `special-sections#agent-declaration` accepts `persona|tool|service|specialist`; `declarations#agent-declaration` regex rejects `specialist` | a `specialist` agent validates under one section's detector, fails the other's | recommend the three canonical types | unify the regexes — **fixed ≥ wave 1 (NPL #114)** — declarations regex now accepts `specialist` too |
| Version drift in examples | declarations examples all say `NPL@0.1`; special-sections say `NPL@1.0`; manifest `version: 1.0` | stale version strings propagate into prompts | always `NPL@1.0` | bump example versions — **fixed ≥ wave 1 (NPL #114)** — declarations examples now `NPL@1.0` |
| Two-section id collision | `agent-declaration` in declarations (XML form) *and* special-sections (raw form); `special-sections#npl-extension` ≡ `declarations#framework-extension` (same detection regex) | authors load "the wrong one" unknowingly | know what each renders (probe both once); prefer special-sections for markup, declarations for type prose | alias or cross-link the twins |
| Runtime-flags shows two flag styles | `key: value` (basic-flags) vs `🏳️key = value` (scoped/output examples — only the second matches the detection regex) | `key: value` lines may not parse | use `flag = value` lines inside `⌜🏳️ … ⌟` | deprecate the colon style |
| Label taxonomy violated | special-sections component/example `labels:` are raw glyphs (`⌜extend:NPL@version⌝`, `{placeholder}`, `🙋 aliases`) vs `npl.yaml` taxonomy (scope/function/domain/priority) | label-based element search fails on this section | don't trust labels in special-sections | relabel |
| File `name:` singular vs slug plural | `special-section` (slug `special-sections`); same class as `prefix`/`prefixes` | grep/doc confusion | load by plural slug | fix display names |
| Same wrapper taught 3× | the persona-, tool-, and service-agent-declaration components in `declarations` (three ids, one slot) | wasted loads choosing between them | load `declarations#agent-declaration` once; type-choice table in [agent-anatomy.md](agent-anatomy.md) | collapse to one component with a type table |
| 🙋 alias has no agent-corpus demonstration | only `conventions/special-sections.yaml:318,328` | authors never see it used | this skill teaches it directly | add an alias example thread |

## Manifest / docs cross-cutting (notes 05, 06)

| Defect | Where | Impact on authors | Workaround | Catalog fix |
|---|---|---|---|---|
| `npl.yaml` concepts omit special-sections and prompt-sections | manifest `concepts:` (6 only) | two of seven sections undefined in the framework's self-description | this skill's elements files cover them | add the two concepts |
| npl-full.md headings cosmetic: `## prefix`, `## special-section`, `## prompt sections` | `npl/npl-full.md` ~1390/1655/2039 | grepping doc headings ≠ load keys | keys come from filenames (`prefixes`, `special-sections`, `prompt-sections`) | render headings from slugs |
| Legacy `npl-load` CLI still quoted in skeletons/templates <!-- npl-lint:ignore --> | `agents/skeleton/*.npl-template.md`, `npl-marketing-writer`, `npl-nimps` | dot/comma grammar (`pumps.cot`-style) mixes into new prompts | rewrite to NPLLoad/NPLSpec; dead `--skip {@handle}` → "load once at boot" rule ([loader-mechanics.md](loader-mechanics.md)) | retire the skeleton templates |

See also: [loader-mechanics.md](loader-mechanics.md) (probe-before-copy discipline) · [best-practices.md](best-practices.md) (anti-patterns on the agent side) · [agent-anatomy.md](agent-anatomy.md) (correct framing strings) · per-element detail: `elements/`.
