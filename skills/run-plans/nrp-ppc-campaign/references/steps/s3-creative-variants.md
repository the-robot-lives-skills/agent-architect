# s3 — Creative variants (≥3, angle-differentiated)

Produce `marketing/ppc/creative-brief.md`. Three variants minimum, and the
differentiation must be **angle, not cosmetics** — three rewordings of the same claim
is one variant in a trench coat and teaches you nothing.

## Document shape

```markdown
# Creative brief — <campaign slug>

- Variant: <A — e.g. pain-first> — headline, body copy, CTA, landing anchor,
  utm_content=<a-pain>
- Variant: <B — e.g. outcome-first> — …, utm_content=<b-outcome>
- Variant: <C — e.g. objection-handling / proof-first> — …, utm_content=<c-proof>
(≥ 3 '- Variant:' lines; each carries a distinct utm_content= value)

## Variant rationale
| Variant | Angle | Hypothesis it tests | Kill signal |
|---|---|---|---|
```

## Angle menu (pick three that actually differ)

| Angle | Hook shape | Tests |
|---|---|---|
| Pain-first | Name the problem in the user's words | Problem awareness |
| Outcome-first | Lead with the end state | Aspiration |
| Proof-first | Lead with a number, demo, or testimonial | Skepticism |
| Objection-handling | Lead with the "yes, but…" | The top objection from m1 |
| Competitor-contrast | "Still doing X the old way?" | Switching intent |

## Rules

- **utm_content is the measurement spine.** Each variant gets one distinct
  `utm_content` value, used verbatim in its destination URL. Without it, the spend log
  can never attribute conversions to variants.
- **Every variant points at the same proven landing** (`{inputs.landing_url}`) — paid
  variants test messages, never unproven destinations.
- Respect platform format limits in the copy itself (google-ads RSA headline/description
  lengths; meta primary text + headline) so the brief translates to the platform without
  a rewrite.
- If the **marketing** skill is installed, follow its `references/landing-experimentation.md`
  variant-design section; if absent, the inline table above is the fallback doctrine.

## Gate

`{plan_root}/bundled/ppc-gate.sh crea marketing/ppc/creative-brief.md` — needs ≥3
`- Variant:` lines, every one carrying `utm_content=`.
