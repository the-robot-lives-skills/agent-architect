# s2 — Write the positioning doc

Produce `marketing/positioning.md` from the context notes (`{runs_dir}/context-notes.md`)
and the collected inputs. The gate at m1 checks more than existence: a runner must be able
to open the file and **quote** the audience, the promise, and three proof points. Write so
that quoting is trivial — one labeled line per element, no buried prose.

> For positioning and messaging frameworks, see **marketing**
> (`references/positioning-and-messaging.md`).

## Required structure

```markdown
# Positioning — <product>

## Audience
<one sentence: who this is for, in their terms>

## Promise
<one sentence: the outcome the product delivers, stated as a claim we can defend>

## Proof points
1. <evidence-backed reason to believe the promise>
2. <a different kind of evidence than #1 — capability, data, or precedent>
3. <a third, ideally the hardest to copy>

## What we are not
<one or two lines naming the adjacent thing we deliberately reject — sharpens the promise>
```

## Quality bar

- **Audience is a person, not a demographic.** "Indie devs who hate timesheets" beats
  "small-to-medium software businesses." If the audience line could describe a competitor's
  audience too, it isn't positioning yet.
- **Promise is falsifiable.** A reader should be able to ask "does it?" and we could answer
  with proof point 1–3. Vague superlatives ("the best", "seamless") fail this test.
- **Each proof point stands alone.** Quoted out of context, each one still supports the
  promise. Name the evidence source (benchmark, feature, customer, precedent) — a runner
  reading only the file must be able to cite them.
- **Three, not two, not seven.** Two reads as thin; five+ dilutes. Exactly three.

## Anti-patterns

- Restating the feature list — positioning is about the audience's outcome, not the
  product's inventory.
- Audience and promise swapped (promise names the audience, audience line describes the
  outcome).
- Proof points that are claims about competitors ("unlike X…") instead of claims about us.

## Idempotency note

Fully rewrite `marketing/positioning.md` on every execution of this step — never append.
A resumed run re-executing s2 must leave the artifact consistent, not doubled.
