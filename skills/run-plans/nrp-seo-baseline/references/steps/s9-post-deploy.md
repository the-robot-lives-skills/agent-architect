# s9 — Post-deploy live verification

**This step carries `confirmation: user`.** Deploys are git-driven (push → PR merge →
CI image → ArgoCD sync) and take minutes to propagate. Before running the curl battery,
confirm with the user that the baseline changes are merged and deployed; if not, wait —
do not push or merge on the runner's own initiative, and never target `main` directly
(fleet policy: PRs into `develop`; release merges are manual).

## The battery

Run each check, append command + result to `{runs_dir}/post-deploy-verify.md`:

```bash
curl -s {inputs.production_url}/robots.txt          # 9 AI crawler blocks + Sitemap line
curl -s {inputs.production_url}/sitemap.xml | head -20   # <urlset>, absolute public URLs
curl -s {inputs.production_url}/llms.txt            # title + sections, <100 lines
curl -s {inputs.production_url}/ | grep -c 'application/ld+json'   # ≥ 1
curl -s {inputs.production_url}/ | grep -o 'property="og:[a-z:]*"' # title, description, image, url, type
curl -s {inputs.production_url}/ | grep -o 'name="twitter:card"'
```

Also validate the homepage schema at https://search.google.com/test/rich-results and
record the verdict.

## Propagation gotchas

- **ArgoCD lag**: the deploy lands per sync wave; if checks 404, wait and re-run rather
  than re-editing files that are already correct in git.
- **Cloudflare cache**: stale HTML can serve old meta. Probe with a cache-buster query
  (`?seo-baseline-verify=<timestamp>`) when in doubt. For CDN-cached assets, remember
  the `Vary: Origin` purge trap: by-URL purge does not reliably clear origin-keyed
  variants — `purge_everything` does (token: `$CF_TRL_API_TOKEN` env, TRL account).
- **www vs apex**: if the zone serves both, run the battery against the canonical host
  from `seo.config.ts` and note the redirect behavior of the other.

## Outcome

Every battery line passes → write the pass/fail rollup into `{runs_dir}/post-deploy-
verify.md` (this feeds the baseline-audit report and m6's acceptance evidence). Any
failure → repair in the repo (new commit through `develop`), redeploy, re-run — the
gate re-verifies via the same curl.
