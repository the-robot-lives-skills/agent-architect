# s4 — Analyze network: blocking resources, payloads, cache headers

web-perf Phase 3, promoted to a gate. Everything here reads the raw JSON captured in s3
plus cheap live header probes — no new page loads beyond the `curl -I` battery.

## 1. Render-blocking resources

From each route's raw JSON:

```bash
jq '.audits["render-blocking-resources"].details.items' '{runs_dir}/raw/cwv-<slug>.json'
```

chrome-devtools MCP path: the `RenderBlocking` insight
(`performance_analyze_insight(..., "RenderBlocking")`).

List every blocking resource per route (URL, type, estimated wasted ms). Apply web-perf's
discipline: a blocking resource with 0ms estimated impact gets a one-line note, not a
recommendation. If nothing is render-blocking on a route, record that explicitly — the
m3 gate greps for `render-blocking` either way.

Also note from the raw JSON where present: late-discovered network chains (CSS imports,
JS-loaded fonts — `NetworkRequestsDepGraph` insight) and missing preloads for critical
fonts/hero images.

## 2. Payload sizes — the Top Payload Offenders table

```bash
jq '.audits["total-byte-weight"].numericValue' '{runs_dir}/raw/cwv-<slug>.json'  # total transfer (bytes)
jq '.audits["total-byte-weight"].details.items' '{runs_dir}/raw/cwv-<slug>.json' # per-resource breakdown
```

End the section with this exact heading (the m3 gate greps it):

```markdown
## Top Payload Offenders
```

Table columns: `url | transfer size | route(s) | note`. Rank by transfer size
descending; keep the top 10 across all scoped routes, and be specific per web-perf
("hero.png 450KB uncompressed — convert to WebP", not "optimize images").

## 3. Cache headers — live probes, per route

```bash
curl -sI '{inputs.target_url}<route>' | grep -iE '^(HTTP|cache-control|etag|last-modified|content-encoding|content-length)'
```

For each route record: `Cache-Control` present/absent and max-age, validator (`ETag` /
`Last-Modified`), and compression (`content-encoding: gzip|br` or its absence — an
uncompressed text response is a finding).

## 4. Preconnect sanity

If the trace flagged unused preconnects: check whether ANY request went to that origin.
Zero requests → recommend removal (definitive per web-perf). Requests exist but loaded
late → note the preconnect may still be valuable.

## Output

Write `{runs_dir}/network-audit.md` with per-route sections covering (1)–(4). The three
gate-checked elements: a `Cache-Control` mention, the `## Top Payload Offenders` heading,
and the render-blocking record (or explicit none-found).
