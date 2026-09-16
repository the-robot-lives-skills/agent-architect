# s3 — Choose launch type & channels

Pick the launch type before writing a word of copy — it determines timeline, assets, and
tone for everything downstream.

## Decision tree

```
Is the product demoable end-to-end by a stranger in <5 minutes?
├─ NO → Soft launch first. Fix onboarding. Nothing else matters yet.
└─ YES
   Is the core audience technical (devs, ops, hackers)?
   ├─ YES
   │  Strong technical story (novel approach, OSS, benchmark)?
   │  ├─ YES → Show HN main launch (community-first warmup)
   │  └─ NO  → Community-first launch (Reddit/Discord), PH optional
   └─ NO (prosumer/consumer)
      Visual/demo-friendly (a GIF sells it)?
      ├─ YES → Product Hunt main launch
      └─ NO  → Staged rollout + earned media (newsletters/podcasts)

Capacity-limited or activation-fragile? → wrap ANY of the above in a staged rollout.
Already launched before? → changelog cadence + save big beats for majors.
```

## Sequencing rule

Launches stack; this plan's milestones ARE the stack: soft (m3) → main (m4). Each beat
seeds proof for the next — soft-launch quotes go into the PH first comment and the press
kit; launch-day results go into the retro and the newsletter pitch.

## Recording the decision

Open `marketing/launch-checklist.md` and start it with:

```markdown
- launch type: <soft-only | show-hn | product-hunt | community-first | staged>
- channels: <2 primary + 1 experimental, from the channel table>
- audience state: <unaware | problem-aware | solution-aware | product-aware>
```

The gate greps `^- launch type:` — keep that exact line.

## Channel pick

Two primary + one experimental, from the marketing skill's channel table. Match channel
to audience: X/Bluesky for dev-indie, LinkedIn for B2B, Reddit/Discord only where the
operator has genuine participation history (drive-by promo gets flagged or banned), HN
saved for the launch itself. Note each channel's kill signal (<1% engagement, mod
removal, no buyer comments) — they feed the retro.

## What this step does NOT do

No copy is written here (s5), no dates are laid down yet (s4 does that from
`{inputs.launch_date}`), and no landing page is built — if the launch page doesn't
exist, flag it: **nrp-landing-page** must land before m4.

> For per-launch-type playbooks and the full timeline, see **marketing**
> (`references/launch-playbook.md`).
