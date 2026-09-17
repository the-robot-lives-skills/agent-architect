# s3 — Draft the copy skeleton

Start from the template at `assets/landing-copy-skeleton.md` (in this plan skill) and
write it to `{landing_dir}/copy.md`, filled with what intake actually recorded — not
with template filler.

## Sections (minimum four `## ` headings)

1. **Hero** — headline (one sentence, concrete promise), subhead, primary CTA label.
   The CTA is ONE action (install command, Try link, Join waitlist). Two competing
   CTAs on a landing is the most common draft defect.
2. **Problem** — the pain in the visitor's words, not the product's vocabulary.
3. **Product / How it works** — three to six capability bullets, each a claim plus the
   mechanism that makes it true.
4. **Proof** — screenshot descriptions, eval numbers, repo stars, adopters — whatever
   genuinely exists. Never invent proof.
5. **CTA (final)** — repeat the single action, plus the secondary "read the source"
   link.
6. **Footer** — link-back brand (from intake notes), satire-disclosure slot (see
   s4 guide for when it applies), contact/license line.

## Product-truth rule

Planning stubs carry intent — read them before writing (the vibeucation lesson: a
parked-template copy shipped and the user caught it immediately). Every claim in the
skeleton must trace to the stub, the repo's README, or the intake pitch. If a section
has no truthful content yet, cut the section rather than pad it.

## Posture

`{inputs.posture}` (default `product`) sets how much the page discloses:

- **`product`** — full detail, including integration specifics (tools/endpoints
  covered) and shipping status (roadmap, what's live vs. planned).
- **`teaser`** — technology and thesis only. Cut any tool/endpoint list, any
  shipping/roadmap ledger, and any access-stage language (alpha, beta, seats,
  waitlist, invite, "get access", pricing). Access-stage messaging belongs on the
  signup page, not the landing. Every CTA is a plain link to the signup page — no
  modal, no inline form.

Record the recorded posture at the top of the copy deck header alongside the
campaign class (see below) so s4–s8 inherit it without re-asking.

## Voice constraint

Work within the recorded `voice` constraints ({inputs.voice}). When they name a
campaign or satirical framing, this is a **campaign-class landing** — apply
`references/steps/s4-voice-conventions.md` at s4, and mark the class in the copy deck
header so s4–s8 inherit it.

*Fallback (marketing skill absent):* structure per the hook → what-it-is → proof → CTA
order above; keep sentences under 20 words; note the degradation in the run log.
