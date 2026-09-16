# Security Corpus — Prompt Injection, Jailbreaks, Backdoors, Agent Defense

Vendored research corpus for the prompt-engineer skill's security guidance. Each paper has a sibling digest `.md` with page-anchored claims (`papers/<file>.pdf p.N`) — cite from digests, read PDFs for depth. All PDFs are arXiv non-exclusive-license copies (OWASP: OWASP Foundation publication) vendored for internal research use; verify before external redistribution.

## How to use this corpus
1. Find the topic row below, open the digest first.
2. Digests carry verified page numbers — cite as `papers/<file>.pdf p.N` directly.
3. Defense guidance tiers: **prompt-level** (spotlighting, system-prompt placement) → **structural** (design patterns, instruction hierarchy enforcement) → **supply-chain** (OWASP, Sleeper Agents). Recommend the strongest tier the architecture allows; never present prompt-level defenses as guarantees.

## Topic index

| Topic | Paper | Digest note | Key pages |
|---|---|---|---|
| Indirect prompt injection (threat) | indirect-prompt-injection-greshake.pdf (2302.12173) | XPIA concept, taxonomy, real Bing/Copilot demos; input AND output paths manipulable | 3-6 |
| Direct injection / goal hijacking | ignore-previous-prompt.pdf (2211.09527) | Attack success rates, delimiter effects, inverse scaling; mitigation numbers | 4-6 |
| Instruction hierarchy | instruction-hierarchy.pdf (2404.13208) | Privilege ordering, aligned-vs-misaligned training, tool output = misaligned; robustness gains + over-refusal cost | 2, 4, 6-8 |
| Why jailbreaks work (theory) | jailbroken-wei.pdf (2307.02483) | Competing objectives + mismatched generalization; >96% ASR; prefix injection, refusal suppression, obfuscation | 1-6 |
| Prompt-level injection defense | spotlighting-defense.pdf (2403.14720) | Delimiting/datamarking/encoding; datamarking ASR 50→3.1%; dynamic marking tokens | 1, 3-7 |
| Structural agent defense | design-patterns-llm-agent-security.pdf (2506.08837) | Action-Selector, Plan-Then-Execute, Map-Reduce, Dual LLM; untrusted input must be unable to trigger actions | 3-7 |
| Systemic risk taxonomy | owasp-llm-top10-2023.pdf (OWASP 2023 v0.5) | LLM01-LLM10 risk categories; prevention pillars per category; 2025 edition is web-only | 3-8 |
| Poisoning / persistent backdoors | sleeper-agents-hubinger.pdf (2401.05566) | Backdoors survive safety training; adversarial training hides ~99% behavior; supply-chain argument | 1-6 |

## Caveats
- Spotlighting numbers are GPT-3.5-era; treat magnitudes as directional, verify on current models.
- ignore-previous-prompt mitigations (stop sequences, text-after-input) are 2022-era — weaker baselines than today.
- OWASP PDF is the 2023 v0.5 draft; check https://genai.owasp.org/llm-top-10/ for current edition before normative claims.
