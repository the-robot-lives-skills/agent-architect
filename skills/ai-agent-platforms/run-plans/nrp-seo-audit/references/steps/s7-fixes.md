# s7 — Apply Code-Level Fixes to the Repo Working Tree

Scope: only findings dispositioned `fix` in `{runs_dir}/fix-plan.md`. Work in
`{inputs.repo_path}`'s existing checkout on its `develop` branch — no branches, no
worktrees from this run, no deploy. If the fix plan says `code-fixes: none-needed`,
record that in the run log and skip to s8 (the gate's first branch covers it).

## Fix patterns by finding class

- **Meta/title fixes** — rewrite per s4's rules: topic-leading titles, 120–160-char
  factual descriptions. Use **content-generator** if installed; otherwise write
  answer-first copy inline: the first 1–2 sentences of a section answer the heading's
  implied question, paragraphs 2–3 sentences, H2/H3s phrased as the user's question.
- **Schema fixes** — add/repair JSON-LD per the s3 matrix. Reuse the site's existing
  schema factory where one exists (`@noizu/seo` for Next.js fleet sites — don't
  hand-roll parallel markup); place per-page types (FAQPage, Article,
  BreadcrumbList) with the page component/template, not the root layout.
- **Internal-link fixes** — replace generic anchors with descriptive ones; link orphan
  pages from at least one related page.
- **robots/SSR fixes** — extend an existing robots source with missing crawler names;
  a JS-only rendering finding is usually architectural: fix only if it's a small
  SSR/prerender gap, otherwise re-disposition as `handoff` (this is the honest exit).

## Discipline

- one edit per finding, matching the fix-plan row's target; don't bundle refactors
- after each edit, quote the diff line into the fix-plan row's Note
  (`git -C {inputs.repo_path} diff --stat` is the receipt)
- re-run the site's typecheck/build if the edits touch source (not static assets) —
  a fix that breaks the build is not a fix

## Then

Update `{runs_dir}/fix-plan.md`'s `code-fixes:` line to `applied` (it was written
provisionally by s6 only if fixes were already certain — set it to reflect reality).
The m4 gate re-runs `git status --porcelain` on the repo: the working tree must carry
the edits.
