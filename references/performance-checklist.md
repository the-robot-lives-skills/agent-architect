# Performance Checklist

Ordered by typical impact. Confirm every hit in context — a pattern is a candidate, not a finding.

## 1. Data access (usually #1)

- [ ] **N+1 queries**: looping over results and issuing a query per item (lazy loading in templates, per-item `Repo.get`, per-row API calls). Fix: preload/join/batch/IN-list.
- [ ] Missing indexes for hot query shapes — join/filter columns on large tables; verify against migrations, not guesses.
- [ ] `SELECT *` on wide tables in hot paths; fetching collections whole to count or check emptiness (`Enum.count`/`.length` after load instead of SQL count/exists).
- [ ] Pagination absent or offset-based on large tables (deep-offset scans); no keyset for cursor-heavy endpoints.
- [ ] Queries inside loops, map/reduce/each bodies, or rendered per template partial.

## 2. Algorithmic

- [ ] Accidental O(n²): nested loops over the same collection; list membership via `Enum.member?`/`includes?`/`array.includes` inside loops (use Map/Set).
- [ ] Repeated computation of invariant values inside loops (hoist it).
- [ ] String building by concatenation in hot loops (use IO lists / builders).
- [ ] Sorting or full scans where a keyed lookup would do.

## 3. Memory

- [ ] Unbounded accumulation: ETS/process dictionaries/grows-forever caches without eviction.
- [ ] Loading whole files/responses into memory (large CSV/JSON parse in-request) instead of streaming.
- [ ] Large binary/struct copies in per-request paths; keeping references that pin big payloads.

## 4. I/O & concurrency

- [ ] Sequential external calls (HTTP/DB) that are independent — batch or parallelize with bounded concurrency; note failure-mode changes when parallelizing.
- [ ] Blocking I/O on hot request paths (sync file/network in render path).
- [ ] Per-request process/pool creation instead of pooled reuse.
- [ ] Missing timeouts on external calls (hanging calls are a perf *and* availability bug — cross-reference security checklist).

## 5. Caching & computation placement

- [ ] Expensive invariants recomputed per request/view (config parsing, permission trees, rendered fragments) with no cache.
- [ ] Cache without invalidation strategy (stale-read bug — a correctness issue wearing a perf hat; report as P1).
- [ ] Work in render/UI hot paths that belongs in background jobs (email, thumbnailing, exports).

## 6. Frontend-specific

- [ ] Full re-renders on large trees from unstable references/keys; missing memoization where measured.
- [ ] Unvirtualized long lists; unthrottled scroll/resize handlers; layout thrash in loops.
- [ ] Bundling server-only or heavy libs into client code.

## Reporting

Default P1 when on a hot path with realistic volume, P2 otherwise. "Hot path" = per-request/per-message/per-render code — check the call sites, don't assume. Perf claims without a traced call path get **likely** confidence labels, never "confirmed", unless a benchmark or query log backs them.
