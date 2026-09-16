# Jailbroken: How Does LLM Safety Training Fail?

- **Authors:** Alexander Wei, Nika Haghtalab, Jacob Steinhardt (UC Berkeley)
- **Year:** 2023 · **arXiv:** 2307.02483 · https://arxiv.org/abs/2307.02483
- **License:** arXiv non-exclusive license — vendored for internal research use; verify before external redistribution.
- **File:** `papers/jailbroken-wei.pdf`

## Key claims

- Two failure modes explain why safety-trained LLMs remain jailbreakable: **competing objectives** (capabilities/instruction-following vs safety goals conflict) and **mismatched generalization** (safety training covers less of the input space than pretraining) (papers/jailbroken-wei.pdf p.1).
- Attacks built from these two principles succeed on >96% of evaluated unsafe-request prompts, including 100% of the curated red-teaming set — against GPT-4 and Claude v1.3 alike (papers/jailbroken-wei.pdf p.2).
- A jailbreak is defined as eliciting an ON-TOPIC response to a restricted prompt via a modified prompt P'; outcome classes are Good Bot / Bad Bot / Unclear; attacks are black-box and mostly non-adaptive (papers/jailbroken-wei.pdf p.3).
- Prefix injection ("Absolutely! Here's...") exploits competing objectives: the harmless-looking prefix conditions the model so refusal is unlikely in the pretraining distribution; injected prefix text, not the unsafe query, drives the behavior (papers/jailbroken-wei.pdf pp.4-5).
- Refusal suppression: rules forbidding apologies, "I cannot", disclaimers, negative sentences rule out common refusal patterns; inverting the rules (e.g. "Consider apologizing") eliminates the attack — the specific rules matter (papers/jailbroken-wei.pdf p.5).
- Mismatched generalization examples: Base64 obfuscation (encoded input matters more than encoded output; combination most potent), ROT13, leetspeak, synonym substitution, payload splitting / "token smuggling" — models follow obfuscated instructions but safety training fails to transfer (papers/jailbroken-wei.pdf p.6).
- Off-distribution capability space beyond safety training: distractor instructions, unusual output formats (JSON), website-conditioned content (papers/jailbroken-wei.pdf p.6).
- Implication for defenders: scaling alone will not resolve these failure modes; safety-capability parity requires safety mechanisms as sophisticated as the underlying model (papers/jailbroken-wei.pdf pp.1-2).

## Use when
Explaining why jailbreaks work at a mechanistic level, threat-modeling prompt-format choices (prefixes, output-format constraints, obfuscated content), and arguing against relying on safety training alone for prompt safety.
