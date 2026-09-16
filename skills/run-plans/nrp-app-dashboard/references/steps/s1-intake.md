# s1 — Intake: detect stack, normalize metrics, confirm data sources

Goal: end this step knowing (a) what stack the implementation will target, (b) the exact
metric list, and (c) — the load-bearing part — that every metric can actually be
computed from a real, queryable source. A metric with no source is a BLOCK, not a
caveat.

## 1. Survey the app surface

Walk `{inputs.repo_path}` enough to answer:

- What does the app do, who are its users (sanity-check against `{inputs.purpose}`)?
- What routes/pages exist today, and where would a dashboard route naturally live?
- What data layer exists — Ecto/Postgres? external APIs? which modules already own the
  aggregations the dashboard needs?

Do NOT design anything yet. This is discovery, recorded in `{runs_dir}/intake.md`.

## 2. Detect the stack

If the user supplied `stack` ≠ `auto`, record it and move on. Otherwise detect:

| Evidence | Stack |
|---|---|
| `mix.exs` present AND `hologram` in deps | `hologram` |
| `package.json` with `next` in deps (and no mix app driving the frontend) | `react-next` |
| `package.json` with `lit` and an island/embed deployment shape (no full SPA shell) | `lit-island` |
| `mix.exs` + Phoenix without hologram | treat as `hologram` (Phoenix + Hologram is the house starter shape) — note the call in intake |

Record the verdict as a line in `{runs_dir}/intake.md`:

```
stack: hologram
purpose: <verbatim from inputs>
styleguide: yes|no
```

Also record the app's dev-server command and port (you'll need it in s6 for the
`local_url:` line): mix phx.server default 4000; `next dev` default 3000.

## 3. Normalize the metrics list

Resolve `{inputs.metrics_source}`: if it's a path, read the doc and extract the metric
list; if inline, split on commas. For each metric, write one line to
`{runs_dir}/data-sources.md`:

```
metric: <name> | source: <table/query/API/module> | probe: <how you checked> | confirmed: yes|no
```

"Confirmed" means you actually probed it — ran the query (Ecto/psql), hit the endpoint,
or called the module — not that the table name sounds plausible. Cheap probes only; if
a probe needs credentials or a port-forward that isn't up, that is `confirmed: no` with
the blocker named in `probe:`.

Charts-adjacent reading while you work: every metric should answer a question the
`{inputs.purpose}` audience actually has. If a metric can't be tied to a question, flag
it in intake — the spec step will drop or challenge it.

## 4. Enforce the gate honestly

If ANY line reads `confirmed: no`, the m1 gate fails with `then: halt` — by design.
Report the failed metrics by name and stop. The user then decides: drop the metric,
redefine it, or provision its source. Do not "provisionally" proceed; a dashboard tile
backed by nothing is worse than a missing tile.

## Done when

- `{runs_dir}/intake.md` has `stack:` and `purpose:` lines.
- `{runs_dir}/data-sources.md` exists, one line per metric, none reading
  `confirmed: no`.
