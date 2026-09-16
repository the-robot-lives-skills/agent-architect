# s8 — Re-run Checks and Record Deltas

Measure what the fixes changed — against the same checks that produced the "before".

## Re-check (in preference order; stop at the first that works)

1. **Local/preview build of the fixed repo** — build/serve `{inputs.repo_path}` per its
   own conventions, then curl the served pages into fresh snapshots and re-run:

   ```bash
   {plan_root}/bundled/seo-extract.sh crawlcheck <preview-snapshots-dir> \
     | tee {runs_dir}/crawlcheck-after.txt
   {plan_root}/bundled/seo-extract.sh jsonld <preview-home.html> \
     | tee {runs_dir}/jsonld-home-after.txt
   ```

2. **No runnable preview** (heavy build, missing deps, audit-only run) — write
   `recheck: not-applicable` into the delta register with a one-line reason. That is
   the gate's honest second branch, not a failure: the "before" evidence stands, the
   deltas become projected, and the PR's CI/post-deploy checks close the loop.

## Delta register — `{runs_dir}/delta-register.md`

```markdown
window-days: {inputs.window_days}
recheck: <preview|not-applicable — reason>

| Check | Before | After | Delta | Evidence |
|-------|--------|-------|-------|----------|
| robots AI crawlers named | 6/9 | 9/9 | +3 | crawlcheck-before.txt vs -after.txt |
| JSON-LD blocks on home | 1 (invalid) | 3 (valid) | +2 | jsonld-home*.txt |
| meta description on /pricing | missing | present | ✓ | pages/… |
```

One row per re-run check; cite the before/after evidence files, never memory.

## Advisory live-search note (required line)

Add, verbatim in spirit:

> Live-search impact is advisory: this run measures code-level deltas only. Actual
> citation/rank movement over the {inputs.window_days}-day window requires a follow-up
> tracking run (re-probe s5's target prompts after deploy + index refresh; GA4 AI
> referral filters per seo-guru MEASURE).

Never present a fix as "we gained X rankings" — nothing in this run observed a search
result after deploy.
