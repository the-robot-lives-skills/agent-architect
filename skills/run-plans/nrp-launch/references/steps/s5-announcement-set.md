# s5 — Draft the announcement set

Platform-native or invisible: a press release pasted into Reddit dies. Each channel gets
content shaped to its norms. Write everything before launch week so T-0 is posting, not
drafting.

## Required shape of `marketing/announcements.md`

```markdown
## Release post
<the changelog-as-marketing release post — the canonical long form>

## Channel: <name>
<platform-native post for that channel>
```

The m2 gate requires `## Release post` plus at least two `## Channel:` sections. UTMs
are added in s7 — don't block drafting on them, but don't post before s7 either.

## The release post (changelog as marketing)

Lead with what changed for the user, not what was built. Three-beat structure: what's
new (outcome-first), how it works (one mechanism paragraph), what's honest (a known
limitation or unsolved problem — polish reads as ads; honesty reads as signal).

## Per-channel adaptation

- **Hacker News** — plain factual title: `Show HN: <name> – <what it does>`, no
  superlatives. Text post: why you built it, how it works, what's hard/unsolved, what
  feedback you want. Kill the signup wall for launch day if possible.
- **Product Hunt** — tagline ≤60 chars outcome-first; first comment is the maker story
  (trigger → what it does → what's next → end with a question).
- **Reddit/Discord** — lessons first, link second or in comments per sub norms: "I built
  X because [genuine story]. Here's what I learned" + one paragraph of honest
  limitations.
- **X/Bluesky** — thread architecture: hook (the pain, dramatized), demo GIF, mechanism,
  link. Build-in-public voice over announcement voice.
- **LinkedIn** — narrative post: one lesson from building it, product as supporting
  character.

## Audience-state dial

Take the audience state recorded in s3 and pick emphasis per the Message-Market Fit
Matrix: problem-aware → "finally, [outcome] without [pain]"; solution-aware →
"[category], but [key difference]"; product-aware → numbers and what's new.

## SEO pass

If **seo-guru** is installed, run titles, slugs, and meta through it before s12 —
announcement URLs get indexed within hours of a HN front-page hit.

> For platform-native patterns and thread architecture, see **marketing**
> (`references/social-campaign-patterns.md`, `references/announcement-writing.md`).
