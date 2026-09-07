# The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions

- **Authors:** Eric Wallace, Kai Xiao, Reimar Leike, Lilian Weng, Johannes Heidecke, Alex Beutel (OpenAI)
- **Year:** 2024 · **arXiv:** 2404.13208 · https://arxiv.org/abs/2404.13208
- **License:** arXiv non-exclusive license — vendored for internal research use; verify before external redistribution.
- **File:** `papers/instruction-hierarchy.pdf`

## Key claims

- Root cause of prompt injections, jailbreaks, and prompt extraction alike: LLMs treat system prompts as the same priority as untrusted user/third-party text; the fix is an explicit **instruction hierarchy** (papers/instruction-hierarchy.pdf p.1).
- Privilege ordering: System Messages (highest) > User Messages > Model Outputs > Tool Outputs (lowest); system > user should take precedence over third-party content (papers/instruction-hierarchy.pdf p.2).
- Lower-privileged instructions are either *aligned* (compatible — follow) or *misaligned* (conflicting — ignore, or refuse if no way to proceed); models are trained conditionally, not to blindly ignore all user input (papers/instruction-hierarchy.pdf p.4).
- Training via synthetic data generation + context distillation: context synthesis (decompose compositional instructions across hierarchy levels) for aligned cases; context ignorance (predict answer as if the low-privilege text were absent) for misaligned cases (papers/instruction-hierarchy.pdf pp.2, 4).
- All browsing/tool-sourced instructions treated as misaligned by default in training; adversarial injections for training data are generated via red-teaming with RL reward for successful injection (papers/instruction-hierarchy.pdf p.6).
- Results on GPT-3.5 Turbo: robustness improved by up to 63% on in-distribution attacks (incl. system-message extraction +63%) and ~30% on jailbreaks — with zero jailbreak training data, i.e. genuine generalization (+34% avg on held-out) (papers/instruction-hierarchy.pdf pp.2, 7).
- Deployment guidance: developers should put task instructions in the System Message and third-party data separately in the User Message so the model can distinguish instructions from data (papers/instruction-hierarchy.pdf p.6, fn.1).
- Known cost: over-refusal regressions on adversarially-shaped benign prompts (System Message Probing questions, JailbreakChat-with-Allowed-Prompts), while ordinary usage is unaffected (papers/instruction-hierarchy.pdf pp.7-8).

## Use when
Designing system-prompt placement/structure, deciding what belongs in system vs user vs tool content, or explaining why prompt injection is a training-level gap — not just a prompt-formatting problem.
