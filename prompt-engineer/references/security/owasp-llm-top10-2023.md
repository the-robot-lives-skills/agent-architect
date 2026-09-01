# OWASP Top 10 for LLM Applications (2023, v0.5)

- **Authors:** OWASP Top 10 for LLM Applications Working Group (project lead Steve Wilson; 370+ contributors)
- **Year:** 2023 · **Source:** https://owasp.org/www-project-top-10-for-large-language-model-applications/assets/PDF/OWASP-Top-10-for-LLMs-2023-v05.pdf (official project PDF)
- **License:** OWASP Foundation publication — freely referenceable; check current license terms on owasp.org before external redistribution.
- **Currency note:** This is the 2023 edition PDF. The 2025/2026 editions are web-only at https://genai.owasp.org/llm-top-10/ — consult the live list for current risk names (e.g. 2025 added Prompt Injection as LLM01:2025, Vector/Embedding Weaknesses, System Prompt Leakage) before making normative claims.
- **File:** `papers/owasp-llm-top10-2023.pdf`

## Key claims

- The canonical ten risk categories: LLM01 Prompt Injections, LLM02 Insecure Output Handling, LLM03 Training Data Poisoning, LLM04 Denial of Service, LLM05 Supply Chain, LLM06 Permission Issues, LLM07 Data Leakage, LLM08 Excessive Agency, LLM09 Overreliance, LLM10 Insecure Plugins (papers/owasp-llm-top10-2023.pdf p.3).
- Prompt injection (LLM01): direct (attacker controls input) vs indirect (poisoned data source); prevention pillars are privilege control (least privilege, no state change without explicit approval), input validation, segregation of external content from user prompts, and treating the LLM as an untrusted user in trust boundaries (papers/owasp-llm-top10-2023.pdf p.4).
- Insecure output handling (LLM02): LLM output passed unvalidated into backends = XSS, CSRF, SSRF, privilege escalation, RCE; treat the model as "any other user" — encode/validate model output both toward backends and back to users (papers/owasp-llm-top10-2023.pdf p.5).
- Training data poisoning (LLM03): verify supply chain of training data (SBOM-like attestations), sandbox data gathering, vet/filter sources, red-team exercises (papers/owasp-llm-top10-2023.pdf p.6).
- Denial of service (LLM04): resource-consuming queries (unusual orthography, high-volume generation queues); prevention = cap resource use per request and per step, limit queued/total actions (papers/owasp-llm-top10-2023.pdf p.7).
- Supply chain (LLM05): vulnerable transfer-learning base models, poisoned crowd-sourced data, tampered suppliers, third-party packages; prevention = vetting, code signing, adversarial robustness tests, auditing (papers/owasp-llm-top10-2023.pdf p.8).
- Overreliance (LLM09) frames hallucination-driven misinformation as a risk-category of its own — legal/reputational exposure without proper oversight (papers/owasp-llm-top10-2023.pdf p.3).

## Use when
Needing an authoritative taxonomy/rubric for LLM-application security reviews, or mapping a prompt/agent design to industry-recognized risk categories in a threat-model writeup.
