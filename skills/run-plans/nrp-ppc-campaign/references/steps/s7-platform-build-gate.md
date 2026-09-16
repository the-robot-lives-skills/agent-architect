# s7 — Build the campaign on the platform (USER GATE)

`confirmation: user` — the runner waits for explicit approval BEFORE executing, and the
platform-side build is performed **by the user** (or by an agent the user explicitly
consents to have operate the platform console). The runner's job is not clicking the
platform UI; it is making the build auditable.

## Sequence

1. Hand the user the completed `marketing/ppc/campaign-settings.md` checklist from s6.
2. On the user's go-ahead, the user builds the campaign on {inputs.platform} following
   the checklist row by row — settings only, **campaign left in paused/draft state**.
   Launch is s8, a separate consent.
3. The user reports back the actual values the platform accepted (some fields are
   renamed, defaulted, or unavailable per platform/account type).
4. Update the checklist: correct any row where the live value differs from the drafted
   value, and record the delta under `## Rationale` (a difference is not a failure —
   an unrecorded difference is).
5. Set `- build status: built (pending launch)`.

## Hard rules

- **Never raise the daily budget above the declared cap in the platform**, whatever the
  platform suggests ("recommended budget" prompts are upsells).
- If the build cannot proceed (billing, policy rejection, unavailable campaign type),
  record the blocker verbatim on the build-status line (`- build status: blocked — <reason>`)
  and escalate. Do not improvise settings to make the platform accept the build.
- If a previous partial run already built the campaign, verify the existing campaign
  against the checklist instead of creating a second one — duplicate campaigns are the
  classic crash-recovery wound. Resume re-verifies the `- build status:` line rather
  than re-executing.

## Gate

`grep -q '^- build status:' marketing/ppc/campaign-settings.md` plus the m3 exit
checks (settings gate with cap; runner quotes the recorded rows against the
user-provided platform values).
