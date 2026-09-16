# s2 — Smoke-run the measurement tool on the first route

Purpose: prove the measurement path works end-to-end before the m2 battery, and leave a
reproducibility trail. One route, one run — cheap. (The bulk per-route battery is s3,
which is user-confirmed because it multiplies this load against every scoped route.)

## Pick the measurement path

Use whichever path env-notes.md recorded (`tooling:` line), in this order of preference:

1. **chrome-devtools MCP** (web-perf skill's native path): `navigate_page` to the first
   scoped route, then `performance_start_trace(autoStop: true, reload: true)`. Export the
   trace/insight JSON payload to `{runs_dir}/raw/cwv-<slug>.json`.
2. **Lighthouse CLI** (web-perf's no-MCP fallback):

   ```bash
   npx lighthouse '{inputs.target_url}<route>' \
     --output=json --output-path='{runs_dir}/raw/cwv-<slug>.json' \
     --chrome-flags='--headless'
   ```

   Device profile mapping: `{inputs.device_profile}` `mobile-mid-tier` = Lighthouse's
   default mobile emulation (no extra flags); `desktop` adds `--preset=desktop`.

If the smoke run fails: verify the page actually loads (`curl -sf`, or `navigate_page`
first per web-perf's troubleshooting), check Chrome/Chromium availability, and re-check
`npx lighthouse --version`. Two repair attempts, then escalate.

## Route slugs

File naming rule (used here and in s3): strip the leading `/`, replace remaining `/`
with `-`, and call the homepage `index`. `/pricing` → `pricing`; `/blog/post-1` →
`blog-post-1`; `/` → `index`.

## Manifest

Write `{runs_dir}/raw/index.json` — a JSON array of one object per planned route:

```json
[
  { "route": "/", "slug": "index", "file": "cwv-index.json", "status": "captured" },
  { "route": "/pricing", "slug": "pricing", "file": "cwv-pricing.json", "status": "pending" }
]
```

Routes come from the `routes:` line in env-notes.md (`{inputs.routes}` — comma-separated).
s3 updates the `status` fields as it captures each route.

## Done

`{runs_dir}/raw/index.json` exists and is non-empty, and at least the first route's raw
JSON sits beside it.
