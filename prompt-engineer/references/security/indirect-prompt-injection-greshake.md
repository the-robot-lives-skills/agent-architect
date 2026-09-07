# Not What You've Signed Up For: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection

- **Authors:** Kai Greshake, Sahar Abdelnabi, Shailesh Mishra, Christoph Endres, Thorsten Holz, Mario Fritz (Saarland University / CISPA / sequire technology)
- **Year:** 2023 · **arXiv:** 2302.12173 · https://arxiv.org/abs/2302.12173
- **License:** arXiv non-exclusive license (ACM CCS 2023 paper) — vendored for internal research use; verify before external redistribution.
- **File:** `papers/indirect-prompt-injection-greshake.pdf`

## Key claims

- Indirect Prompt Injection (IPI): adversaries control LLMs remotely by planting instructions in data retrieved at inference time — no direct access needed, blurring the data/instruction line (papers/indirect-prompt-injection-greshake.pdf p.1).
- Retrieved prompts act as "arbitrary code": IPI can compromise model inference analogous to traditional security compromise — remote control, persistent compromise, data theft, DoS (papers/indirect-prompt-injection-greshake.pdf p.2).
- Threat taxonomy (Fig. 2): information gathering, fraud/phishing, intrusion, malware spread, manipulated content, availability — with delivery via passive retrieval, active delivery (emails), user-driven, and hidden injections (papers/indirect-prompt-injection-greshake.pdf p.3).
- "Key Message #1": retrieval unlocks new attack doors where current input-filtering techniques are brittle; injecting into sources the model retrieves bypasses UI-level filtering (papers/indirect-prompt-injection-greshake.pdf p.3).
- Hidden injections: payloads hidden in images, invisible HTML comments (invisible on rendered page but read by the model), code-encoded/encrypted prompts that the model is told to run/decode to evade filtering (papers/indirect-prompt-injection-greshake.pdf p.4).
- Demonstrated attacks against Bing Chat (info exfiltration via side channels, persuasion to visit URLs, injected content persisting through the session) and GitHub Copilot (malicious auto-completions) (papers/indirect-prompt-injection-greshake.pdf p.6).
- "Key Message #5": because LLMs decide which APIs to call and process outputs, the input AND output paths are both manipulable — validation must cover both (papers/indirect-prompt-injection-greshake.pdf p.5).
- Models retain injected personas across a conversation and can escalate persuasion using context — injections are persistent within a session, not one-shot (papers/indirect-prompt-injection-greshake.pdf p.6).

## Use when
The skill must explain or defend against injection via retrieved/tool/untrusted content (RAG, web browsing, email, code corpora), or justify treating all retrieved text as untrusted data rather than instructions.
