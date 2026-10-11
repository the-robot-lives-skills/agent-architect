# s4 — Write full copy under campaign-voice conventions

Expand the skeleton into final copy in `{landing_dir}/copy.md`. Two regimes:

## Posture

`{inputs.posture}` governs disclosure depth independently of voice/campaign class —
apply it within whichever regime below is active:

- **`product`** (default) — write the full detail this regime already calls for.
- **`teaser`** — every CTA is a plain link to the signup page (no modal, no inline
  form). The words alpha, beta, seats, waitlist, invite, "get access", and pricing
  must not appear anywhere in visible copy. No tool/endpoint list, no
  shipping/roadmap ledger. If a claim needs an access-stage caveat to stay honest,
  cut the claim rather than smuggle the caveat in — that caveat lives on the signup
  page. This is checked at the final checklist, not as a separate milestone gate.

## Product-class landings (default)

- Claims stay falsifiable: "searches 40k-message transcripts in <100ms" beats
  "blazingly fast".
- Install/try instructions must match what the repo actually ships (test the command
  or read the README before writing it into copy).
- Footer: link-back brand from intake notes, one contact/license line. Done.

## Campaign-class landings (when voice constraints invoke satire/campaign framing)

These conventions are load-bearing — they came out of shipped campaign sites and are
user-mandated:

1. **The campaign plays straight.** The words "parody"/"satire" appear NOWHERE in page
   copy. The site stays fully in character.
2. **ONE disclosure line, in the footer** — e.g. "This is a satirical website. It is
   not a real political campaign." — linking a real, plain-language `/about` page that
   states: not authorized, no donations accepted, no data collected, and (where
   relevant) presumption-of-innocence-affirmed phrasing. Only `/about` breaks voice.
3. **Metadata still discloses.** The `<title>`, meta description, and og:description
   name the satirical nature even though page copy does not. (Applied again at s8.)
4. **Guilt-neutral phrasing.** No conviction puns, no guilt-presuming claims; "presumed
   innocent" framing where a legal case could be inferred.
5. **Likeness rule: never synthesize a real person's name, face, or case** in art or
   copy. The anonymous/faceless variant is the deliverable, not a consolation — if the
   pitch requires a real person's likeness, escalate to the user instead of generating.
6. **Link-backs** use the brand recorded at intake (campaign sites have defaulted to
   camel-case "TheRobotsRise" → therobotsrise.com — never therobotlives.com — unless
   intake says otherwise).

## Definition of done for this step

- Every skeleton section carries final copy — zero TODO/TBD/lorem.
- Campaign-class: the footer disclosure line + `/about` page copy exist in the deck.
- The hero headline reads as a credible `<title>` (it becomes one at s8).

*Fallback (marketing skill absent):* draft in the site's own voice, one idea per
paragraph, and read the deck aloud once — any sentence you'd cut reading it aloud gets
cut; note the degradation in the run log.
