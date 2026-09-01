# Design Patterns for Securing LLM Agents against Prompt Injections

- **Authors:** Luca Beurer-Kellner, Beat Buesser, Ana-Maria Crețu, Edoardo Debenedetti, Daniel Dobos, Daniel Fabian, Marc Fischer, David Froelicher, Kathrin Grosse, Daniel Naeff, Ezinwanne Ozoani, Andrew Paverd, Florian Tramèr, Václav Volhejn (Invariant Labs, IBM, EPFL, ETH Zurich, Swisscom, Google, Microsoft, ETH AI Center, AppliedAI Institute, Kyutai)
- **Year:** 2025 · **arXiv:** 2506.08837 · https://arxiv.org/abs/2506.08837
- **License:** arXiv non-exclusive license — vendored for internal research use; verify before external redistribution.
- **File:** `papers/design-patterns-llm-agent-security.pdf`

## Key claims

- Core stance: as long as LLM defenses and attacks both live in natural language, general-purpose agents are unlikely to ever give meaningful safety guarantees; the productive question is which restricted agents are safe to build today (papers/design-patterns-llm-agent-security.pdf pp.3-4).
- Guiding principle: once an agent ingests untrusted input, it must be constrained so it is **impossible** for that input to trigger any consequential action — no tool calls that break integrity/confidentiality, no outputs that exfiltrate or manipulate downstream behavior (papers/design-patterns-llm-agent-security.pdf p.4).
- Defense landscape: LLM-level prompt engineering/adversarial training is heuristic and unguaranteed; user-level confirmation hurts automation and verifier safety; system-level isolation is the promising path (papers/design-patterns-llm-agent-security.pdf p.3).
- Pattern 1 — **Action-Selector**: the LLM is a "switch" mapping requests onto a fixed, predefined list of templated actions; no feedback from action results re-enters the agent → immune to injection from processed data (papers/design-patterns-llm-agent-security.pdf pp.4-5).
- Pattern 2 — **Plan-Then-Execute**: the full tool-call plan is fixed before any untrusted data is touched ("control-flow integrity"); injections in tool output cannot add actions but CAN alter action inputs (e.g. the email body) — know the residual risk (papers/design-patterns-llm-agent-security.pdf pp.5-6).
- Pattern 3 — **LLM Map-Reduce**: one isolated sub-LLM per data item (map, constrained outputs e.g. regex-validated), then a non-LLM or constrained reduce — a malicious document cannot affect processing of another (papers/design-patterns-llm-agent-security.pdf pp.6-7).
- Pattern 4 — **Dual LLM**: a privileged LLM plans and uses tools; a quarantined, tool-less LLM processes untrusted text and returns **symbolic** results ($VAR) that a non-LLM orchestrator dereferences — the privileged LLM never observes untrusted content (papers/design-patterns-llm-agent-security.pdf p.7).
- Sandboxing and user confirmation are positioned as baseline best practices every agent should include, separate from the six patterns (papers/design-patterns-llm-agent-security.pdf p.4).

## Use when
Designing agent/tool architectures that must tolerate untrusted content — this is the canonical citation for structural (capability-limiting) rather than textual (prompt-wording) injection defenses.
