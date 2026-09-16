# s6 — Write handoff notes — assignments and cross-post map

Produce `content/handoff-notes.md`: the operational bridge from this plan to drafting
and release work. **This plan publishes nothing** — the handoff notes are where the
publishing work is handed off, and the file must say so explicitly.

## Required shape

```markdown
Scope: planning handoff only — this run published nothing; drafting, scheduling, and
publishing are downstream work.

## Assignments
- Topic: <exact calendar title> — Owner: <name/role> — Due: <date> — Effort: <hours>

## Cross-post map
- <exact calendar title>: primary <platform> on <date>; syndicate to <platform(s)>
  <timing, e.g. +2 days, next weekly digest>

## Notes
- <series/pillar observations, sequencing constraints, anything the drafting pass needs>
```

The m5 gate greps one `- Topic: <title>` assignment line per calendar slot (at least
cadence x horizon) and a leading `^Scope:` line — keep both verbatim, and keep titles
**exactly** matching the calendar (s7 cross-checks them; s6 runs before s7, so a title
drift here is caught one step later — fix it at the source).

## Procedure

1. One assignment per slot. Owner can be a person or a role ("founder", "writing
   rotation"); Due dates should precede the publish date by review headroom.
2. Build the cross-post map from the calendar's Channel(s) cells: primary platform gets
   the publish date, syndication targets get their offsets (content-generator's
   cross-posting schedule is the reference when present).
3. Add sequencing notes: series that must draft in order, timely pieces with hard
   windows, anything that constrains the drafting pass.

## Anti-patterns

- Publishing, scheduling queue pushes, or CMS drafts from this step — out of scope by
  design; the Scope line is the audit trail that this run stopped at planning.
- Assignments without dates — "soon" is not a Due date.
- Cross-post map duplicating the calendar instead of extending it (offsets and ordering
  are the new information here).

## Fallback

No skill is loaded for this step; the shape above is the whole contract. If
content-generator's cross-posting templates are available they refine timing, but their
absence costs nothing structural.
