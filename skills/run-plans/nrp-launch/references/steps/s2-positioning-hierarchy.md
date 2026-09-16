# s2 — Positioning statement & message hierarchy

Positioning before promotion: a launch amplifies the message, it cannot create one. If
you cannot state who it's for, what job it does, and why it beats the alternative in two
sentences, fix that here before any copy is drafted.

## Reuse before rewrite

If `marketing/positioning.md` already exists (an `nrp-marketing-plan` run produces
exactly this), read it first. Refresh it against the launch — launch type and audience
state may have moved — rather than drafting from scratch. Preserve any proof points that
survived a prior review.

## The file's required shape

```markdown
# Positioning — <product>

## Audience
<one sentence: who this is for and the job they hire it for>

## Promise
<the outcome, stated in their words>

## Proof points
1. <evidence>
2. <evidence>
3. <evidence>

## Message hierarchy
- headline: <≤10 words, outcome-first>
- subhead: <the how, one sentence>
- benefit blocks: <three, each one line>
- objection row: <the top "why not just use X", answered in one line>
```

The gate greps for `## Message hierarchy` — the sections are load-bearing, not decoration.

## Building the hierarchy

1. **Headline** — outcome-first, no superlatives, no emoji. "One-command deploys. Zero
   YAML." beats "Revolutionize your workflow".
2. **Subhead** — names the mechanism ("how it works") in one plain sentence.
3. **Benefit blocks** — three, in priority order: the one that stops the scroll first.
4. **Objection row** — the single most likely "why not just use X" from the audience,
   answered honestly, including when the honest answer is "for Y, don't use this".

## Audience state check

Match emphasis to awareness (Message-Market Fit Matrix): problem-aware audiences get
"finally, [outcome] without [pain]"; solution-aware get "[category], but [key
difference]"; product-aware get numbers and what's new. Note the audience state in the
doc — s5 picks announcement copy from it.

> For JTBD intake, category POV, and the full copy hierarchy, see **marketing**
> (`references/positioning-and-messaging.md`).
