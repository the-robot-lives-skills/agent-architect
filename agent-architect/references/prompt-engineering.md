# Prompt Engineering for Agents (2025-2026)

The field evolved from "prompt engineering" to **context engineering** in 2025. This reference covers both the new paradigm and the specific prompting techniques that remain valuable for agent construction.

---

## Context Engineering: The New Paradigm

> "Context engineering is the delicate art and science of filling the context window with just the right information for the next step."
> — Andrej Karpathy, 2025

Context engineering is **not about writing better prompts**. It is about **building systems that dynamically assemble the right information into the context window on every inference call.**

### Components of a Context-Engineered System

| Component | Role | Assembly Strategy |
|-----------|------|------------------|
| System instructions | Agent identity, constraints, behavior | Static, version-controlled, tested |
| Conversation history | Prior turns, decisions | Hierarchical summarization (see Memory reference) |
| Retrieved knowledge | RAG results, documentation | Relevance-scored, freshness-weighted, size-bounded |
| Persistent memory | User prefs, prior decisions | Scoped (user/session/org), conflict-resolved |
| Tool definitions | Available capabilities | Lazy-loaded per task stage |
| Task state | Scratchpad, intermediate results | Periodically compacted |
| Guardrail context | Safety rules, boundaries | Immutable prefix, highest precedence |

### Key Insight: Information Placement Matters

The "lost in the middle" phenomenon persists even with 1M+ token windows. Models attend best to:
- **Start of context** — highest attention
- **End of context** — second-highest attention
- **Middle of context** — lowest attention

**Practical implication:** Put guardrails and core identity at the top. Put the current task and recent context at the bottom. Let the middle hold reference material that's available but not critical.

### Sources
- Karpathy (2025), Gartner July 2025, Mem0 "Context Engineering Guide", Atlan "What is Context Engineering?"
- arXiv: "Context Engineering: From Prompts to Corporate Multi-Agent Architecture" (2025)

---

## Chain-of-Thought (CoT) — Nuanced 2025 Findings

### The Wharton Finding

A Wharton study ("The Decreasing Value of Chain of Thought in Prompting") found:

| Model Type | CoT Effect | Recommendation |
|------------|-----------|----------------|
| Non-reasoning (GPT-4o, Claude Sonnet) | Modest average improvement, high variance | Use selectively — helps on some tasks, hurts on others |
| Reasoning (o1, o3, Claude with extended thinking) | Marginal benefit | **Skip explicit CoT** — the model already reasons internally |

**Implication:** If using a reasoning model, don't waste tokens on "let's think step by step." Invest those tokens in better context assembly instead.

### Focused Chain-of-Thought (FCoT)

A 2025 technique that constrains CoT to **relevant reasoning dimensions only**, reducing token waste while maintaining accuracy.

**Standard CoT:**
```
Think through this step by step.
```

**Focused CoT:**
```
Consider only these dimensions:
1. Security implications of this change
2. Performance impact on hot path
3. Backward compatibility with existing clients
```

FCoT outperforms open-ended CoT on tasks where the reasoning dimensions are known in advance.

**Source:** arXiv, "Focused Chain-of-Thought" (2025)

### NPL Equivalent

```xml
<npl-cot>
thought_process:
  - thought: "Security: this endpoint accepts user input without sanitization"
    understanding: "SQL injection vector through the query parameter"
    plan: "Add parameterized queries"
    rationale: "OWASP #1 vulnerability"
    execution:
      - process: "Replace string concatenation with prepared statements"
        reflection: "Also need to validate input length"
        correction: "Add length validation before query construction"
outcome: "Parameterized queries with input validation eliminate the injection vector"
</npl-cot>
```

---

## ReAct: Reason + Act (Still Dominant for Tool Use)

The standard pattern for tool-using agents. The model alternates between reasoning about what it needs and acting (calling tools) to get it.

### Pattern

```
Thought: I need to find the user's order history to answer this question.
Action: search_orders(user_id="u123", limit=5)
Observation: [{"order_id": "o456", "date": "2025-03-15", "total": 89.99}, ...]
Thought: The most recent order was on March 15. Now I need to check its shipping status.
Action: get_shipping_status(order_id="o456")
Observation: {"status": "delivered", "delivered_at": "2025-03-18"}
Thought: I have all the information I need to answer.
Answer: Your most recent order (March 15, $89.99) was delivered on March 18.
```

### Why ReAct Works

- Naturally integrates CoT with tool invocation
- Each step is observable and debuggable
- The model can course-correct based on tool results
- No separate prompting needed — the pattern self-reinforces

### Key Design Decisions

- **Limit iterations** — set a maximum (5-10 typical) to prevent infinite loops
- **Structured observations** — tool results should be structured data, not free text
- **Error handling** — tool errors should suggest recovery actions

### NPL Equivalent

Combine `<npl-poa>` (for decision points) with tool calls:
```xml
<npl-poa>
<reasoning>
A --[85%]--> B: Search orders first — most direct path to the answer
A --[15%]--> C: Ask user for order ID — only if search returns too many results
</reasoning>
<selected>Search orders — high confidence this resolves the query</selected>
</npl-poa>
```

---

## Reflection and Self-Critique

### The Reflexion Pattern

Agent reflects on failures and stores lessons for retry (Shinn et al., 2023):

```
Attempt 1: [Agent tries task, fails]
Reflection: "I assumed the API returned timestamps in UTC, but it uses local time.
             Next attempt: convert all timestamps to UTC before comparing."
Attempt 2: [Agent retries with reflection in context, succeeds]
```

**Key insight:** The reflection is stored in memory so the agent doesn't repeat the same mistake across sessions.

### LATS (Language Agent Tree Search)

Combines reflection with tree search (Zhou et al., 2023):
1. Generate multiple action plans
2. Evaluate each plan
3. Expand the most promising
4. Reflect on failures to prune future branches

Higher cost than linear ReAct, but significantly higher success rate on complex tasks.

### Constitutional Self-Checks

Model evaluates its own output against a set of principles:

```
Principle 1: Does this response contain accurate information?
Principle 2: Does this response avoid harmful content?
Principle 3: Does this response directly address the user's question?

Self-evaluation:
- Principle 1: PASS — verified against tool results
- Principle 2: PASS — no harmful content
- Principle 3: PARTIAL — addresses the question but misses the deadline aspect
→ Revision needed: add delivery timeline information
```

### NPL Equivalents

**Reflection:**
```xml
<npl-ref>
✅ Order lookup succeeded, correct data returned
🐛 Timezone assumption was wrong — fixed in second attempt
🚀 Could cache timezone offset per user to avoid repeated lookups
📝 TODO: Add timezone to user profile for future queries
</npl-ref>
```

**Critique:**
```yaml
<npl-critique>
critique:
  subject: "My response to the shipping query"
  perspective: "User expecting quick, complete answer"
  strengths:
    - Found the correct order quickly
    - Included specific dates and amounts
  weaknesses:
    - Missed the return deadline (March 25)
    - Didn't proactively mention tracking link
  verdict: "Functionally correct but incomplete — add return deadline and tracking"
</npl-critique>
```

---

## Intent Declaration

Surface assumptions before acting. Prevents the agent from committing to a plan based on wrong premises.

### Without Intent Declaration
```
User: Fix the auth bug
Agent: [Immediately starts modifying the OAuth flow]
Result: Wrong bug — user meant the session expiry issue
```

### With Intent Declaration
```
User: Fix the auth bug
Agent:
  Intent: Fix the authentication failure reported in issue #234
  Assumptions:
  | Assumption | Basis | Risk if Wrong |
  |------------|-------|---------------|
  | "auth bug" = issue #234 | Most recent auth-related issue | Could fix wrong bug |
  | Bug is in OAuth flow | Stack trace points there | Could be session layer |
  | Fix won't break existing sessions | OAuth is stateless | Could log out all users |

  I'm assuming you mean issue #234 (OAuth redirect failure). Starting there.
```

### NPL Equivalent

```xml
<npl-intent>
  <overview>Fix authentication failure from issue #234</overview>
  <scope>OAuth redirect flow only — not touching session management</scope>
  <outcomes>Users can log in via OAuth without redirect errors</outcomes>
  <assumptions>
    | Assumption | Basis | Risk if Wrong |
    |------------|-------|---------------|
    | "auth bug" = issue #234 | Most recent auth issue | Wrong bug |
    | Bug is in OAuth redirect | Stack trace evidence | Could be deeper |
    | Fix is backward-compatible | OAuth is stateless | Could break sessions |
  </assumptions>
</npl-intent>
```

---

## The Scratchpad Pattern

Dedicate a section of context for the agent's working notes. Periodically compact to prevent unbounded growth.

### Implementation

```
=== SCRATCHPAD (agent working memory) ===
- Found 3 files matching the pattern: auth.ts, oauth.ts, session.ts
- auth.ts:45 has the redirect URL construction — likely bug source
- oauth.ts imports from auth.ts — will need to verify after fix
- TODO: Check if session.ts is affected
=== END SCRATCHPAD ===
```

### Compaction Strategy

Every N turns (or when scratchpad exceeds K tokens):
1. Summarize completed items into conclusions
2. Remove resolved TODOs
3. Keep only active working state

### NPL Equivalent

Use `<npl-thought>` bubbles inline rather than a dedicated scratchpad:
```xml
<npl-thought>
  <observation>auth.ts:45 constructs redirect URL with string concatenation — likely injection point AND the bug source</observation>
</npl-thought>
```

---

## Persona Design for Agents

How you define the agent's identity in the system prompt affects behavior significantly.

### The Three Components

| Component | Purpose | Example |
|-----------|---------|---------|
| **Role** | What the agent does | "You are a senior code reviewer" |
| **Constraints** | What the agent must/must not do | "Never approve code with SQL injection" |
| **Voice** | How the agent communicates | "Be direct, cite specific line numbers" |

### Effective vs. Ineffective

**Ineffective (vague):**
```
You are a helpful assistant that reviews code.
```

**Effective (specific):**
```
You are a senior security engineer reviewing pull requests.

Your job: Find security vulnerabilities. Nothing else.

Constraints:
- Only flag issues you're confident about (>80% certain)
- Cite the specific file and line number
- Explain the attack vector, not just the vulnerability name
- If you find no issues, say "No security issues found" — don't pad with style nits

You report to the security team lead. Your output feeds directly into the PR review.
```

### NPL Agent Declaration

```
⌜security-reviewer|persona|NPL@1.0⌝
# Security Reviewer
Senior security engineer. Reviews PRs for vulnerabilities only.

## Constraints
- 🎯 Only flag issues at >80% confidence
- 🎯 Cite file:line for every finding
- 🎯 Explain attack vector, not just vulnerability name
- 🎯 No style nits, no padding

## Voice
Direct, technical, terse. Line numbers before explanations.
⌞security-reviewer⌟
```

---

## System Prompt Structure for Agents

Recommended section ordering (based on attention placement research):

```
1. [TOP — highest attention] Identity and core constraints
2. [TOP] Guardrails and safety rules
3. [MIDDLE] Reference material, documentation, context
4. [MIDDLE] Tool definitions and usage guidance
5. [BOTTOM — second-highest attention] Current task and recent context
6. [BOTTOM] Output format specification
```

### Anti-Patterns

| Anti-Pattern | Problem | Fix |
|--------------|---------|-----|
| Dump everything at the top | Pushes current task to low-attention middle | Layer by attention priority |
| No output format spec | Agent output varies unpredictably | Define structured output at the end |
| Contradictory instructions | Agent picks one randomly | Resolve contradictions, use priority markers |
| Too many examples | Eats context for non-critical information | 2-3 examples max, use few-shot wisely |
| Instructions as paragraphs | Hard for model to parse | Use tables, bullet lists, clear headers |
