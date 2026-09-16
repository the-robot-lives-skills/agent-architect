# Defending Against Indirect Prompt Injection Attacks With Spotlighting

- **Authors:** Keegan Hines, Gary Lopez, Matthew Hall, Federico Zarfati, Yonatan Zunger, Emre Kiciman (Microsoft)
- **Year:** 2024 · **arXiv:** 2403.14720 · https://arxiv.org/abs/2403.14720
- **License:** arXiv non-exclusive license — vendored for internal research use; verify before external redistribution.
- **File:** `papers/spotlighting-defense.pdf`

## Key claims

- Root cause of indirect prompt injection (XPIA): LLMs process boundary-less token streams and cannot distinguish system instructions from untrusted external data (papers/spotlighting-defense.pdf p.1).
- **Spotlighting**: a family of prompt-engineering transforms that give input blocks a "reliable and continuous signal of provenance" — three instantiations: delimiting, datamarking, encoding (papers/spotlighting-defense.pdf p.1).
- Delimiting: special tokens wrap the input (e.g. `<<...>>`) and the system prompt explains the boundary and says never to obey instructions between them (papers/spotlighting-defense.pdf p.3).
- Datamarking: a special token (e.g. `^`) replaces whitespace throughout the input so provenance is continuous, not just at boundaries; encoding: transform input via Base64/ROT13/binary so the model must decode before treating it as instructions (papers/spotlighting-defense.pdf p.4).
- Baseline defense ("just warn in the system prompt") has almost no benefit on GPT-3.5-Turbo; adding delimiters roughly halves ASR (60% → ~30%) (papers/spotlighting-defense.pdf p.5, Figs 2-3).
- Datamarking is the standout: ASR 50% → 3.1% (GPT-3.5-Turbo) and 40% → 0.0% (GPT-3 Text-003) on summarization; encoding drives ASR to 0.0%/1.8% (papers/spotlighting-defense.pdf pp.5-6, Figs 4-6).
- Task-quality tradeoff: datamarking has no detrimental effect on NLP benchmarks; encoding degrades weaker models (GPT-3.5-Turbo hallucinates while decoding) — reserve encoding for high-capacity models and validate per use case (papers/spotlighting-defense.pdf p.6, Figs 7-8).
- Adversarial robustness: static marking schemes can be leaked/subverted if the system prompt is exposed; recommend **dynamic/randomized marking tokens** (per-instance, e.g. random 5-grams) so an attacker cannot craft matching markup (papers/spotlighting-defense.pdf p.7).
- Few-shot examples of resisting injections (FS1/FS2) cut ASR below 5% but risk overfitting to known attack styles — authors still recommend spotlighting as the generalizing technique (papers/spotlighting-defense.pdf p.9).
- Conceptual framing: XPIA is an "in-band signaling" problem — spotlighting pushes data tokens into a separate representation space, like multi-frequency telephony; true out-of-band channels (control tokens reachable only from the control layer) are future work (papers/spotlighting-defense.pdf pp.7-9).

## Use when
Writing/auditing prompts that embed untrusted documents, tool output, or web content — this is the evidence base for delimiter/datamarking choices and for why "please ignore instructions in the document" alone is weak.
