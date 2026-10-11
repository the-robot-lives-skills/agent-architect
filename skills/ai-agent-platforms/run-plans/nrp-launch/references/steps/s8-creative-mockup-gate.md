# s8 — Campaign creative mockup gate (USER APPROVAL GATE)

This is one of the two consent gates in the plan. `confirmation: user` is set: the
runner waits for explicit approval BEFORE executing. No campaign art is generated before
the user has picked a direction.

## When this gate applies

Any launch that needs key-visual / campaign art direction (OG images, social variants,
hero art). If the launch needs no new creative (text-only channels, existing brand
assets cover it), record the skip — see "Bypass" below — and move on.

## Assets: use the media tool

Campaign creative for this plan — the key visual, the OG/social variants derived from it, and
the press-kit art inventory referenced in s6 — is generated through the media tool:
a `.media.prompt` file per slot plus `generate-media-prompt`, eval-gated. Read
[`../../../_shared/media-assets.md`](../../../_shared/media-assets.md) before generating: it
covers schema-0.4 authoring (including the spelling criterion any wordmark needs), the
eval-gate short-circuit that makes `-n k` draw fewer than `k` candidates, the deterministic
crop+resize post-step for fixed-size slots (an OG card is exactly **1200x630**; each platform's
social variant has its own fixed size), mandatory `.genai.*` scratch cleanup before anything
ships, and the fallbacks when the skill or CLI is missing.

## The mockup-direction loop

1. **Plan 3–5 style directions** — distinct visual approaches (not one direction with
   nudges): composition, palette, type feel, mood. Each direction gets a one-line
   rationale tied to the positioning (s2), not to taste.
2. **Prepare `.media.prompt` prompts** — one per direction. Author them with
   **media-generator** conventions; `generate-media-prompt` CLI first, npl-mcp media
   tool when live, inline SVG/HTML fallback with a disclosed downgrade.
3. **USER APPROVAL — the hard gate.** Present directions + prompts to the user. Proceed
   only with the user-selected direction. Approval of plan + prompts together, not
   vibes: the user should know what will be generated and how it will look.
4. **Generate** the mockups for the chosen direction only.
5. **Critique loop** — agent critique (named mechanisms: gestalt, hierarchy, contrast)
   + user feedback, iterate until the user signs off.
6. **Lock the key-visual spec** — it is reused as `role: reference` for all downstream
   campaign assets (OG, social variants, press-kit art) so the set stays coherent.

## Content-line rejects go in the eval block

Ideological/risk terms belong in `reject_if` eval criteria, not just prompt text. Known
trap: "unified salute"-style prompts produce fascist-rally imagery — write the reject
(`any uniform straight-arm salute`) and the negative terms. Also eyeball any
"un-scorable" eval results (crowds, faces) before shipping; the CLI accepts them.

## Recording the decision — `{runs_dir}/creative-approval.md`

Full rewrite on every run (this step is NOT idempotent; resume re-verifies via
`done_when` instead of re-executing):

```markdown
# Creative approval — <product> (<date>)
- decision: approved        # or: skipped (user said "skip mockups")
- direction: <one-line description of the user-selected direction>
- prompts: <paths to the approved .media.prompt files>
- key-visual spec: <path, or "n/a — no campaign art">
- consent: <user's words, quoted>
```

The m2 gate checks the file exists and non-empty; the runner inspects and quotes the
decision line. A file without a real user decision in it does not pass — an agent
self-approving "on behalf of the user" is a gate failure, not a bypass.

## Bypass

Only on an explicit "skip mockups" from the user. Record it in the file with the
user's words. Note the skip in the project tracker per the marketing skill's convention.

> For the source workflow, see **marketing** (`SKILL.md`, "Visual Direction Mockups").
