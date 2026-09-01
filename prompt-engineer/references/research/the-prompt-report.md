# The Prompt Report: A Systematic Survey of Prompt Engineering Techniques

- **Authors:** Sander Schulhoff et al. (UMD, OpenAI, Stanford, Microsoft, Vanderbilt, Princeton, et al. — 40+ authors)
- **Year:** 2024 (v6 2025) · **arXiv:** 2406.06608 · https://arxiv.org/abs/2406.06608
- **License:** arXiv non-exclusive license — vendored for internal research use; verify before external redistribution.
- **File:** `papers/the-prompt-report.pdf`

## Key claims

- The field's canonical taxonomy: from a PRISMA systematic review of 4,797 records → 1,565 relevant papers, the report distills **58 text-based prompting techniques in 6 major categories**, plus a 33-term vocabulary and 40 techniques for other modalities — the most comprehensive prompt-engineering survey to date (papers/the-prompt-report.pdf pp.1-2, 8).
- Six technique families for text (§2.2): In-Context Learning, Thought Generation, Decomposition, Ensembling, Self-Criticism — with explicit per-technique how-to and references (papers/the-prompt-report.pdf p.2, §2.2).
- Standard prompt components: **directive** (core instruction/intent), **examples** (exemplars/shots), **output formatting** — plus the template/instance distinction (a template becomes a prompt when input is inserted) (papers/the-prompt-report.pdf pp.5, Fig. 1.2-1.3).
- Output-structure caveat: structuring outputs (CSV/XML/Markdown) is often desirable but may reduce performance on some tasks — test, don't assume (papers/the-prompt-report.pdf p.5).
- Role/persona prompting is a frequently discussed style instruction with mixed evidence; terminology across the field is poorly standardized ("role prompt" vs "persona prompt" conflict), so name techniques precisely (papers/the-prompt-report.pdf pp.6-7).
- Dedicated security section: types of prompt hacking (prompt injection, prompt leaking, jailbreaking), risks, and hardening measures; alignment section covers prompt sensitivity, overconfidence/calibration, bias, ambiguity (papers/the-prompt-report.pdf pp.2, 29-32).
- Benchmarking guidance: technique comparisons depend heavily on question format and evaluation methodology; includes a full case study of applying techniques to MMLU and to a real crisis-detection prompt (papers/the-prompt-report.pdf pp.2, 33-42).
- Defines prompt engineering formally as the iterative loop: infer → evaluate → modify template until desiderata met (papers/the-prompt-report.pdf p.7, Fig. 1.4).

## Use when
The reference-of-record for naming/organizing techniques, orienting a new technique against the taxonomy, or citing the survey's security/evaluation sections in skill and playbook documents.
