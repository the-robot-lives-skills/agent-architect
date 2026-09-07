# Worked Example — Landing Page Critique, End to End

A full pass through the pipeline: brief → artifact description → critique (theory refs) → sign-off scorecard → prioritized fixes → revised direction. This is the model for how [design-signoff-checklist.md](design-signoff-checklist.md) is meant to be run.

---

## 1. The brief (fictional)

> **Product:** Ledgerline — CLI-first expense tracking for freelance developers. Imports bank feeds, categorizes, exports to tax software.
> **Audience:** freelance developers, 25–45, design-literate, allergic to "accounting software" aesthetics.
> **Style family (from demographic-style-mapping.md):** dev-tools primary, 20% playful secondary.
> **Constraints:** dark-first; brand accent #6EE7B7 (mint); mono allowed in labels; WCAG 2.2 AA required.
> **Artifact:** single landing page, desktop + mobile, above-the-fold + three content sections + footer.
> **Intended focal point (declared):** the terminal screenshot in the hero, with the CTA as clear second.

## 2. The artifact, described verbally

- **Nav:** logo left ("ledgerline" lowercase, mint square glyph); links: Features, Pricing, Docs, Changelog; "Sign in" text link + solid mint "Get started" button right. Nav background #0D1117, links in #8B949E.
- **Hero (full viewport):** left column — eyebrow label "FOR FREELANCE DEVS" in mono 12px #8B949E; headline "Your expenses, categorized while you sleep." in 64px display sans, near-white #E6EDF3; subhead 18px gray; two buttons: solid mint "Start free trial" (text #0D1117) and ghost "Watch demo". Right column: a 45°-tilted terminal window screenshot with glow shadow, overlapping a faint purple gradient mesh.
- **Social proof strip:** "TRUSTED BY 12,000+ FREELANCERS" 14px; five grayscale logos.
- **Features section:** three equal cards, each with 40px outlined icon, 24px card title, 14px body. Card bg #161B22, radius 12px. Body text #7D8590 at 13px.
- **Pricing teaser:** a single centered plan card, price "$9/mo" 48px, feature list with checkmarks, CTA button.
- **Footer:** four link columns at 11px #484F58 on #0D1117, plus a mint "Built for tax season" badge with 4px radius.

**Not shown / assumed** (recorded because sign-off honesty requires it): hover/focus states not rendered; mobile comp exists only at 768px (no 360px comp); copy is placeholder-length; terminal screenshot is a static 1× PNG. These assumptions become findings where they break checks (F13, F14, W4, W5) rather than silent waivers.

## 2.5 How the pass unfolded (procedure trace)

| Step | Action | Checklist ref | What it caught |
|---|---|---|---|
| 1 | Declared medium/audience/focal point from brief | — | Gave F1 its verdict basis |
| 2 | Squint/blur test on hero | U1, U2 | F1 (two focal survivors) |
| 3 | Sampled 10 edges against 8pt grid | U3, U8 | Passes (2 advisory drifts) |
| 4 | Listed font sizes/families | U4, U5 | F5 (orphan 13/14px steps) |
| 5 | Measured contrast at 6 element pairs | U6, U7 | F6, F7 (2 Blocking) |
| 6 | Counted radii/icons/effects per region | U9–U11 | F10 (3 effects in hero) |
| 7 | Brand + restraint + states sweep | U12–U16, W8 | F9, F13, W8-border |
| 8 | Walked W1–W12 incl. 3 breakpoints | W-section | F1, W4, W5, F2, F4 |
| 9 | Walked T1–T8 (dark-first product) | T-section | T3 advisory (F9) |
| 10 | Triaged, scored, verdict | Scorecard | No-ship (5 Blocking) |

## 3. Critique — findings by theory area

Procedure recap (each step maps to a checklist section): declare (done in §1–2) → walk universal checks U1–U14 with the measurement recipes → walk the medium section W1–W12 → walk theme T1–T8 (dark-first product) → triage each finding → scorecard.

### Gestalt / hierarchy

- **F1 (Gestalt–proximity + focal):** Two focal candidates in the hero. The mint CTA (#6EE7B7 on #0D1117 ≈ 10:1 contrast, filled) out-weights the terminal *unless* the glow counts; the tilted glowing terminal also screams. The declared intent ("terminal first, CTA second") fails: measured, the CTA wins on contrast, the terminal on size and isolation — **eye has two entry points.** Mechanism: equal-weight heroes. Impact: no reading order; CTA competes with demo. Fix: dim the terminal glow, reduce tilt to 8–10°, keep CTA as the only saturated element above the fold.
- **F2 (Gestalt–similarity):** The three feature cards are identical in every attribute — fine — but the pricing teaser card *also* uses bg #161B22/radius 12, so the page reads as "four cards" rather than "features + a decision point." Mechanism: similarity grouping erases role change. Fix: give pricing a distinct treatment (bordered, larger, or inverted).
- **F11 (Gestalt–continuity):** The 45° terminal tilt fights the page's only other diagonal (the gradient mesh runs the opposite way). Two opposing diagonals in one viewport create visual static; the eye ping-pongs. Mechanism: conflicting directional cues. Impact: the hero feels agitated rather than technical. Fix: one diagonal direction, or untilt and let the mesh alone carry motion.
- **F12 (Gestalt–closure):** The pricing teaser's feature list is cut at 4 items with no "and more" cue — the card reads as complete, so users believe $9 covers everything shown and nothing else. Mechanism: closure makes the truncated list feel whole. Impact: refund-adjacent expectation mismatch. Fix: explicit "+ everything in the docs" line or an expandable list.

### Composition

- **F3:** Hero is a 50/50 split, so the terminal has ~0 negative space to breathe and the gradient mesh sits behind the *headline*, adding noise to the reading area. Mechanism: competing texture under text. Fix: 55/45 split, mesh confined behind the terminal only.
- **F4:** Social-proof strip has no grouping separation from hero — same background, gap of 32px vs features section gap of 96px; strip reads as part of the hero. (Check W7 fails: strip-to-hero internal gap not < ½ gap to next group in the way intended.)

### Nav, badge, and small-element detail

- **F15 (U9/U10):** The footer badge uses radius 4 while every other element uses radius 12 or 0 — a third radius value with no role justification. Mechanism: a component imported from a different context kept its own radius. Impact: subliminal "off-system" read; fails the ≤4-radius budget only because it's unjustified. Fix: 12px like sibling badges, or document a small-element radius tier (then it's radius #3 of 4, still legal).
- **F16 (U5):** Nav links at 13px sit between the mono eyebrow (12) and body (16) — an orphan size doing primary-navigation work. Fix: nav to 14px is the wrong move (another orphan); move to 16px or make nav mono 12px to match the eyebrow system, which suits the dev-tools family.
- **F17 (A11-analog, W12):** "Sign in" as a text link vs "Get started" as a button is correct hierarchy — but both at 13px #8B949E means the *distinction* is color-only (mint vs gray). Passes 3:1, but color-only distinctions are fragile for low-vision users; the button's fill carries the difference, so this passes — recorded because it nearly didn't.

### Type scale

- **F5 (U4/U5):** Families: display sans, mono, plus the logo glyphs — 2 families, pass. But sizes observed: 12, 13, 14, 18, 24, 48, 64. The 13/14/12 cluster is arbitrary (not a 1.25× ladder). **Three near-identical grays at three near-identical sizes = three competing meta tiers.** Fix: collapse to 12/16/20 on the 1.25 scale (mono eyebrow 12, body 16, captions 20 where needed).
- **F6:** Footer at 11px fails A4's floor (12pt minimum secondary) and is #484F58 on #0D1117 = **2.6:1** — fails U6.

### Color / contrast audit (measured)| Element | Ratio | AA (4.5 / 3.0) |
|---|---|---|
| Headline #E6EDF3 on #0D1117 | **14.9:1** | Pass |
| Subhead #8B949E on #0D1117 | **5.9:1** | Pass |
| Feature body #7D8590 on #161B22 | **4.1:1** | **Fail** (needs 4.5) |
| Footer links #484F58 on #0D1117 | **2.6:1** | **Fail** |
| CTA text #0D1117 on #6EE7B7 | **10.2:1** | Pass |
| Nav links #8B949E on #0D1117 | **5.9:1** | Pass (but 13px — small for nav) |

- **F7:** Feature body copy at 4.1:1 — the classic "gray-on-dark for elegance" failure. Mechanism: desaturated body on dark ground. Impact: unreadable on low-quality panels; fails AA. Fix: lift to #9DA7B3 (~5.3:1).
- **F8:** Accent discipline is actually good — mint appears only on CTAs and the logo glyph, everything else neutral. (Strength, see §4.)

### Dark-mode/theme checks

- **F9 (T3):** The purple gradient mesh is light-mode saturation dropped onto dark; combined with the mint, the hero runs three accent hues (mint, purple mesh, white). Fix: desaturate mesh ~30%, or drop to one mesh hue pulled toward the mint family.
- **F10 (T2):** Card elevation is via #161B22 fill — correct approach — but the glow shadow on the terminal is the only shadow on the page and it's decorative; harmless, but tiering with the restraint check (U11: glow + gradient mesh + tilt = 3 display effects in one region) → **Nit/Advisory: trim to two.**

### States and structure detail

- **F13 (U13/W12):** No states drawn for the ghost "Watch demo" button (no hover/focus spec) and no focus-visible ring defined anywhere. Mechanism: keyboard/modality states left to default browser styles on a dark ground where defaults are invisible. Impact: keyboard users lose their position; W8's "focus states exist" fails. Fix: define a 2px mint focus ring at 3:1 against adjacent colors, spec hover as a 6% white overlay.
- **F14 (U13):** Feature-card body copy will truncate with real copy (the mockup's lorem-equivalent runs 2 lines; the actual copy runs 4 at 16px). Mechanism: signed off at fake copy length. Impact: cards grow unevenly and break the row's shared baseline. Fix: set card min-height for 4-line bodies, or clamp copy to 3 lines with a "learn more" link carrying the overflow.

### Medium checks (web landing)

- **W1:** Fails as-written (F1). **W2:** passes — headline states what/for whom. **W3:** passes post-F1-fix would hold; as-is the nav outranks nothing incorrectly (nav is lighter than hero — correct). **W4 (mobile):** 64px headline wraps to 4 lines at 360px and pushes the terminal below the fold; CTA off-screen → **fail**; needs 40px mobile headline. **W5/W6:** terminal screenshot at 1× DPR only → fail at retina; no text over imagery so W6 is N-A. **W7:** social-proof strip separation fails (F4). **W8:** ghost "Watch demo" button border at 1px #30363D ≈ 1.4:1 — below the 3:1 UI minimum (U7) → fail. **W9:** footer 11px at 2.6:1 fails via F6/F7. **W10:** passes — no text baked in images (terminal screenshot's *content* text is decorative and reproduced in body copy). **W11:** favicon default → advisory fail. **W12:** passes structurally (real headings exist) per the description; hover/focus gaps counted under F13.

### Mobile audit detail (W4 evidence)

| Breakpoint | Observation | Verdict |
|---|---|---|
| 1440px | Hero split reads correctly; terminal crops at right edge harmlessly | Pass |
| 768px | Split becomes cramped 50/50; headline wraps to 3 lines; acceptable but tight | Advisory — stack at ≤768px instead |
| 360px | 4-line 64px headline; CTA at ~1100px page-y (off-screen); terminal art cropped mid-window | **Fail** — W4 |

## 4. Strengths (record honestly)

- Single accent discipline (mint = action only) — rare and correct; it's what makes F9 a *mesh* problem and not a whole-page problem.
- Terminal-as-hero matches the dev-tools family mechanism (aesthetic mirrors tooling); the concept survives even though its execution (glow/tilt) needed trimming.
- Two families only (U4 pass); mono used as *brand voice* per the family spec, not sprinkled.
- Dark elevation done by lightness steps (T2 pass): #0D1117 → #161B22 ladder is right — no shadow-crutch to unwind later.
- Nav hierarchy (F17's note): button-vs-link distinction carried by fill, not just hue.

## 5. Scorecard verdict

Running [../assets/signoff-scorecard.md](../assets/signoff-scorecard.md):

| Section | Result |
|---|---|
| Universal | U6 **fail** (F7), U7 **fail** (ghost button border), U5 fail-advisory (F5), U11 advisory (F10), U13 advisory (F13, F14); rest pass |
| Web landing | W1 **fail** (F1), W4 **fail** (mobile table above), W5 **fail** (DPR), W7 fail-advisory (F4), W8 **fail** (border, counts as U7), W11 advisory; rest pass |
| Theme/dark | T3 advisory (F9); rest pass |

**Blocking: 5** (U6, U7, W1, W4, W5) ⇒ **VERDICT: No-ship.**

What gets communicated (the verdict block, verbatim structure from the checklist):

```
VERDICT: No-ship
Blocking: 5
  - U6 feature body 4.1:1 (needs 4.5) → lift to #9DA7B3
  - U7 ghost-button border 1.4:1 (needs 3.0) → 1px #6E7681
  - W1 two competing focal points → dim glow, 8° tilt, mesh confined
  - W4 CTA off-screen at 360px → 40px headline, stack CTA-first
  - W5 terminal @1× only → re-export @2×
Advisory: 6 — U5, U11, U13, W7, W11, T3
Nit: 2 — F10 (folded into U11), footer badge radius
Scorecard: attached, all rows evidenced
```

## 6. Prioritized fix list

| Pri | Fix | Resolves | Effort |
|---|---|---|---|
| 1 | Lift feature body to #9DA7B3; footer links to #8B949E @ 12px | F7, F6 (U6) | 10 min |
| 2 | Ghost button border → 1px #6E7681 (≥3:1) | F-W8 (U7) | 5 min |
| 3 | Hero: dim terminal glow 50%, tilt → 8°, mesh behind terminal only; mint stays the only saturated element | F1, F3, F9 (W1, T3) | 30 min |
| 4 | Mobile pass: 40px headline, terminal below CTA, verify 360px | F-W4 (W4) | 1 hr |
| 5 | Re-export terminal @2× DPR | F-W5 (W5) | 15 min |
| 6 | Type scale: collapse 12/13/14 → 12/16/20 | F5 (U5) | 30 min |
| 7 | Differentiate pricing card treatment; add strip separation (divider or 64px rule) | F2, F4, F12 (advisory) | 30 min |
| 8 | Nav links → mono 12px (eyebrow system); footer badge radius → 12px | F15, F16 (advisory/nit) | 10 min |

## 7. Revised direction (one paragraph)

> Ledgerline's landing page commits to the dev-tools register: near-black ground (#0D1117 → #161B22 elevation ladder), a single mint accent reserved strictly for action, mono only as brand voice in eyebrows and labels. The hero is a 55/45 split — headline left at 64/40px on the 1.25 scale, a gently-tilted (8°), dim-glow terminal right with its purple mesh confined behind it and desaturated 30%. Mint is the only saturated element above the fold; everything else is a two-step gray ramp that clears AA (body #9DA7B3, meta #8B949E). Feature cards share one skeleton; the pricing card breaks it deliberately (bordered, centered, larger) to mark the decision point. Mobile drops the headline to 40px and stacks CTA above terminal so the action is never off-screen.

## 8. Re-run and regression rules

- After the fix list lands, re-run: the 5 Blocking checks, the advisories targeted for this round (U5, U11, W7, T3, W11), **plus** U6/U7/T4 everywhere — the palette-touching fixes (#9DA7B3 body lift, mesh desaturation) invalidate every contrast measurement on the page, not just the failing ones.
- Re-run W4 at all three breakpoints whenever layout changes (the mobile fix is a layout change).
- Expected re-run outcome: Ship with advisories F2/F4 (pricing treatment, strip separation) if fix #7 shipped, else carry them forward.

## 9. What a weak version of this critique looks like

For calibration — the same artifact reviewed badly:

| Weak critique | Why it's weak | This doc's version |
|---|---|---|
| "The hero feels busy" | No mechanism, no fix, unactionable | F1: names the two competing focal elements, their measured weights, and the dim/tilt fix |
| "Contrast could be better in places" | Which elements? Which ratios? | §contrast audit: six element pairs, measured ratios, pass/fail per AA threshold |
| "Love the mint accent!" | Vibe, not evidence | Strengths: *why* single-accent discipline passes U11/U12 and what constraints it creates for the mesh hue (F9) |
| "Mobile needs work" | No breakpoint named, no failure isolated | Mobile audit table: per-breakpoint observations, one Blocking verdict with the causal measurement |
| Ten nits, no tiers | Everything sounds equally urgent | Triage: 5 Blocking gate the ship; advisories schedule; nits wait |

## 10. Lessons (generalizing from this pass)

1. **Declare the focal point before critiquing** — F1 was only decidable because §1 committed to "terminal first, CTA second." Without the declaration, "busy hero" is unfalsifiable taste.
2. **Measure before blaming taste.** Three of five Blocking findings were single-number contrast measurements. The design wasn't "bad"; it was unmeasured.
3. **Dark-first makes contrast failures cheaper to commit and easier to catch** — the gray ramp drifted below AA one step at a time. On dark products, run U6/U7 first, not last.
4. **Fake copy hides real failures** (F14). Critique with realistic-length content or clamp rules.
5. **One accent is a system, not a preference** — it survived the critique *because* it was stated in the direction; the fixes all respect it. Write constraints down or they won't survive contact with revisions.

## Appendix — finding → theory cross-reference

| Finding | Theory source | The principle it instantiates |
|---|---|---|
| F1, F11 | design-theory-foundations.md · negative-space-and-composition.md | Single dominance; one directional system per viewport |
| F2, F4 | design-theory-foundations.md (gestalt: similarity, proximity) | Same-looking things read as same-kind things |
| F5, F6 | typography.md | Scale ladders; optical minimums |
| F7, F9, F10 | color-theory.md | Contrast as access, accent budget, desaturation for dark grounds |
| F3, W4 | negative-space-and-composition.md | Breathing room; breakpoint-specific composition |
| F12, F13, F14 | design-principles.md | Honesty of partial views; states are design artifacts |
| F15, F16 | typography.md · design-principles.md | Radius/size budgets; no orphan values without roles |
| W1, W2 | good-vs-bad-design.md | The canonical "three CTAs" and "clever headline" anti-patterns |

## Edge cases this example intentionally dodges

- **Multiple audiences on one page** (self-serve + enterprise): handled by the blend-by-artifact rule in demographic-style-mapping.md, not by averaging styles.
- **Generated hero art**: assumed hand-crafted here; if it were generated, media-tool-integration.md's placeholder pattern and eval-gating insert between §2 and §3.
- **Brand-constraint conflicts** (declared palette itself fails AA): brand loses to access — flag as a brand-level finding, not an artifact finding; fix belongs in Phase 2 of the tracker.

Cross-refs: [design-signoff-checklist.md](design-signoff-checklist.md) · [../assets/signoff-scorecard.md](../assets/signoff-scorecard.md) · [demographic-style-mapping.md](demographic-style-mapping.md)
