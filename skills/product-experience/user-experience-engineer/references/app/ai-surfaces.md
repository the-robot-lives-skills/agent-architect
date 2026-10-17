# AI Surfaces

> Where AI belongs in a product UI, where it doesn't, and how to design streaming, trust, and control around it so it reads as a feature instead of a guessing game.

## Table of Contents

- [1. When Not to Use Chat](#1-when-not-to-use-chat)
- [2. Surface Archetypes](#2-surface-archetypes)
- [3. Streaming Output Design](#3-streaming-output-design)
- [4. Latency & Expectation](#4-latency--expectation)
- [5. Trust Surface](#5-trust-surface)
- [6. Correction & Control](#6-correction--control)
- [7. Error & Refusal States](#7-error--refusal-states)
- [8. Input Design](#8-input-design)
- [9. Cost & Quota Visibility](#9-cost--quota-visibility)
- [10. Safety and Permission](#10-safety-and-permission)
- [11. Accessibility of Streaming](#11-accessibility-of-streaming)
- [12. Anti-Patterns](#12-anti-patterns)
- [13. Implementation](#13-implementation)
- [14. AI Surface Coverage Checklist](#14-ai-surface-coverage-checklist)
- [References](#references)

---

## 1. When Not to Use Chat

### 1.1 The Rule

**A chat box is the interface of last resort, not the default.** Every deterministic
capability a chat box could theoretically fulfill already has a better native
affordance — a button, a form, a filter — and that affordance is discoverable,
bounded, and instant. Chat is for the one job nothing else can do: open-ended
synthesis over content that doesn't fit a schema.

The failure mode this rule exists to prevent: a team ships a feature, realizes the
UI for it is hard to design, and routes it through a chat box instead — "just ask
the assistant to filter by status" where a filter dropdown would have taken an
afternoon and would work every time.

### 1.2 Decision Table

| Task shape | Right surface | Why |
|---|---|---|
| Deterministic action with a known outcome ("archive this," "export as CSV") | **A button** | Zero ambiguity, zero latency, one click, always succeeds the same way |
| Structured input with a fixed set of fields (create a record, edit settings) | **A form** | The fields *are* the spec; a form makes required/optional and valid ranges visible before submit |
| A known query against structured data ("orders over $500 last month") | **Filters / query builder** | The user already knows the shape of the answer; a filter UI shows the query as it's built and is instantly re-runnable |
| Navigating to a known destination | **Search / command palette** | Faster than describing where something is in prose |
| Open-ended synthesis, summarization, or drafting where the input is unstructured (a pile of documents, free text, "help me think through this") | **AI** | No deterministic UI can enumerate every possible ask; language is the only interface flexible enough |
| Ambiguous intent that maps to one of several deterministic actions | **AI that resolves to a deterministic action**, shown before executing it (see [6](#6-correction--control)) | Use AI to *route*, not to silently *act* |

### 1.3 The Cost of Getting This Wrong

Chat has three structural disadvantages a form or button does not, and they compound:

1. **No discoverability.** A button is visible; a chat capability exists only if the
   user thinks to ask, in the right words. Usage of a chat-gated feature is
   overwhelmingly lower than the same feature behind a labeled control, even when
   the chat surface is objectively capable of it.
2. **No affordances.** A form communicates its own constraints — required fields,
   value ranges, valid formats — before submission. A chat box communicates nothing
   until after a round trip, so users learn the constraints by failing.
3. **Unbounded failure modes.** A button either works or shows a scoped error. A
   chat request can be misunderstood, partially fulfilled, confidently wrong, or
   answer a different question than the one intended — and the failure surface
   scales with the size of the underlying capability, not with the size of the ask.

**Do:**
- Build the deterministic UI first. Only wrap it in a conversational layer if users
  demonstrably need to compose several deterministic actions in ways the UI can't
  pre-enumerate.
- If an AI surface can resolve to a known action, surface that action as a normal
  button *in addition to* the AI path — never make chat the only route to a
  capability that has a clean, boxable input.
- Treat "we don't know how to design the UI for this" as a design problem to solve,
  not a reason to hand it to chat.

**Don't:**
- Don't hide a working filter/search/form behind "just ask the assistant." That
  demotes a fast, reliable tool to a slow, probabilistic one.
- Don't build a chat surface as the *first* version of a feature to avoid designing
  the deterministic one "for now" — "for now" is where these live permanently.

---

## 2. Surface Archetypes

Match the archetype to how bounded the task is and how much of the user's screen
real estate the interaction is worth occupying.

| Archetype | Use when | Avoid when | Typical width | Where output lands |
|---|---|---|---|---|
| **Inline suggestion / ghost text** | Continuing something the user is already typing (code, prose, a query) | The suggestion requires context the model doesn't have inline access to, or is longer than ~1-2 lines | Inline, same width as the text field | Appended after the cursor, dimmed, accepted with `Tab` |
| **Selection-triggered action menu** ("Improve this," "Explain this") | The user has already selected a scoped piece of content and wants a transformation of exactly that scope | The action would need context beyond the selection (the whole document, other records) | 220-320px popover | Replaces or appends adjacent to the selection, never elsewhere on the page |
| **Side panel assistant** | Task-scoped help alongside a working surface the user keeps visible (a document, a dashboard, a record) | The assistant's answers routinely need more space than a panel affords, or the task has no anchor surface | 320-420px, docked | Panel's own scroll region; artifacts it produces link back into the anchor surface |
| **Full-page conversational surface** | The product's core value *is* the conversation (search, research, drafting from scratch) | There's a concrete object being edited that the chat is secondary to — that's a side panel | 100% (with a max reading width ~720-840px for the transcript) | Full-page transcript, newest at the bottom |
| **Background agent producing artifacts** | The task is long-running, multi-step, and the useful unit is the output, not the process (a generated report, a completed migration, a drafted PR) | The user needs to steer mid-task — that requires a live conversational surface, not fire-and-forget | N/A (no persistent surface while running) | A notification + an artifact in the user's normal object list (documents, PRs, files) — never only inside a chat log |
| **Command-palette AI entry** | The ask is a one-shot, quick transformation reachable the same way any other command is (`Cmd+K`) | The task needs multiple turns or a persistent transcript to refer back to | Palette width (~480-640px) | Result replaces the palette or opens the appropriate surface above |

**Do:**
- Pick exactly one primary archetype per surface area. A screen with a ghost-text
  editor, a selection menu, *and* a docked panel assistant, all doing overlapping
  things, forces the user to learn three mental models for one capability.
- Let a side-panel assistant's outputs write back into the anchor surface directly
  (insert into the document, apply to the record) rather than requiring copy-paste.
- Give a background agent's artifact a normal home. A migration report belongs in
  the reports list, not only as a message buried in a chat scrollback.

**Don't:**
- Don't default to a full-page conversational surface because it's the least design
  work. It costs the user the most context-switching of any archetype.
- Don't let a command-palette AI entry silently execute a mutating action — palette
  actions are expected to be instant and low-stakes; anything else needs a preview.

---

## 3. Streaming Output Design

### 3.1 Token vs Progressive-Block Streaming

| | Token streaming | Progressive block streaming |
|---|---|---|
| **Granularity** | Character/word as generated | Structural units (a paragraph, a table row, a code block) as each completes |
| **Use when** | Prose, chat replies, anything read start-to-finish | Structured output (tables, lists, multi-file diffs) where a half-rendered row/cell is confusing |
| **Reading experience** | Feels alive, matches how a person types | Feels like sections "populating," which reads correctly for structured data |
| **Risk** | Token-level re-flow of structured markup (a table mid-stream) looks broken | A "waiting for next block" pause with no per-token motion can read as stalled without its own status cue |

Default to token streaming for narrative text; switch to progressive blocks the
moment the output has real structure (tables, code, ordered steps) — stream *within*
each block, but don't let an incomplete table row render as broken HTML.

### 3.2 The Caret / Cursor

Render a blinking or pulsing caret immediately after the last streamed character
while generation is in progress. Remove it the instant the stream ends — a caret
still blinking after generation completes reads as the UI being stuck.

```css
.stream-caret {
  display: inline-block;
  width: 2px;
  height: 1em;
  background: currentColor;
  margin-inline-start: 1px;
  vertical-align: text-bottom;
  animation: caret-blink 1s step-end infinite;
}
@media (prefers-reduced-motion: reduce) {
  .stream-caret { animation: none; opacity: 0.6; }
}
@keyframes caret-blink { 50% { opacity: 0; } }
```

### 3.3 Before the First Token

**Never render a bare spinner as the only feedback before generation starts.** A
spinner communicates "something is happening" but nothing about *what*. Between
request and first token, show one of, in order of preference:

1. A **status line** naming the concrete step: "Reading 3 files…", "Searching your
   workspace…" — see [4.2](#42-staged-status-over-a-fake-progress-bar).
2. A **skeleton of the expected output shape** (a dimmed paragraph block, a table
   skeleton) if the shape is knowable ahead of time — reuse the skeleton primitive
   from [states.md §3.2](./states.md#32-skeleton-vs-spinner-vs-progress-bar).
3. Only as a last resort, for sub-second expected latency, a small inline spinner in
   the submit control itself (not a full-region spinner).

### 3.4 Cancellation Is Always Available

A **Stop** control must be visible and active from the moment a request is sent
until the stream ends — not added after some delay, and never removed while tokens
are still arriving. Placement: replaces or sits beside the submit control in the
composer (see [8.1](#81-the-composer)), never only in an overflow menu.

**Partial output must remain useful after Stop is pressed.** Do not discard what
streamed so far:

- Keep the partial text in the transcript, visually unmarked as incomplete beyond a
  small trailing note ("Stopped").
- If the output was a structured artifact (a file, a diff), keep whatever units
  (files, sections) completed before the stop; do not roll back completed units.
- Offer **Continue** as a follow-up action rather than forcing a full re-ask.

### 3.5 No Layout Thrash

Do not let each incoming token reflow surrounding layout (avatar shifting, timestamp
jumping, the composer above sliding as the transcript grows beneath it). Concretely:

- Reserve the streaming message's container at its eventual position before the
  first token arrives; append content into it rather than inserting a new element
  per chunk.
- Batch DOM writes: append characters in a `requestAnimationFrame`-throttled buffer
  (roughly one paint per 16-33ms) rather than one DOM mutation per token — token
  arrival rate from the model can exceed useful paint rate.
- Never auto-resize a fixed-width container based on content length mid-stream
  (measuring a growing string on every token and adjusting a max-width causes
  visible jitter). Fix the container width; let text wrap.

```tsx
// Buffer incoming tokens and flush on animation frames, not per-token.
function useStreamBuffer(onFlush: (text: string) => void) {
  const bufferRef = React.useRef("");
  const frameRef = React.useRef<number | null>(null);

  const push = React.useCallback((chunk: string) => {
    bufferRef.current += chunk;
    if (frameRef.current != null) return;
    frameRef.current = requestAnimationFrame(() => {
      onFlush(bufferRef.current);
      frameRef.current = null;
    });
  }, [onFlush]);

  return push;
}
```

### 3.6 Scroll Behavior: Follow-Tail With Break-on-Scroll-Up

| Situation | Behavior |
|---|---|
| User is at (or near, within ~80px) the bottom of the transcript | Auto-scroll to follow new content as it streams |
| User scrolls up during a stream | **Immediately stop auto-scrolling.** The user is reading something above; yanking them back down is one of the most complained-about chat behaviors |
| User scrolled up, new content still streaming | Show a small "New messages ↓" pill, fixed near the bottom of the viewport, that jumps back to the tail on click |
| User scrolls back to the bottom manually | Resume auto-follow |

```tsx
function useFollowTail(containerRef: React.RefObject<HTMLElement>) {
  const [following, setFollowing] = React.useState(true);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onScroll = () => {
      const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
      setFollowing(distanceFromBottom < 80);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [containerRef]);

  return following;
}
```

---

## 4. Latency & Expectation

### 4.1 Latency Bands

| Band | Signal |
|---|---|
| **< 1s** | Feels instant. First token or result renders with no separate loading affordance. |
| **1-5s** | Needs a progress signal — the status line from [3.3](#33-before-the-first-token), or token streaming itself once it starts. Silence past ~1s reads as broken. |
| **> 5s** | Needs **staged status**: name the concrete step in progress ("Reading 12 files…", "Cross-referencing 3 sources…", "Drafting response…"), updated as the underlying steps change, not a single static "Thinking…" for the whole duration. |
| **> 30s / genuinely long** | Move to the background-agent archetype ([2](#2-surface-archetypes)); ack immediately and notify on completion rather than holding a foreground surface open. |

### 4.2 Staged Status Over a Fake Progress Bar

A progress bar implies a knowable, monotonically-advancing percentage. Most AI
work — retrieval, reasoning, tool calls — does not have one, and a bar that sits at
70% for ten seconds because the underlying step count was a guess makes an explicit,
falsifiable promise the system then breaks. Restated from
[states.md §3.2](./states.md#32-skeleton-vs-spinner-vs-progress-bar): a fake
progress bar is worse than honest status text, because the bar makes a claim the
text does not.

Use **staged status text** instead: a short list or single rotating line naming
what's currently happening, replaced (not appended, to avoid an ever-growing
scrollback of steps nobody reads) as each stage completes.

```
Reading 12 files…              →  Reading 12 files ✓
                                   Searching prior discussions…
```

### 4.3 Showing Intermediate Reasoning / Steps

Where the system performs visible multi-step work (tool calls, retrieval, planning),
surface the steps as a collapsed, expandable list above or beside the final answer —
not as the primary content. Rules:

- Collapse by default once the final answer is ready; the steps are provenance, not
  the point.
- Never present intermediate, unresolved reasoning as if it were the final answer —
  distinguish typographically (muted color, smaller type, a "Steps" label) so a
  user skimming can't mistake a discarded hypothesis for the conclusion.
- Keep each step's label in domain language ("Checked your calendar for conflicts"),
  not implementation language ("Invoked `get_calendar_events`").

---

## 5. Trust Surface

### 5.1 Citations and Sources

| Element | Behavior |
|---|---|
| **Inline marker** | A small numbered or icon marker (`[1]`, a superscript, a small favicon chip) placed at the point in the text the claim is drawn from — not all sources dumped in a single list at the end disconnected from the claims |
| **Hover preview** | Hovering (desktop) or tapping (touch) a marker shows a compact preview: source title, a short excerpt containing the cited passage, and the source's origin (document name, URL, date) |
| **Click-through** | Clicking opens the actual source — the original document, the actual database record, the actual email — not a re-summarized version of it |
| **Missing citation** | If a claim has no traceable source, do not force a marker onto it. An absent citation is honest; a citation pointing at a source that doesn't actually support the claim is worse than none |

### 5.2 Confidence Display

**Avoid numeric confidence scores in the UI ("87% confident").** They imply a
calibrated, meaningful probability that most systems cannot actually back —
overwhelmingly, users interpret an unfamiliar number as more authoritative than the
underlying signal justifies, and the number invites false precision debates
("why 87 and not 90?") that a qualitative signal avoids.

Prefer qualitative, actionable signals instead:

| Instead of | Show |
|---|---|
| "92% confidence" | Nothing, if the answer is well-supported — let citations carry the trust |
| "45% confidence" | An explicit flag: "This is uncertain — I couldn't find a clear source for this" plus what would resolve it |
| A confidence meter/gauge widget | A plain-language caveat inline with the specific claim it qualifies, not a global score for the whole response |

### 5.3 Provenance

State what the output was generated *from*, in plain language, adjacent to the
output: "Generated from your 2024 invoices," "Based on the last 90 days of tickets
tagged `billing`." This does two jobs at once — it is a trust signal, and it is the
fastest way for a user to notice the system used the wrong scope (see
[10](#10-safety-and-permission)).

### 5.4 AI-Content Disclosure

Any content presented as if it were human-authored, that was in fact generated or
substantially transformed by AI, must be labeled as such at the point it's
presented — a small persistent label ("Generated"), not a one-time toast that has
scrolled away by the time the user reads the content. This applies even inside an
authenticated, internal-only product: a teammate reading a summary needs to know
it's a summary before they cite it as fact.

---

## 6. Correction & Control

### 6.1 The Core Rule

**Every AI mutation must be undoable, and the undo affordance must be visible at the
moment the mutation is applied — not buried in a history page the user has to know
to visit.** An AI edit that silently overwrote a paragraph, with "undo" available
only via a general-purpose version history three clicks away, will be experienced
by most users as data loss, not as a reversible action.

### 6.2 Correction Mechanisms

| Mechanism | Use for | Behavior |
|---|---|---|
| **Regenerate** | The whole output missed the mark but the prompt was fine | Discards the current output, re-runs with the same input (optionally with a nudge: "shorter," "more formal") |
| **Edit the prompt** | The output is off because the ask was under-specified | Reopens the input for editing in place, preserving prior turns — this is the correct fix when the *input*, not the model, was the problem |
| **Edit the output directly** | The output is 90% right and a human tweak is faster than a re-ask | Output becomes a normal editable field/document the moment editing starts; no separate "convert to editable" step |
| **Diff view for AI edits to existing content** | The AI modified something that already existed (a document, code, a record) | Show a before/after diff, not a silent overwrite — reuse the visual language of a code diff even for prose |
| **Accept/reject per hunk** | A multi-part AI edit (several paragraphs, several files, several fields) | Let the user accept some hunks and reject others independently; an all-or-nothing accept forces users to manually undo the parts they didn't want |

### 6.3 Undo Visibility

```
┌──────────────────────────────────────────────────┐
│  ✓ Rewrote 3 paragraphs               [ Undo ]   │  ← appears at the point of
└──────────────────────────────────────────────────┘     the edit, not a toast
                                                            in a far corner
```

- Show the undo affordance inline, adjacent to the changed content, for as long as
  the change is trivially reversible (matches the undo-window pattern in
  [states.md §4.3](./states.md#43-undo-window-instead-of-confirm)).
- For destructive or hard-to-reverse AI mutations (bulk-deleting records, sending a
  message), do not rely on undo alone — require an explicit preview/confirm before
  applying, per [states.md §4.1](./states.md#41-when-it-is-safe).
- After the undo window elapses, the change must still be recoverable through normal
  version history — undo-then-history is a continuum, not two unrelated systems.

---

## 7. Error & Refusal States

| State | Trigger | What it says | What it offers |
|---|---|---|---|
| **Model unavailable** | Provider outage, timeout with no partial output | "The assistant is unavailable right now." | Retry; link to status page if one exists |
| **Rate limited** | Per-user or per-org request cap hit | "You've reached the request limit for now. Resets in **4m**." | Live countdown; upgrade link where a paid tier raises the limit |
| **Refused** | The system declined the request on policy grounds | State plainly that it was declined and, where possible, *why* in one sentence — never a bare "I can't help with that" | Rephrase suggestion if the refusal is about ambiguity rather than policy; otherwise no dead-end dialog, just let the user try a different ask |
| **Low confidence / no good answer** | The system found nothing it can support | "I couldn't find a reliable answer to this in [scope]." | Suggest broadening scope, or hand off to a deterministic search |
| **Empty result** | The query was well-formed but nothing matched | Treat like [states.md §2](./states.md#2-empty-states) — a no-results state, not an error | Suggest a broader query |
| **Hallucination reported by user** | User flags an answer as wrong | Acknowledge immediately in-context ("Thanks — flagged."), do not argue or re-justify the flagged claim in the same turn | A lightweight feedback control (thumbs-down + optional one-line reason) that reaches a real review queue, not a void |

**Do:**
- Write refusal and error copy in the same voice as the rest of the product's error
  copy (see [states.md §5.2](./states.md#52-message-rewrites)) — an assistant that
  suddenly gets cutesy or robotic in its refusals breaks tone consistency.
- Log every refusal and low-confidence event with enough context to review policy
  boundaries later, without logging content the user hasn't consented to retain
  beyond normal product logging.

**Don't:**
- Don't show an infinite "Thinking…" with no timeout. Every AI request needs a hard
  ceiling after which it fails visibly with a retry, matching
  [states.md §3.1](./states.md#31-choose-by-expected-latency)'s `>5s` guidance.
- Don't let a refusal read as a personal judgment of the user ("I won't do that for
  you") — state the boundary, not an accusation.

---

## 8. Input Design

### 8.1 The Composer

```
┌────────────────────────────────────────────────────────┐
│ [📎] [Scope: 3 files ▾]  [Model: Standard ▾]           │  ← context chips + mode
├────────────────────────────────────────────────────────┤
│ Ask about this document…                               │  ← multiline textarea,
│                                                          │     grows up to a cap
├────────────────────────────────────────────────────────┤
│                                        [Stop] / [Send]  │  ← submit / stop, same slot
└────────────────────────────────────────────────────────┘
```

| Element | Convention |
|---|---|
| **Multiline vs submit** | `Enter` submits, `Shift+Enter` inserts a newline — matches near-universal chat convention; the reverse confuses far more users than it serves, and either way state it in a placeholder or tooltip the first time |
| **Attachment** | A visible, removable chip per attached item, not a bare file-count number — the user must be able to see and remove exactly what's attached |
| **Scope / context chips** | Show explicitly what the AI can see for this request ("3 files," "this record," "your last 90 days") as dismissible chips — this is both a UX affordance and the permission-legibility requirement in [10](#10-safety-and-permission) |
| **Model / mode selector** | Lives in the composer's header row, not buried in a settings page — if mode meaningfully changes cost or capability, say so in the option label ("Standard — fast", "Deep — slower, more thorough") |
| **Submit vs Stop** | Occupy the same physical slot; swap the control, don't add a second one beside it, so the user's eye doesn't have to relocate mid-interaction |

### 8.2 Empty State: Suggested Prompts

On a surface's first use (or an empty transcript), show 2-4 concrete, clickable
example prompts scoped to what this specific surface can do — generic examples
("Ask me anything!") teach nothing. Clicking one populates the composer (not
auto-sends) so the user can see and edit before committing.

### 8.3 Prompt History

Persist recent prompts per-surface, reachable via an up-arrow-through-history
convention (matching a shell) or a small history affordance in the composer.
Exclude prompts that included sensitive scope (see [10](#10-safety-and-permission))
from any cross-session or cross-user surfacing of history.

---

## 9. Cost & Quota Visibility

Where usage is metered (per-request cost, token budget, seat-based AI credits),
surface remaining quota near the composer, not only on a billing page the user has
to seek out — a request that silently fails because quota ran out, with no prior
warning, reads as a bug. Full quota/billing UI patterns: see
[./billing-and-usage.md](./billing-and-usage.md). At minimum on an AI surface itself:

- Show remaining quota once it drops below a meaningful threshold (e.g. last 20%),
  not on every request from 100% down — constant visibility of a number that rarely
  matters is noise.
- When a request would exceed quota, block *before* sending, with the same
  over-quota treatment as [states.md §7.3](./states.md#73-rate-limited-and-over-quota),
  not after the model has already partially run.

---

## 10. Safety and Permission

**The AI must never appear to have access it does not have, and must never surface
data the current user could not otherwise see.** This is a correctness requirement,
not a polish item — an AI answer that quietly draws on a document the asking user
lacks permission to view is a permissions bug wearing a conversational UI, and it is
more dangerous than a UI bug because there's no error, no denial, just an answer
that looks normal.

- **Show the scope explicitly**, always, via the context chips in
  [8.1](#81-the-composer) or the provenance line in [5.3](#53-provenance). A user
  should never have to guess what the AI was allowed to read for this answer.
- **Enforce permissions at the retrieval layer**, not by prompting the model not to
  mention restricted content — a model instructed to "not reveal X" can still leak
  it; only excluding X from what's retrievable is a real control.
- **Apply the asking user's permissions**, not the permissions of whoever's content
  is being summarized. A shared workspace assistant answering "what did the finance
  team decide" must not surface finance-only documents to a non-finance user, even
  if the assistant itself has broad read access for other purposes.
- If a request would require access the user doesn't have, respond with the same
  permission-state language as [states.md §6](./states.md#6-permission--authorization-states) —
  name the restriction and who can grant access — rather than silently omitting the
  restricted material with no explanation, which reads as an incomplete or wrong
  answer instead of a permission boundary.

---

## 11. Accessibility of Streaming

| Requirement | Detail |
|---|---|
| **Politeness level** | `aria-live="polite"` on the streaming region. **Never `assertive`** — assertive interrupts whatever the screen reader is currently announcing, and a multi-second stream would otherwise repeatedly cut itself off and every other page announcement, mid-word, for the entire duration |
| **Announcement granularity** | Do not announce every token (unreadable noise); announce at natural boundaries — debounce updates to the live region by ~700ms-1s, or announce per completed sentence/paragraph rather than per chunk |
| **Completion announcement** | Announce completion explicitly and once: "Response complete." — a screen-reader user has no equivalent of "the cursor stopped blinking" to infer the stream ended |
| **Keyboard access to Stop** | The Stop control from [3.4](#34-cancellation-is-always-available) must be reachable by keyboard at all times during streaming, with a stable tab position — don't let it appear/disappear from the tab order as content streams around it |
| **No focus trapping in the composer** | A user must be able to `Tab` out of the composer at any time, including mid-stream; do not steal focus back to the composer when a response arrives — see [states.md §10](./states.md#10-accessibility-of-state-changes) for the general no-focus-steal rule |

```tsx
<div aria-live="polite" aria-atomic="false" className="ai-stream-region">
  {streamedText}
  {isStreaming && <span className="stream-caret" aria-hidden="true" />}
</div>
{/* Fire once, on completion, into a separate terse live region — avoids re-reading the whole message. */}
<div aria-live="polite" className="sr-only">
  {justCompleted ? "Response complete." : ""}
</div>
```

---

## 12. Anti-Patterns

| Anti-pattern | Why it fails | Do instead |
|---|---|---|
| Chat bolted onto every screen | Trains users to distrust the deterministic UI that's actually faster; most of these chat entries go unused, sitting there as maintenance cost | Add AI only where [1.2](#12-decision-table) says open-ended synthesis is genuinely the task |
| A sparkle icon with no explanation of what it does | An icon alone communicates "AI is here," not what it does or what it costs to try | Label the control in words ("Summarize," "Draft a reply"); reserve iconography as a secondary cue |
| AI output presented as fact with no source | Removes the reader's ability to verify; compounds when the output is wrong | Always carry provenance and citations per [5](#5-trust-surface) |
| Irreversible AI actions | One bad generation becomes permanent damage instead of a one-click fix | Undo-by-default per [6](#6-correction--control); confirm-before for the genuinely irreversible |
| Infinite "thinking…" with no ceiling | Indistinguishable from hung; destroys trust in every other loading state in the product | Timeout, staged status, and a visible failure per [4](#4-latency--expectation) and [7](#7-error--refusal-states) |
| Chat as the only path to a feature | Makes a capability functionally undiscoverable and untestable by anyone who doesn't already know to ask for it | Expose the same capability as a labeled control per [1](#1-when-not-to-use-chat) |

---

## 13. Implementation

### 13.1 Minimal Streaming Message Component

```tsx
type StreamState =
  | { kind: "pending" }                              // request sent, no token yet
  | { kind: "staged"; stage: string }                // >1s, named step in progress
  | { kind: "streaming"; text: string }
  | { kind: "done"; text: string }
  | { kind: "stopped"; text: string }
  | { kind: "error"; message: string; errorId: string };

export function AiMessage({ state, onStop, onRetry }: {
  state: StreamState;
  onStop: () => void;
  onRetry: () => void;
}) {
  switch (state.kind) {
    case "pending":
      return <StagedStatus stage="Thinking…" />;
    case "staged":
      return <StagedStatus stage={state.stage} onStop={onStop} />;
    case "streaming":
      return (
        <div aria-live="polite" aria-atomic="false" className="ai-stream-region">
          {state.text}
          <span className="stream-caret" aria-hidden="true" />
          <StopButton onClick={onStop} />
        </div>
      );
    case "stopped":
      return (
        <div className="ai-stream-region">
          {state.text}
          <p className="ai-stream-meta">Stopped. <button onClick={onRetry}>Continue</button></p>
        </div>
      );
    case "done":
      return <div className="ai-stream-region">{state.text}</div>;
    case "error":
      return (
        <ErrorState
          title="The assistant couldn't finish that response."
          errorId={state.errorId}
          onRetry={onRetry}
        />
      );
  }
}
```

### 13.2 Confidence Caveat, Not a Score

```tsx
function ClaimWithCaveat({ text, uncertain }: { text: string; uncertain?: boolean }) {
  return (
    <span>
      {text}
      {uncertain && (
        <span className="ai-caveat" title="Couldn't find a clear source for this">
          {" "}(uncertain)
        </span>
      )}
    </span>
  );
}
```

```css
.ai-caveat {
  color: var(--color-text-muted);
  font-size: 0.85em;
}
.ai-stream-region { white-space: pre-wrap; }
.ai-stream-meta { color: var(--color-text-muted); font-size: 13px; margin-top: var(--space-2, 8px); }
```

> Token names (`--space-*`, `--color-*`) follow [../design-tokens.md](../design-tokens.md).

---

## 14. AI Surface Coverage Checklist

- [ ] Every AI entry point was checked against [1.2](#12-decision-table) — no deterministic task hides behind a chat prompt
- [ ] The surface archetype was chosen for the task shape, not for ease of implementation
- [ ] Streaming never renders a bare spinner before the first token; staged status or a skeleton is shown instead
- [ ] A Stop control is visible and keyboard-reachable for the entire duration of generation
- [ ] Partial output remains readable and usable after Stop; nothing is discarded
- [ ] Token/DOM updates are buffered to avoid layout thrash; container widths are fixed, not content-driven
- [ ] Scroll follows the tail only while the user is at the bottom; scrolling up breaks follow and shows a "new content" pill
- [ ] Latency bands from [4.1](#41-latency-bands) are honored; nothing sits silent past 1s
- [ ] No fake progress bar; staged status text used instead where duration is unknown
- [ ] Claims carry inline citations with hover preview and click-through where sources exist
- [ ] No numeric confidence score is shown; uncertainty is a plain-language caveat on the specific claim
- [ ] Generated/AI-modified content carries a persistent, in-place disclosure label
- [ ] Every AI mutation is undoable, with the undo control visible at the moment of application
- [ ] AI edits to existing content show a diff with per-hunk accept/reject, not a silent overwrite
- [ ] Every error/refusal/rate-limit/empty state from [7](#7-error--refusal-states) has designed copy and an offered next step
- [ ] The composer shows scope/context chips naming exactly what the AI can see
- [ ] The AI never surfaces data the requesting user lacks permission to see, enforced at retrieval, not by prompt instruction
- [ ] Quota/cost is visible before a request would fail on it, not only after
- [ ] Streaming regions use `aria-live="polite"`, never `assertive`; completion is announced once
- [ ] Nothing traps keyboard focus in the composer during or after a response

---

## References

- [../patterns/interaction.md](../patterns/interaction.md) — base timing, motion, and feedback conventions this file specializes for AI
- [../patterns/accessibility.md](../patterns/accessibility.md) — live regions, focus management underlying [11](#11-accessibility-of-streaming)
- [../patterns/components.md](../patterns/components.md) — composer, chip, and button primitives
- [../design-tokens.md](../design-tokens.md) — spacing and color tokens used above
- [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) — scoring AI surface design in a review
- [./states.md](./states.md) — loading bands, error copy, undo windows this file builds on
- [./overlays.md](./overlays.md) — surface choice (panel/drawer/modal) for AI-triggered content
- [./forms.md](./forms.md) — the composer as a form control; destructive-action confirmation
- [./data-display.md](./data-display.md) — rendering AI-produced tables and structured blocks
- [./search-and-findability.md](./search-and-findability.md) — command-palette AI entry, query vs synthesis boundary
- [./notifications.md](./notifications.md) — notifying on background-agent completion
- [./collaboration.md](./collaboration.md) — AI acting inside a multiplayer surface (mentions, shared context)
- [./keyboard-and-power-users.md](./keyboard-and-power-users.md) — palette conventions, keyboard-only streaming control
- [./elegance-playbook.md](./elegance-playbook.md) — restraint in AI affordance frequency and iconography

---

*Version: 0.1.0*
