# s3 — Select channels

Create `marketing/plan.md` from the positioning doc. The step's gate: **at least two
`## Channel` sections exist**, each in the exact skeleton below (s4 fills Owner/Budget/KPI,
but draft the section headers here).

> For channel-selection frameworks, see **marketing**
> (`references/positioning-and-messaging.md`, `references/launch-playbook.md`).

## Procedure

1. **Shortlist candidates (3–5).** Work from the standard candidate set and keep only
   those where the audience actually pays attention:
   - SEO / content
   - Paid social
   - Partnerships / integrations
   - Community (forums, Discords, open-source)
   - Outbound email
   - Launch presses (Product Hunt, Hacker News, niche newsletters)

2. **Score each candidate against three questions:**
   - *Attention:* where does the audience already gather, unprompted?
   - *Cost of first experiment:* what would the cheapest real test cost in money and
     founder-hours? (Cheap tests rank higher — this plan optimizes for evidence per
     dollar, not reach per dollar.)
   - *Measurability:* can one number move if the channel works? A channel with no
     observable metric cannot carry a KPI and cannot survive s4's gate.

3. **Keep the 2+ that survive** — a channel must pass all three questions. A weak
   "everyone should be on TikTok" thesis dies here, not at the m2 gate.

4. **Draft each surviving channel as a complete section** in `marketing/plan.md`:

```markdown
## Channel: <name>
- Thesis: why this channel, one sentence
- Owner: <name/role>
- Budget: <figure or TBD-with-owner>
- KPI: <one measurable metric>
```

   Fill Owner/Budget/KPI to the extent context notes already answer them; s4 formalizes
   the rest. The `## Channel:` prefix must be exactly that — the gates grep
   `^## Channel`, and "## Marketing channel:" or "### Channel:" will not count.

## Worked example of a surviving section

```markdown
## Channel: SEO / content
- Thesis: indie devs search for "timesheet alternatives" weekly; our comparison posts
  intercept them at the moment of pain.
- Owner: founder (writing) — revisit after first traffic data
- Budget: 0 USD cash / 4 hrs week
- KPI: organic signups per month from search
```

## Anti-patterns

- Drafting one channel "to start" — the gate requires two, and a plan with one channel is
  a bet, not a plan.
- Channels with no owner in sight ("social media" with nobody assigned) — defer or drop.
- Duplicating a channel with different names to hit the count ("SEO" and "Content SEO")
  — the scorecard counts sections, not honesty; don't game your own gate.

## Fallback (marketing skill absent)

Score candidates on reach / fit / cost in a simple three-column table and keep the top
2+ by fit-per-cost. Note in the run log that structured marketing frameworks were
unavailable and the run proceeded degraded.
