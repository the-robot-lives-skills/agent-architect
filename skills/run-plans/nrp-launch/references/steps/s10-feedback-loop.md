# s10 — Run the feedback loop & bank quotes

Soft launch produces *readiness*, not reach. No announcement posts during this phase —
treating soft launch as a mini public launch is the anti-pattern.

## The loop (from the soft-launch playbook)

| Beat | Action | Done when |
|------|--------|-----------|
| Watch | Ask 3 users to screen-share or send their first-run output | You've seen 3 strangers onboard |
| Fix | Fix the top onboarding failures the sessions exposed | Median time-to-first-value < 5 min |
| Bank | Collect 3–5 quotable reactions | Quotes banked **with permission to quote** |

Recruit for coverage, not comfort: users from the target audience (the s3 channels),
not just friends. Watch the *first* five minutes especially — that's where activation
dies.

## Log format — `marketing/soft-launch-log.md`

Full rewrite on re-run (step is idempotent); the gate counts these exact line shapes:

```markdown
# Soft-launch log — <product>

## Cohort
- count: <N> (recruited from: <network | community: <name>>)
- feedback channel: <Discord | DM | feedback@…>

## Feedback
- Feedback: <user/date> — <what they hit, what they said>
- Feedback: <user/date> — <…>
- Feedback: <user/date> — <…>

## Quotes
- Quote: "<verbatim reaction>" — <first name/handle>, permission: yes
- Quote: "<…>" — <…>, permission: yes
- Quote: "<…>" — <…>, permission: yes

## Fixes shipped
- <onboarding failure> → <fix> (shipped <date>)
```

The m3 gate (`readiness.sh soft`) requires ≥3 `- Feedback:` entries and ≥3 `- Quote:`
entries. No permission noted = the quote doesn't go in the launch assets, whatever its
quality.

## Where the yield goes

- Fixed onboarding → s11's dry-run re-verifies time-to-first-value.
- Quotes → the PH first comment, press kit '## Quotes', and the release post.
- Feedback themes → retro carry-forward (s15) and, if positioning is wrong about the
  audience, back to s2 — better to find out at T-5 than at T+3.

> For the full playbook, see **marketing** (`references/launch-playbook.md`, "Soft
> Launch"); for quote-handling in assets, `references/press-and-outreach.md`.
