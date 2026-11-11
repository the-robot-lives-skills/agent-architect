# `prefixes` — element reference

What this is: response-mode indicators — an emoji plus `➤` at **line start**, followed by the instruction (`❓➤ What is X?`, `🧪➤ extract dates`). They turn a prompt into a command interface. Read this when you are giving an agent a set of one-line modes (extract, summarize, classify, translate) rather than prose per request.

Load grammar: `NPLLoad("prefixes#feature-extraction:+2")` (study; titles) · `NPLSpec(components=[{spec: "prefixes:feature-extraction", example_priority: 2}])` (bodies). All 15 components are priority 0; the ladder is `basic` (p1) → `with-output` (p1) → `complex` (p2).

**Section-name note:** `prefixes.yaml` declares `name: prefix` (singular) and has **no `slug:` field** — every other section file pairs the two. Load by the plural section name: `prefixes#…` / `prefixes:…` — verified live (an unknown-id probe returns "not found in section 'prefixes'" plus the 15 ids).

**No `require:` fields anywhere in this section**, unlike `directives` — the companions below are real dependencies the catalog simply doesn't declare.

## The bracket-qualifier habit (the actual teachable)

Undocumented in every `syntax:` line but pervasive in every example body: bracket parameters right after the arrow.

`[Python]` · `[voice: calm, speed: slow]` · `[format: TL;DR, Key Points, Conclusion]` · `[patterns: email, phone, url]` · `[PERSON, ORGANIZATION only]` · `[with timestamps]` · `[create]` · `[style: noir, length: 2 sentences, must include: rain]` — and the missing-input payload form `[___| document]` (`syntax#placeholder` / `syntax#omission`).

This habit lives only at example priorities 1–2, so a load without `:+2` teaches the glyph and hides the grammar. Ship at least one worked bracket line in the agent definition itself.

## Summary

| load id | prefix | one-liner | tier |
|---|---|---|---|
| `prefixes#feature-extraction` | `🧪➤` | pull named fields/patterns out of text | core |
| `prefixes#entity-recognition` | `👁️➤` | typed NER lines (`PERSON: …`) | core |
| `prefixes#summarization` | `📄➤` | condense, optionally `[format: …]` | core |
| `prefixes#classification` | `🏷️➤` | categorize against an enumerated class set | situational |
| `prefixes#question-answering` | `❓➤` | standalone factual answers, one per line | situational |
| `prefixes#code-generation` | `🖥️➤` | code with `[language]` pinned | situational |
| `prefixes#text-generation` | `🖋️➤` | constrained creative text `[style…, length…]` | situational |
| `prefixes#translation` | `🌐➤` | language conversion, multi-target via `→` | situational |
| `prefixes#conversation` | `💬➤` | one-line role-play/dialogue mode switch | situational |
| `prefixes#topic-modeling` | `📊➤` | theme lists / weighted topic distributions | niche ⚠ emoji collision |
| `prefixes#sentiment-analysis` | `💡➤` | polarity/intensity/aspect read | niche (overlaps classification) |
| `prefixes#text-to-speech` | `🔊➤` | emit TTS **parameters** for a real tool | niche ⚠ fabrication risk |
| `prefixes#speech-recognition` | `🗣️➤` | transcription spec for a real ASR stage | niche ⚠ fabrication risk |
| `prefixes#image-captioning` | `🖼️➤` | alt-text/caption facets for a real image | niche ⚠ fabrication risk |
| `prefixes#word-riddle` | `🗣️❓➤` | create/solve word riddles | niche (novelty) |

## Collision callouts

- **`📊` does two opposite jobs.** `📊➤` here = *analyze topics*; `⟪📊: mermaid …⟫` in [directives.md](directives.md) = *draw a chart*. Envelope is the only disambiguator; if the agent loads both, write the difference into a `note` section with `🎯`.
- **`➤` is shared.** Prefixes are `<emoji>➤ <instruction>` at line start with **no** `⟪⟫` envelope; `directives#explicit-instruction` puts a bare `➤` *inside* `⟪…⟫`. Detection regexes require the `➤` immediately after the emoji, so they don't technically cross-match — but models can blur them, so keep one family per agent where possible.
- **`🗣️` is shared.** `prefixes#speech-recognition` is `🗣️➤` and `prefixes#word-riddle` is `🗣️❓➤` (the only two-emoji prefix in the catalog) — regex-safe, human/model-confusing, and a known mis-route risk.
- **Fabrication risk (three prefixes).** `🔊➤`, `🗣️➤`, and `🖼️➤` examples show assistant messages claiming "[Audio generated]", transcripts of `[___| audio]`, and captions of images that were never attached. A text model has no ears and no eyes. Honest usage: the agent emits a **spec/parameters for a tool that does the work**, or the prefix is used only when a real audio/image input is present in the turn. Do not load these verbatim into an agent — that is how a catalog teaches hallucination.

## Components

### `prefixes#feature-extraction`
- **Emits/syntax:** `🧪➤ <extraction instruction>` — commonly `🧪➤ [patterns: email, phone, url] [___| text]`
- **Use when:** the workhorse for structured-output agents: dates/amounts, criteria-driven field pulls, pattern lists; pairs with `👁️➤` (entities) and `🏷️➤` (labels).
- **Avoid when:** you need machine-parseable JSON — output here is `**Field**: values` prose; combine with `prompt-sections#format-prompt-section` or a `named-template` for strict shapes.
- **Pairs/conflicts:** pairs `entity-recognition`, `classification`, `directives#table-formatting` (extract → table).
- **Best example:** `pattern-extraction` (p2; `example_priority: 2`) — `[patterns: …]` qualifier + matched-field output + a confidence line.
- **Gotchas:** declare the field list — the prefix does not conjure which fields matter.

### `prefixes#entity-recognition`
- **Emits/syntax:** `👁️➤ <NER instruction>` — `👁️➤ [PERSON, ORGANIZATION only] [___| text]`
- **Use when:** structured extraction of named entities from prose (PERSON/ORG/LOCATION/DATE/PRODUCT), type-filtered extraction.
- **Avoid when:** JSON output is required (same prose-line caveat as `🧪➤`); no proper nouns to find.
- **Pairs/conflicts:** pairs `feature-extraction` (🧪 is the general workhorse, 👁️ the proper-noun specialist) and `classification`.
- **Best example:** `typed-entity-extraction` (p2) — the `[PERSON, ORGANIZATION only]` filter; the cleanest bracket-qualifier demo in the file.
- **Gotchas:** the type set must be stated or the model invents categories.

### `prefixes#summarization`
- **Emits/syntax:** `📄➤ <summarization instruction>` — `📄➤ [format: TL;DR, Key Points, Conclusion] [___| document]`
- **Use when:** any condense task; one-sentence constraints; structured sections via the `[format: …]` param.
- **Avoid when:** specific facts only (`🧪➤` is sharper) or when structure must be preserved verbatim.
- **Pairs/conflicts:** pairs `topic-modeling` and `directives#section-reference` (navigable summaries).
- **Best example:** `structured-summary` (p2) — the `[format: …]` param plus the `[___| document]` payload placeholder in one line: both conventions, one demo.
- **Gotchas:** body needs `example_priority: 2`; the `[format:]` list is the pattern other modes copy.

### `prefixes#classification`
- **Emits/syntax:** `🏷️➤ <classification instruction>`
- **Use when:** ticket routing, tagging against an enumerated candidate list, multi-label output (Primary/Secondary).
- **Avoid when:** freeform analysis; **classes are not enumerated** — the prefix does not conjure them (the catalog's own example lists "Categories: Technology, Health…" explicitly).
- **Pairs/conflicts:** overlaps `sentiment-analysis` (sentiment *is* classification — pick one per agent); pairs `feature-extraction`; the `analyze-content` category example stacks `🏷️💡📄🧪`.
- **Best example:** `multi-label-classification` (p2) — candidate set + label list + primary/secondary output shape.
- **Gotchas:** redundant boundary with `💡➤` is a catalog defect, not a design choice to preserve.

### `prefixes#question-answering`
- **Emits/syntax:** `❓➤ <question>`
- **Use when:** batch/sequential factual queries where each line is answered standalone; terse answer discipline.
- **Avoid when:** a single question in prose — the prefix adds nothing a question mark lacks.
- **Pairs/conflicts:** the multi-question sequential form is p2; rival is `conversation` (dialogue vs answer).
- **Best example:** `multi-question-thread` (p2) — two `❓➤` lines with terse paired answers, teaching the sequential idiom.
- **Gotchas:** `:+2` is where the value is; `:+1` is a one-liner demo.

### `prefixes#code-generation`
- **Emits/syntax:** `🖥️➤ <code instruction>` — `🖥️➤ [Python] Fibonacci function, iterative approach.`
- **Use when:** pinning the target language via brackets, including multi-language parity tasks (`[Python, JavaScript, Go]`).
- **Avoid when:** editing existing repo code (file context matters more than the prefix); **the agent has real tools — use them instead of generating blind**.
- **Pairs/conflicts:** pairs `directives#table-formatting` (spec → table) and `directives#explicit-instruction` (constraints).
- **Best example:** `code-generation-with-output` (p1) — the language-in-brackets idiom; `:+2` for the multi-language parity format.
- **Gotchas:** without a bracket language the model picks one; without a test gate it picks a wrong one.

### `prefixes#text-generation`
- **Emits/syntax:** `🖋️➤ <generation instruction>` — `🖋️➤ [style: noir, length: 2 sentences, must include: rain] …`
- **Use when:** constrained generation — the `[style: …, length: …, must include: …]` bracket form is the useful trick.
- **Avoid when:** a plain ask for prose (no gain over natural language); structured documents (`code-generation`, a template).
- **Pairs/conflicts:** pairs `conversation` for scripted dialogue; its imperative cousin is `directives#explicit-instruction`.
- **Best example:** `constrained-generation` (p2) — the strongest qualifier example in the section.
- **Gotchas:** length constraints here compete with `syntax#size-indicator` on an in-fill slot — use one mechanism per prompt.

### `prefixes#translation`
- **Emits/syntax:** `🌐➤ <translation instruction>` — multi-target shorthand `🌐➤ "Good morning" → Spanish, French, German`
- **Use when:** multilingual pipeline steps with direction stated ("from X to Y"), or multi-target fan-out.
- **Avoid when:** one phrase inside a conversation (plain text does it).
- **Pairs/conflicts:** the `→` multi-target form is p2 only; combine with `directives#explicit-instruction` for do-not-translate lists.
- **Best example:** `multi-language-translation` (p2) — the compact `→ langs` qualifier form.
- **Gotchas:** the arrow form is an example-level idiom, not documented in any syntax line.

### `prefixes#conversation`
- **Emits/syntax:** `💬➤ <dialogue instruction>`
- **Use when:** role-play seeds (support agent, reservation assistant), dialogue simulation for training data or tests.
- **Avoid when:** a full persona is needed — `declarations#persona-agent-declaration` and the persona pumps own that; `💬➤` is a one-line mode switch only.
- **Pairs/conflicts:** pairs `text-generation` for scripted dialogue.
- **Best example:** `multi-turn-dialogue` (p2) — the system sets `💬➤` role-play, then a plain user turn follows: proof that **the prefix persists across turns** without repeating.
- **Gotchas:** persistence cuts both ways — a stale `💬➤` keeps an agent in character three turns later.

### `prefixes#topic-modeling`
- **Emits/syntax:** `📊➤ <topic instruction>` — `📊➤ [with weights] [___| corpus]`
- **Use when:** corpus-level theme lists and weighted distributions (percentages + primary concern).
- **Avoid when:** you want a **chart** — that is `directives#diagram-visualization`'s `⟪📊:⟫`. Also avoid for a single document (`summarization` suffices).
- **Pairs/conflicts:** pairs `summarization`, `classification`; collides with the directive's `📊`.
- **Best example:** `weighted-topic-analysis` (p2) — `[with weights]` + placeholder corpus.
- **Gotchas:** the collision is the whole reason this file exists in two halves; disambiguate in a note.

### `prefixes#sentiment-analysis`
- **Emits/syntax:** `💡➤ <sentiment instruction>`
- **Use when:** review/ticket tone scoring with aspect breakdown, comparative A/B/C reads.
- **Avoid when:** numbers are consumed by code — a model-invented `-0.3` is fake precision (fine for human summaries, dangerous in pipelines); redundant with `classification` — pick one per agent.
- **Pairs/conflicts:** pairs `classification` (overlap), the `analyze-content` category stack.
- **Best example:** `comparative-sentiment` (p2) — three-way comparison plus a variance note.
- **Gotchas:** if you keep it, bound the scale in a `note` ("integer −2…+2, no decimals") or the output pretends to be measured.

### `prefixes#text-to-speech`
- **Emits/syntax:** `🔊➤ <TTS instruction>` — `🔊➤ [voice: calm, speed: slow] [___| text]`
- **Use when:** specifying TTS configuration **for a downstream tool** (voice/speed params via brackets) — the agent emits a spec, not audio.
- **Avoid when:** the example's framing is reproduced: its assistant output claims `[Audio generated] … WAV 44.1kHz`, which is a hallucinated capability. Reword so the agent returns parameters for a real TTS call.
- **Pairs/conflicts:** `[voice: …, speed: …]`; the `[dialogue mode]` multi-voice form is p2.
- **Best example:** `multi-voice-tts` (p2) — the dialogue-voice spec pattern, **with its fake output flagged in the definition**.
- **Gotchas:** ⚠ fabrication risk; load only when a TTS tool actually exists.

### `prefixes#speech-recognition`
- **Emits/syntax:** `🗣️➤ <transcription instruction>` — flags `[with timestamps]`, `[identify speakers, include confidence]`
- **Use when:** a multimodal pipeline where an ASR tool genuinely feeds the transcript, and you need the flag vocabulary.
- **Avoid when:** the model has no audio input — the examples fabricate transcripts from `[___| audio]`, the same failure class as TTS.
- **Pairs/conflicts:** shares the `🗣️` base glyph with `word-riddle`; diarization form at p2.
- **Best example:** `multi-speaker-transcription` (p2) — speaker + confidence line format.
- **Gotchas:** ⚠ fabrication risk; `🗣️➤` vs `🗣️❓➤` routing confusion.

### `prefixes#image-captioning`
- **Emits/syntax:** `🖼️➤ <captioning instruction>` — `🖼️➤ [format: subject, setting, mood, technical]`
- **Use when:** a11y alt-text pipelines with structured caption facets, **when an image is actually attached to the turn**.
- **Avoid when:** the model is text-only — the catalog's placeholder-input captions are fabricated.
- **Pairs/conflicts:** sits in the visual-audio category with the speech pair; pair `directives#explanatory-note` for the a11y rationale.
- **Best example:** `structured-captioning` — the four-facet caption output, and the clearest `[format: …]` consumer; `:+2`.
- **Gotchas:** ⚠ fabrication risk; vision-capable model + real image, or don't ship the prefix.

### `prefixes#word-riddle`
- **Emits/syntax:** `🗣️❓➤ <riddle instruction>` — create mode `🗣️❓➤ [create] Theme: time`
- **Use when:** engagement/edutainment content, icebreakers — genuinely niche.
- **Avoid when:** almost everything else; keep it out of a work agent (it also confuses the `🗣️` family).
- **Pairs/conflicts:** pairs `text-generation` (creation mode); collides visually with `speech-recognition`.
- **Best example:** `riddle-with-output` (p1) — the self-referential riddle answer format; `[create]` form at p2.
- **Gotchas:** a clean way to spend load tokens for nothing: `NPLLoad("prefixes -prefixes#word-riddle")` <!-- npl-lint:ignore --> is the subtraction idiom in practice.

## Section verdict

**Always know:** `feature-extraction` (🧪➤) + `entity-recognition` (👁️➤) as the extraction duo, `summarization` (📄➤) with `[format: …]`, and the bracket-qualifier habit that binds them.
**Situational:** `classification`, `question-answering`, `code-generation`, `text-generation`, `translation`, `conversation` — command interfaces and constrained generation.
**Niche:** `topic-modeling` (collision), `sentiment-analysis` (redundant), the media trio `text-to-speech` / `speech-recognition` / `image-captioning` (spec-emitters only; examples model hallucinated capability), `word-riddle` (novelty).
**Defects:** section declares `name: prefix` with no `slug:`; zero `require:` fields anywhere, so companions (`syntax#omission`, `syntax#placeholder`, `syntax#qualifier`) must be named by hand in NPLLoad lines; the bracket-qualifier convention exists only inside example bodies; `📊` and `🗣️` glyph reuse; `classification`/`sentiment-analysis` boundary; fake-capability example outputs.
**A good trimmed load** (i18n worker, showing subtraction grammar): `NPLLoad("prefixes:+2 -prefixes#word-riddle -prefixes#text-to-speech -prefixes#speech-recognition -prefixes#image-captioning")`. <!-- npl-lint:ignore -->

## See also

[directives.md](directives.md) (the `📊`/`➤` collisions, envelope vs prefix) · [syntax.md](syntax.md) (`qualifier`, `omission`, `placeholder` behind the bracket habit) · [prompt-sections.md](prompt-sections.md) (`format` for strict output shapes) · [declarations-special.md](declarations-special.md) (persona declarations vs `💬➤`) · [../loader-mechanics.md](../loader-mechanics.md) · [../catalog-defects.md](../catalog-defects.md) · [../cookbooks/extraction-structured-output.md](../cookbooks/extraction-structured-output.md) · [../cookbooks/research-reporting.md](../cookbooks/research-reporting.md) · overlap check: prompt-engineer skill, `references/npl/npl-syntax-reference.md` § 7
