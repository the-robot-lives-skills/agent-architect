# TimescaleDB Performance Tuning Reference

> Target audience: senior developers running TimescaleDB 2.x on PostgreSQL 14-17.
> Philosophy: TimescaleDB is PostgreSQL with time-series superpowers. Tune PostgreSQL first, then tune the superpowers. Most TimescaleDB performance problems are PostgreSQL problems wearing a trench coat.

---

## 1. Architecture: Hypertables and Chunks

### How Hypertables Work Internally

A hypertable is a virtual table. When you create one, TimescaleDB replaces the single PostgreSQL table with a parent table (empty, never stores data) and a set of **chunks** — real PostgreSQL tables partitioned by time (and optionally by space).

```sql
-- This:
SELECT create_hypertable('metrics', by_range('time'));

-- Creates a parent table 'metrics' and will auto-create child tables like:
-- _timescaledb_internal._hyper_1_1_chunk  (2024-01-01 to 2024-01-08)
-- _timescaledb_internal._hyper_1_2_chunk  (2024-01-08 to 2024-01-15)
-- ...
```

**Each chunk is a regular PostgreSQL table.** It has its own indexes, its own TOAST tables, its own autovacuum schedule. This is both the power and the complexity:

- VACUUM operates per-chunk (much faster than vacuuming a single massive table)
- Indexes are per-chunk (smaller, fit in cache, faster to rebuild)
- `DROP CHUNKS` detaches and drops the chunk table (instant, no dead tuples)
- But: the planner must consider many child tables (planning overhead with 1000+ chunks)

### Chunk Sizing — The Decision Nobody Gets Right

```sql
-- Default chunk interval: 7 days
-- You can set it at creation or change it later:
SELECT create_hypertable('metrics', by_range('time', INTERVAL '1 day'));

-- Change for future chunks (existing chunks are unaffected):
SELECT set_chunk_time_interval('metrics', INTERVAL '1 day');
```

**The 25% Rule and When It Breaks**

TimescaleDB's documentation recommends each chunk should fit in ~25% of `shared_buffers`. The reasoning: active queries typically touch 1-2 chunks; at 25% per chunk, 2 active chunks + overhead still fit in the buffer pool.

```
Target chunk_interval = time_needed_to_write(shared_buffers * 0.25 / avg_row_size_with_indexes)
```

**When this rule breaks:**

| Scenario | Problem | Fix |
|----------|---------|-----|
| **Very high ingest rate** (100k+ rows/sec) | 25% of shared_buffers fills in minutes; chunks are tiny; thousands of chunks accumulate | Increase `shared_buffers` or accept larger chunks. Having 10,000+ chunks degrades planner performance. |
| **Wide rows** (50+ columns, JSONB payloads) | Each chunk has large indexes; 25% fills fast | Consider column pruning: move wide/infrequently-queried columns to a separate hypertable joined by time+id |
| **Queries span many chunks** (dashboards showing 90 days) | Even at 25%, 90 daily chunks don't all fit in cache | Use continuous aggregates for dashboard queries; keep raw data queries narrow |
| **Mixed workload** (ingest + real-time queries) | Ingest heats up the newest chunk; queries need older chunks | Ensure recent 2-3 chunks fit in memory; accept cache misses on older chunks |
| **Compression enabled** | Compressed chunks are much smaller than raw; the 25% rule overestimates | Compressed chunks can be larger time intervals since their memory footprint is 5-20x smaller |

**The real answer:** Start with 1-day intervals for high-ingest (>10k rows/sec), 1-week for moderate (1k-10k rows/sec), 1-month for low (<1k rows/sec). Then monitor chunk count and query patterns. Adjust if:
- Total chunk count exceeds ~2000 (planner overhead)
- `shared_buffers` hit ratio drops below 99% on recent-chunk queries
- `EXPLAIN ANALYZE` shows many chunks being scanned for typical queries

### The Chunk Cache

TimescaleDB maintains an in-memory cache mapping time ranges to chunk OIDs. This avoids catalog lookups on every INSERT/SELECT. The cache is per-backend (not shared).

**When the chunk cache causes problems:**
- After `DROP CHUNKS`, backends may hold stale cache entries. This is usually self-healing but can cause brief errors if you drop chunks while queries are running.
- With thousands of chunks, the cache consumes per-backend memory. On 500+ connections × 5000 chunks, this adds up.

---

## 2. INSERT Path — Understanding the Routing Cost

### How Inserts are Routed

When you `INSERT INTO metrics (time, value) VALUES (now(), 42)`:

1. TimescaleDB intercepts the INSERT via a custom executor hook
2. Looks up the target chunk using the time column value
3. If the chunk doesn't exist, creates it (including indexes, constraints)
4. Routes the row to the chunk table
5. The insert executes as a normal PostgreSQL INSERT into the chunk

**Step 3 is expensive.** Chunk creation acquires locks, creates a table, creates all indexes that exist on the parent. On a cold start with auto-creation, the first INSERT into a new time interval can take 50-500ms. Subsequent inserts into the same chunk are normal-speed.

**Mitigation:**
```sql
-- Pre-create future chunks to avoid creation delay during ingest:
SELECT add_dimension_slice('metrics', 'time', 
  INTERVAL '1 day',
  if_not_exists => TRUE
);

-- Or use the chunks API to pre-create:
-- (In practice, just ensure your ingest starts a few seconds before the new interval)
```

### Batched Inserts — The 10x Speedup

Single-row INSERTs into hypertables have ~2-3x overhead versus a regular PostgreSQL table (routing logic). Batched inserts amortize this cost.

```sql
-- Bad: single-row inserts (N round trips, N routing lookups)
INSERT INTO metrics (time, device_id, value) VALUES (now(), 1, 42);
INSERT INTO metrics (time, device_id, value) VALUES (now(), 2, 43);

-- Good: multi-row INSERT (1 round trip, routing batched)
INSERT INTO metrics (time, device_id, value) VALUES
  (now(), 1, 42),
  (now(), 2, 43),
  (now(), 3, 44),
  ...;  -- 1000+ rows per batch

-- Best: COPY (bypasses SQL parser, fastest path)
COPY metrics (time, device_id, value) FROM STDIN;
```

**Realistic benchmarks** (single-node, 16 cores, NVMe):

| Method | Rows/sec | Notes |
|--------|----------|-------|
| Single INSERT | 5,000-10,000 | Connection overhead dominates |
| Batched INSERT (1000 rows) | 50,000-100,000 | Sweet spot for most applications |
| COPY | 200,000-500,000 | Best for bulk loading; requires driver support |
| COPY with parallel workers | 500,000-1,000,000+ | TimescaleDB parallel COPY (2.12+) |

### Out-of-Order Inserts

TimescaleDB handles out-of-order inserts (late-arriving data) by routing to the correct historical chunk. But there are costs:

- The historical chunk may not be in the buffer pool → cold read
- If the chunk is compressed → **INSERT FAILS by default.** You must decompress first or enable `INSERT ... ON CONFLICT` handling for compressed chunks
- Autovacuum may have already cleaned the chunk → additional cleanup needed

```sql
-- Allow inserts into compressed chunks (TimescaleDB 2.11+):
ALTER TABLE metrics SET (
  timescaledb.compress_orderby = 'time DESC',
  timescaledb.compress_segmentby = 'device_id'
);

-- For older versions: decompress, insert, re-compress
SELECT decompress_chunk('_timescaledb_internal._hyper_1_42_chunk');
INSERT INTO metrics VALUES (...);
SELECT compress_chunk('_timescaledb_internal._hyper_1_42_chunk');
```

---

## 3. Compression — The Make-or-Break Decision

### How Compression Works

TimescaleDB compression converts row-oriented chunk data into columnar arrays. Each compressed row in the compressed chunk contains an array of values for a "segment" of the original data.

```sql
-- Enable compression:
ALTER TABLE metrics SET (
  timescaledb.compress,
  timescaledb.compress_segmentby = 'device_id',      -- Group by this column
  timescaledb.compress_orderby = 'time DESC'          -- Sort within each segment
);

-- Compress a specific chunk:
SELECT compress_chunk('_timescaledb_internal._hyper_1_1_chunk');

-- Or set a policy (compress chunks older than 7 days automatically):
SELECT add_compression_policy('metrics', INTERVAL '7 days');
```

### `compress_segmentby` — The Critical Decision

This is the most important compression decision. It determines how data is physically grouped within compressed chunks.

**Rule: `compress_segmentby` = the column(s) you filter by in WHERE clauses.**

```sql
-- If your queries look like:
SELECT * FROM metrics WHERE device_id = 'sensor-42' AND time > now() - INTERVAL '1 hour';

-- Then segmentby should be device_id:
timescaledb.compress_segmentby = 'device_id'
-- Each compressed "row" contains all data for one device_id.
-- The query only decompresses segments matching device_id='sensor-42'.
```

**What happens with the wrong segmentby:**

| Scenario | Symptom | Fix |
|----------|---------|-----|
| **Missing segmentby entirely** | Every query decompresses the entire chunk | Add the column you filter by to segmentby |
| **Too many segmentby columns** | Poor compression ratio (fewer rows per segment = less repetition to exploit) | Only include columns you actually filter by |
| **High-cardinality segmentby** | Thousands of segments per chunk; decompression overhead per segment | Consider whether you really need per-entity queries on old data; use continuous aggregates instead |
| **Segmentby on time** | Destroys compression (time is already the chunk boundary) | Never segmentby the time column |

### `compress_orderby` — Compression Ratio Booster

`compress_orderby` determines the sort order within each segment. Adjacent values that are similar compress better (delta encoding).

```sql
-- For metrics with natural time ordering:
timescaledb.compress_orderby = 'time DESC'

-- For multi-metric tables:
timescaledb.compress_orderby = 'metric_name, time DESC'
-- Groups same metric together, then sorts by time.
-- Delta encoding on time values yields excellent compression.
```

### Compression Ratio Expectations

| Data Type | Typical Compression Ratio | Notes |
|-----------|--------------------------|-------|
| `TIMESTAMPTZ` (regular intervals) | 20-50x | Delta + run-length encoding exploits regularity |
| `DOUBLE PRECISION` (sensor values) | 3-8x | Gorilla encoding; volatile data compresses less |
| `INTEGER` (counters, IDs) | 5-20x | Delta encoding works well on sequential/repeated values |
| `TEXT` (short, repeated) | 5-15x | Dictionary encoding for repeated strings |
| `TEXT` (long, unique) | 1.5-3x | LZ compression; unique strings compress poorly |
| `JSONB` | 2-5x | Depends on structural repetition |
| **Overall for IoT/metrics** | **10-20x** | With good segmentby/orderby choices |
| **Overall for event logs** | **3-8x** | More varied data compresses less |

### Querying Compressed Data

Queries on compressed chunks are transparent — you query the hypertable normally. But performance differs:

```sql
-- Fast on compressed data (segmentby filter):
SELECT avg(value) FROM metrics
WHERE device_id = 'sensor-42' AND time > now() - INTERVAL '30 days';
-- Only decompresses segments for device_id='sensor-42'. Excellent.

-- Slow on compressed data (no segmentby filter):
SELECT avg(value) FROM metrics
WHERE value > 100 AND time > now() - INTERVAL '30 days';
-- Must decompress ALL segments in matching chunks to check value > 100.

-- Very slow (aggregation across all segments):
SELECT device_id, avg(value) FROM metrics
WHERE time > now() - INTERVAL '90 days'
GROUP BY device_id;
-- Decompresses every segment in 90 days of chunks.
-- This is exactly what continuous aggregates are for.
```

---

## 4. Continuous Aggregates — Materialized Views That Actually Work

### How They Work Internally

A continuous aggregate (CAgg) is a materialized view that incrementally updates. Instead of recomputing the entire result on refresh, TimescaleDB tracks which chunks have changed and only re-aggregates those chunks.

```sql
CREATE MATERIALIZED VIEW metrics_hourly
WITH (timescaledb.continuous) AS
SELECT
  time_bucket('1 hour', time) AS bucket,
  device_id,
  avg(value) AS avg_value,
  min(value) AS min_value,
  max(value) AS max_value,
  count(*) AS sample_count
FROM metrics
GROUP BY bucket, device_id;

-- Add a refresh policy:
SELECT add_continuous_aggregate_policy('metrics_hourly',
  start_offset => INTERVAL '3 days',   -- Re-aggregate data this far back
  end_offset   => INTERVAL '1 hour',   -- Don't aggregate the most recent hour
  schedule_interval => INTERVAL '1 hour'  -- Run every hour
);
```

### Real-Time Mode vs Non-Real-Time

```sql
-- Real-time mode (default in 2.x):
ALTER MATERIALIZED VIEW metrics_hourly SET (timescaledb.materialized_only = false);

-- Non-real-time mode:
ALTER MATERIALIZED VIEW metrics_hourly SET (timescaledb.materialized_only = true);
```

**Real-time mode** queries combine the materialized data with a live query on un-materialized recent data. The user gets up-to-the-second results without waiting for the next refresh.

**Inside baseball: how real-time mode works:**

1. For time ranges already materialized: reads from the CAgg (fast, pre-aggregated)
2. For the time range between the last materialization and now: executes the original aggregation query on the raw hypertable (live, potentially slow)
3. UNIONs the two result sets

**When real-time mode hurts:**
- If the un-materialized window is large (e.g., 24 hours of raw data at 100k rows/sec = 8.6B rows to aggregate live)
- If the raw data is compressed (decompression + aggregation on every dashboard query)
- If many users hit the same dashboard simultaneously

**The fix:** Keep the `end_offset` small (1-5 minutes) and refresh frequently (every 1-5 minutes). This minimizes the live-query window.

### CAgg Refresh and Retention Interaction

**The trap:** If you have a retention policy (`drop_chunks`) and a continuous aggregate, and the retention policy drops chunks that the CAgg hasn't materialized yet, you lose data.

```sql
-- Safe ordering:
-- 1. CAgg refresh: materializes raw data into the aggregate
SELECT add_continuous_aggregate_policy('metrics_hourly',
  start_offset => INTERVAL '7 days',
  end_offset   => INTERVAL '1 hour',
  schedule_interval => INTERVAL '1 hour'
);

-- 2. Raw data retention: drops chunks AFTER they've been materialized
SELECT add_retention_policy('metrics', INTERVAL '7 days');

-- The start_offset MUST be >= the retention interval.
-- Otherwise: retention drops chunks before the CAgg reads them.
```

### Hierarchical Continuous Aggregates (2.9+)

Build CAggs on top of CAggs for multi-resolution queries:

```sql
-- Hourly aggregate (from raw data):
CREATE MATERIALIZED VIEW metrics_hourly
WITH (timescaledb.continuous) AS
SELECT time_bucket('1 hour', time) AS bucket, device_id, avg(value) AS avg_val
FROM metrics
GROUP BY bucket, device_id;

-- Daily aggregate (from hourly, NOT from raw):
CREATE MATERIALIZED VIEW metrics_daily
WITH (timescaledb.continuous) AS
SELECT time_bucket('1 day', bucket) AS bucket, device_id, avg(avg_val) AS avg_val
FROM metrics_hourly
GROUP BY bucket, device_id;
```

**Inside baseball:** The daily CAgg refreshes from the hourly CAgg, not from raw data. This is dramatically faster and doesn't touch compressed raw chunks. But: mathematical correctness requires care — `avg(avg(value))` is NOT the same as `avg(value)` unless all groups have equal counts. Use weighted averages or keep `count(*)` and `sum(value)` for proper reaggregation.

---

## 5. Index Strategy for Hypertables

### Per-Chunk Indexes

Every index defined on a hypertable is automatically created on every chunk. This means:

- A hypertable with 5 indexes and 500 chunks has 2500 actual PostgreSQL indexes
- Each chunk's indexes are independent (separate B-trees, separate vacuuming)
- Adding an index to a hypertable creates it on ALL existing chunks (potentially slow)

```sql
-- This creates an index on every chunk:
CREATE INDEX idx_metrics_device ON metrics (device_id, time DESC);

-- To index only future chunks:
CREATE INDEX idx_metrics_device ON metrics (device_id, time DESC)
  WITH (timescaledb.transaction_per_chunk);
-- Actually, there's no built-in way to skip existing chunks.
-- Workaround: create the index, then drop it on old chunks individually if needed.
```

### Index Recommendations for Time-Series

| Query Pattern | Recommended Index | Notes |
|---------------|-------------------|-------|
| Point query on entity + time range | `(device_id, time DESC)` | Most common pattern. The time column is already the chunk boundary, but within a chunk, this index narrows to the device. |
| Latest value per entity | `(device_id, time DESC)` + `LIMIT 1` | Same index. The `DESC` ordering means the latest value is at the start. |
| Range scan on time only | **No additional index needed** | Chunk exclusion handles the time range. Within a chunk, a seq scan is often optimal (chunks are small). |
| Filter on tag/label + time | `(tag_column, time DESC)` | Same pattern as device_id. One index per frequently-filtered dimension. |
| Full-text search on metadata | GIN index on `tsvector` or JSONB | Same as vanilla PostgreSQL. Per-chunk GIN indexes are fine. |

### Indexes You Don't Need

```sql
-- DON'T create a standalone index on the time column:
CREATE INDEX idx_metrics_time ON metrics (time DESC);  -- WASTE
-- Chunk exclusion already handles time filtering.
-- Within a chunk, the time range is narrow enough that a seq scan is fine.

-- DON'T create too many indexes:
-- 5 indexes × 1000 chunks = 5000 indexes.
-- Each index slows down INSERTs and increases VACUUM work.
-- Start with 1-2 indexes and add only when EXPLAIN shows a need.
```

### Composite Index Column Order

**Time goes LAST (or second) in composite indexes**, not first:

```sql
-- GOOD: entity first, time second
CREATE INDEX ON metrics (device_id, time DESC);
-- Chunk exclusion handles the time dimension.
-- Within the chunk, the index narrows by device_id first.

-- BAD: time first
CREATE INDEX ON metrics (time DESC, device_id);
-- Within a chunk, time has very low selectivity (all rows are in the chunk's time range).
-- This index is nearly useless for filtering.
```

---

## 6. PostgreSQL Tuning Overrides for Time-Series

TimescaleDB workloads are different from generic OLTP. These PostgreSQL settings need adjustment:

### Memory

```ini
# shared_buffers: same 25% rule, but ensure 2-3 active chunks fit
shared_buffers = 8GB          # Standard recommendation

# work_mem: higher than OLTP because time-series queries do more sorting/aggregation
work_mem = 64MB               # vs typical OLTP 16-32MB

# maintenance_work_mem: higher because VACUUM/REINDEX runs per-chunk (many small operations)
maintenance_work_mem = 2GB

# effective_cache_size: same as vanilla PG (50-75% of RAM)
effective_cache_size = 24GB
```

### Autovacuum

**Chunks change the autovacuum calculus.** Each chunk is a separate table. With 500 chunks:

```ini
# Increase workers — each chunk needs its own vacuum pass
autovacuum_max_workers = 6    # vs default 3

# Lower naptime — more tables to check
autovacuum_naptime = 15s      # vs default 60s

# For the most recent (actively written) chunk, vacuum needs to be aggressive:
# Set per-table on the hypertable (applies to future chunks):
ALTER TABLE metrics SET (
  autovacuum_vacuum_scale_factor = 0.02,    # 2% dead tuples, not 20%
  autovacuum_analyze_scale_factor = 0.01
);
```

**The old-chunk optimization:** Chunks that are no longer receiving writes (e.g., yesterday's chunk) accumulate zero dead tuples. Autovacuum will check them but do nothing — wasting cycles. You can raise the threshold on old chunks, but in practice the naptime check is cheap and not worth optimizing.

### WAL and Checkpoints

```ini
# Time-series writes are append-heavy. Increase WAL capacity.
max_wal_size = 8GB            # vs default 1GB
min_wal_size = 2GB
checkpoint_timeout = 15min

# WAL compression saves significant space on high-ingest workloads:
wal_compression = lz4
```

### Planner

```ini
# SSD settings (same as vanilla PG):
random_page_cost = 1.1
effective_io_concurrency = 200

# Parallel query is very useful for time-series aggregations:
max_parallel_workers_per_gather = 4
max_parallel_workers = 8

# IMPORTANT: don't set these too high or planning time explodes with many chunks:
# The planner considers parallel plans per-chunk, so:
# 1000 chunks × 4 workers = 4000 parallel workers considered = slow planning
```

---

## 7. Chunk Exclusion — How Queries Skip Chunks

### How It Works

When you query a hypertable with a time predicate, TimescaleDB's planner extension checks the chunk metadata table to determine which chunks overlap with the query's time range. Chunks outside the range are excluded from the plan entirely.

```sql
-- This query only scans chunks covering the last 24 hours:
EXPLAIN SELECT * FROM metrics WHERE time > now() - INTERVAL '1 day';
-- Plan shows: Append with only 1-2 chunk scans, not 500

-- This is equivalent to PostgreSQL's partition pruning but faster:
-- PG partition pruning checks constraint exclusion per partition.
-- TimescaleDB uses a metadata lookup (O(log n) on chunk ranges).
```

### What Breaks Chunk Exclusion

| Anti-Pattern | Why It Breaks | Fix |
|-------------|---------------|-----|
| `WHERE time::date = '2024-06-15'` | Cast prevents direct range comparison | `WHERE time >= '2024-06-15' AND time < '2024-06-16'` |
| `WHERE EXTRACT(HOUR FROM time) = 14` | Function on time column | Can't fix — this inherently scans all chunks. Redesign query. |
| `WHERE time > $1` (prepared statement, PG < 12) | Parameter unknown at plan time | PG 12+ handles this with runtime pruning. Upgrade. |
| JOINs without time predicate on the hypertable side | Planner can't infer time range from the join | Add explicit `AND metrics.time > ...` to the WHERE clause |
| `OR` conditions mixing time and non-time | `WHERE time > X OR device_id = Y` | Rewrite as `UNION ALL` of two queries |

### Verifying Chunk Exclusion

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT avg(value) FROM metrics
WHERE time > now() - INTERVAL '1 hour' AND device_id = 'sensor-42';

-- Look for: "Chunks excluded: 498" or similar
-- If you see all chunks being scanned, chunk exclusion failed.
```

---

## 8. Data Lifecycle: Retention, Tiering, and Drop Policies

### Retention Policies

```sql
-- Drop chunks older than 90 days (instant — drops the chunk table):
SELECT add_retention_policy('metrics', drop_after => INTERVAL '90 days');

-- Check scheduled policies:
SELECT * FROM timescaledb_information.jobs WHERE proc_name = 'policy_retention';
```

### The Tiered Storage Pattern (Self-Managed)

For data you want to keep but query rarely:

```
0-7 days:    Raw data, uncompressed, fast queries
7-90 days:   Compressed data, slower queries but much smaller
90+ days:    Archive to S3/GCS via pg_dump or COPY, then drop chunks
```

```sql
-- Compression policy: compress chunks older than 7 days
SELECT add_compression_policy('metrics', compress_after => INTERVAL '7 days');

-- Retention policy: drop chunks older than 90 days
SELECT add_retention_policy('metrics', drop_after => INTERVAL '90 days');

-- For archival before dropping:
-- Use pg_dump per-chunk or COPY TO with a time filter before the retention policy runs
```

### TimescaleDB Cloud Tiered Storage (Managed)

If using TimescaleDB Cloud, tiered storage moves old chunks to object storage (S3) while keeping them queryable:

```sql
SELECT add_tiering_policy('metrics', move_after => INTERVAL '30 days');
-- Chunks older than 30 days are moved to S3 but remain queryable via foreign data wrappers
```

---

## 9. Background Workers and Job Scheduling

TimescaleDB runs background workers for:
- Compression policies
- Retention policies
- Continuous aggregate refresh
- Chunk management

```sql
-- View all scheduled jobs:
SELECT * FROM timescaledb_information.jobs;

-- View job execution history:
SELECT * FROM timescaledb_information.job_stats;

-- Tune the number of background workers:
-- In postgresql.conf:
timescaledb.max_background_workers = 8     # Default varies by version
-- This caps how many policies can run in parallel.
-- If you have many hypertables with policies, increase this.
```

### When Background Workers Cause Problems

1. **Too many concurrent compression jobs**: Compression is CPU+I/O intensive. If 5 hypertables all try to compress simultaneously, they can saturate I/O.

```sql
-- Stagger job schedules:
SELECT alter_job(job_id, schedule_interval => INTERVAL '2 hours', next_start => '2024-01-01 01:00')
FROM timescaledb_information.jobs
WHERE proc_name = 'policy_compression' AND hypertable_name = 'metrics';
```

2. **CAgg refresh blocking ingest**: Continuous aggregate refresh reads from the raw hypertable. On a write-heavy table, this can cause lock contention.

```sql
-- Minimize contention by refreshing smaller windows more frequently:
SELECT add_continuous_aggregate_policy('metrics_hourly',
  start_offset => INTERVAL '2 hours',   -- Small window
  end_offset   => INTERVAL '5 minutes', -- Near-real-time
  schedule_interval => INTERVAL '5 minutes'
);
```

3. **Retention policy running during peak hours**: `drop_chunks` is fast but acquires locks briefly.

```sql
-- Schedule retention during off-peak:
SELECT alter_job(
  (SELECT job_id FROM timescaledb_information.jobs WHERE proc_name = 'policy_retention' AND hypertable_name = 'metrics'),
  schedule_interval => INTERVAL '1 day',
  next_start => '2024-01-01 03:00'  -- 3 AM
);
```

---

## 10. Multi-Node (Distributed Hypertables) — When NOT to Use

### The State of Multi-Node

TimescaleDB multi-node (distributed hypertables) was deprecated in 2.13. The recommended path forward is:

- **Single-node TimescaleDB** for most workloads (scales to billions of rows on modern hardware)
- **PostgreSQL logical replication** for read scaling
- **Citus** (now part of Azure) for true distributed PostgreSQL

### Why Single-Node Is Usually Enough

A single modern server (32 cores, 128 GB RAM, NVMe) with TimescaleDB can handle:
- **Ingest**: 500k-2M rows/sec (with COPY and batching)
- **Storage**: Petabyte-scale with compression (10-20x ratio)
- **Queries**: Sub-second on recent data, seconds on compressed historical data with good indexes and CAggs

Most teams that think they need multi-node actually need:
1. Better compression settings (reduce storage 10-20x)
2. Continuous aggregates (reduce query scope 100-1000x)
3. Proper retention policies (don't keep what you don't need)
4. Better indexes (stop scanning all chunks)

---

## 11. Monitoring TimescaleDB

### Essential Views

```sql
-- Chunk information (sizes, compression status):
SELECT
  hypertable_name,
  chunk_name,
  range_start, range_end,
  is_compressed,
  pg_size_pretty(before_compression_total_bytes) AS raw_size,
  pg_size_pretty(after_compression_total_bytes) AS compressed_size,
  CASE WHEN before_compression_total_bytes > 0
    THEN round(before_compression_total_bytes::numeric / after_compression_total_bytes, 1)
    ELSE NULL END AS ratio
FROM timescaledb_information.chunks
WHERE hypertable_name = 'metrics'
ORDER BY range_start DESC
LIMIT 20;

-- Hypertable size summary:
SELECT
  hypertable_name,
  pg_size_pretty(hypertable_size(format('%I.%I', hypertable_schema, hypertable_name)::regclass)) AS total_size,
  pg_size_pretty(
    hypertable_size(format('%I.%I', hypertable_schema, hypertable_name)::regclass) -
    pg_indexes_size(format('%I.%I', hypertable_schema, hypertable_name)::regclass)
  ) AS data_size,
  num_chunks
FROM timescaledb_information.hypertables;

-- Compression stats:
SELECT * FROM hypertable_compression_stats('metrics');

-- Job health:
SELECT
  j.hypertable_name,
  j.proc_name,
  js.last_run_started_at,
  js.last_successful_finish,
  js.last_run_status,
  js.total_runs,
  js.total_failures
FROM timescaledb_information.jobs j
JOIN timescaledb_information.job_stats js USING (job_id)
ORDER BY js.last_run_started_at DESC;
```

### Red Flags

| Signal | Meaning | Action |
|--------|---------|--------|
| Chunk count > 2000 | Planner overhead; slow query planning | Increase chunk interval or enable retention |
| Compression ratio < 3x | Wrong segmentby/orderby or highly random data | Review compression settings |
| CAgg refresh taking >10min | Refresh window too large or source data not indexed | Shrink refresh window, add index on time + segmentby columns |
| `last_run_status = 'Failed'` on any job | Policy failed (disk full, lock timeout, etc.) | Check `timescaledb_information.job_errors` for details |
| Buffer pool hit ratio <95% on recent chunks | Chunks too large for memory | Decrease chunk interval or increase `shared_buffers` |

---

## 12. Configuration Template

For a **32 GB RAM, NVMe SSD, IoT metrics workload** (100k rows/sec, 50 devices):

```ini
# === PostgreSQL base settings ===
shared_buffers = 8GB
work_mem = 64MB
maintenance_work_mem = 2GB
effective_cache_size = 24GB
wal_buffers = 64MB
huge_pages = try

max_wal_size = 8GB
min_wal_size = 2GB
checkpoint_timeout = 15min
checkpoint_completion_target = 0.9
wal_compression = lz4

random_page_cost = 1.1
effective_io_concurrency = 200
default_statistics_target = 200

max_parallel_workers_per_gather = 4
max_parallel_workers = 8
max_worker_processes = 24       # PG workers + TimescaleDB background workers

autovacuum_max_workers = 6
autovacuum_naptime = 15s
autovacuum_vacuum_cost_delay = 2ms
autovacuum_vacuum_cost_limit = 800

log_min_duration_statement = 250
log_checkpoints = on

shared_preload_libraries = 'timescaledb'

# === TimescaleDB settings ===
timescaledb.max_background_workers = 8
timescaledb.last_tuned = '2024-01-01T00:00:00Z'
timescaledb.last_tuned_version = '0.1.0'
```

```sql
-- Hypertable setup:
SELECT create_hypertable('metrics', by_range('time', INTERVAL '1 day'));

-- Compression:
ALTER TABLE metrics SET (
  timescaledb.compress,
  timescaledb.compress_segmentby = 'device_id',
  timescaledb.compress_orderby = 'time DESC'
);
SELECT add_compression_policy('metrics', compress_after => INTERVAL '7 days');

-- Retention:
SELECT add_retention_policy('metrics', drop_after => INTERVAL '90 days');

-- Continuous aggregate:
CREATE MATERIALIZED VIEW metrics_hourly
WITH (timescaledb.continuous) AS
SELECT time_bucket('1 hour', time) AS bucket, device_id,
       avg(value), min(value), max(value), count(*)
FROM metrics GROUP BY bucket, device_id;

SELECT add_continuous_aggregate_policy('metrics_hourly',
  start_offset => INTERVAL '3 days',
  end_offset => INTERVAL '5 minutes',
  schedule_interval => INTERVAL '5 minutes'
);
```
