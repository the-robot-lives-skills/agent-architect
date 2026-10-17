# Data Import & Export

> Bulk data in and out of the product — a screen genre with well-known solutions that most teams reinvent badly, one row-count off, one missing error file at a time.

## Table of Contents

- [1. The Import Pipeline](#1-the-import-pipeline)
- [2. File Upload](#2-file-upload)
- [3. Format Detection](#3-format-detection)
- [4. Column Mapping](#4-column-mapping)
- [5. Validation Preview](#5-validation-preview)
- [6. The Partial-Failure Decision](#6-the-partial-failure-decision)
- [7. Dry-Run & Commit Summary](#7-dry-run--commit-summary)
- [8. Long-Running Commit](#8-long-running-commit)
- [9. The Result Report](#9-the-result-report)
- [10. Idempotency & Duplicate Handling](#10-idempotency--duplicate-handling)
- [11. Undo an Import](#11-undo-an-import)
- [12. Export Design](#12-export-design)
- [13. Scheduled Exports & API/Webhook](#13-scheduled-exports--apiwebhook)
- [14. Accessibility](#14-accessibility)
- [15. Import/Export Coverage Checklist](#15-importexport-coverage-checklist)
- [References](#references)

---

## 1. The Import Pipeline

### 1.1 Treat Import as a Wizard With Named Stages

An import is not "upload a file, see a toast." It is a multi-stage wizard, and every
stage needs a name the user can see, because every stage is also a place things go
wrong, and "something went wrong" is not debuggable across seven silent steps.

```
┌──────────┐   ┌───────────┐   ┌─────────┐   ┌────────────┐   ┌──────────┐   ┌────────┐   ┌────────┐
│  Upload  │──▶│  Parse &  │──▶│ Column  │──▶│ Validation │──▶│ Dry-Run  │──▶│ Commit │──▶│ Result │
│          │   │  Detect   │   │ Mapping │   │  Preview   │   │ Summary  │   │ (job)  │   │ Report │
└──────────┘   └───────────┘   └─────────┘   └────────────┘   └──────────┘   └────────┘   └────────┘
   file            delimiter,      source→       row-level        "will          async       success/
   selected        encoding,       target         errors,          create X,      job with    fail counts,
   or dropped      headers,        fields,        grouped by       update Y,      progress    downloadable
                   date format     confidence      rule            skip Z"                     error CSV
```

Rules that apply to the pipeline as a whole:

- **Every stage is a route or a URL fragment, not just component state.** A user who
  reloads mid-wizard, or whose tab crashes during a 40k-row validation pass, should
  land back near where they left off rather than re-uploading a 40 MB file.
- **Back is always available** except during the commit stage itself (§8) — going
  back after clicking "Import" would leave the user unsure whether the job already
  started.
- **The stage list is visible**, not just implied by the current screen (a numbered
  stepper — see [forms.md §7](./forms.md#7-wizard-vs-long-page-vs-progressive-disclosure)
  for the general wizard-stepper pattern this specializes). Import wizards are
  usually infrequent tasks, so the user needs the map, not just the current step.
- **Nothing is written until Commit.** Parse, detect, map, and validate all run
  against an in-memory or staged representation of the file. This is what makes
  Back safe and what makes the dry-run summary (§7) trustworthy — it describes
  exactly what Commit will do because Commit has not done anything yet.

### 1.2 Per-Stage Rules at a Glance

| Stage | User can | System must | Failure here looks like |
|---|---|---|---|
| Upload | Drag-drop or browse, cancel mid-transfer | State format/size limits before the drop, show progress | Silent hang past the point a large file should finish |
| Parse & Detect | Confirm or override detected settings | Never guess ambiguous settings silently (§3.3) | Wrong delimiter/date format applied with no way to know until row 4,000 |
| Column Mapping | Adjust auto-matches, mark columns to ignore, save a template | Show confidence per match, block on unmapped required fields | Auto-mapped "Name" → "Company Name" silently, no way to see it happened |
| Validation Preview | See the first N rows as they will land, review error summary | Group errors by rule, show pass/fail counts before commit | Only a single row-by-row error list with no aggregate view |
| Dry-Run Summary | Choose the partial-failure strategy (§6) | State exact create/update/skip counts | A vague "ready to import" with no numbers |
| Commit | Leave the page safely, get notified | Run as a background job past a few seconds (§8) | A blocking spinner that dies if the tab closes |
| Result Report | Download the error CSV, undo the batch | Persist a batch id and a downloadable report indefinitely | The only record of what happened is a toast that already disappeared |

---

## 2. File Upload

### 2.1 Drop Zone + Browse Fallback

Every upload surface offers **both** a drag-and-drop target and an explicit "Browse
files" button inside it — never drag-and-drop alone. Drag-and-drop is undiscoverable
for a meaningful share of users (especially on first use, and universally on
touch/mobile, where there is no drag source), and it is untestable by keyboard.

```
┌───────────────────────────────────────────────┐
│                                                 │
│              ⬆  Drag a file here                │
│              or  [ Browse files ]              │
│                                                 │
│   Accepted: .csv, .xlsx  ·  Max 50 MB           │
│   Need a template?  Download sample CSV         │
│                                                 │
└───────────────────────────────────────────────┘
```

- **State the accepted formats and size limit inside the drop zone, before any
  attempt to upload** — not in a error toast after a rejected file. "Accepted:
  .csv, .xlsx · Max 50 MB" costs one line and prevents the single most common
  failed-upload support ticket.
- Provide a **downloadable sample/template file** next to the drop zone whenever the
  target schema is nontrivial (more than ~5 required columns). This does more for
  successful first imports than any amount of in-app copy.
- Reject invalid file types **at the browser file picker** (`accept=".csv,.xlsx"`)
  as a first line of defense, but always re-validate server-side — the `accept`
  attribute is a hint, not a security boundary, and a renamed file will pass it.

### 2.2 Progress, Cancel, and Resumability

| File size / transfer time | Treatment |
|---|---|
| Small (< ~5 MB, uploads in a couple seconds) | A brief indeterminate spinner is sufficient; a full progress bar is overkill motion for a sub-second action |
| Medium (uploads in seconds to low tens of seconds) | Determinate progress bar with percentage, plus a visible Cancel |
| Large (chunked upload, could take minutes on a slow connection) | Chunked/resumable upload (e.g., tus, S3 multipart) so a dropped connection resumes from the last completed chunk, not from byte zero |

- **Cancel must actually abort the network transfer**, not just hide the progress
  UI — an "canceled" upload that keeps consuming the user's bandwidth and server
  processing time in the background is a correctness bug, not a UX nit.
- For chunked uploads, persist upload state (file hash + completed chunk list) so a
  refreshed tab can resume rather than restart. This matters in proportion to file
  size: a 500 MB export-of-a-competitor's-data CSV on hotel wifi is exactly the case
  that needs it, and exactly the case most likely to drop.

**Do:**
- Show accepted formats and the size limit before the user picks a file.
- Make Cancel abort the actual transfer.
- Offer a template/sample file for any schema with more than a handful of required columns.

**Don't:**
- Discover the size limit via a rejected-upload error after a two-minute transfer.
- Rely on drag-and-drop as the only affordance.
- Trust the client-side `accept` filter as validation.

---

## 3. Format Detection

Once a file lands, the system infers the properties needed to parse it. The core
rule for this whole section: **detect confidently-inferable properties silently,
and ask about genuinely ambiguous ones explicitly.** The two get confused constantly,
and confusing them is where corrupted imports come from.

### 3.1 What's Safe to Auto-Detect

| Property | Detection method | Confidence |
|---|---|---|
| Delimiter (`,` / `;` / tab) | Sample the first ~100 lines, pick the delimiter with the most consistent column count | High — show it but don't require confirmation unless detection was ambiguous (tied candidates) |
| Header row presence | Check whether row 1's values are non-numeric/non-date while rows 2+ are typed data | Medium-high — show the detected header row highlighted, let the user toggle "First row is headers" |
| Character encoding | Byte-order-mark (BOM) sniffing for UTF-8/UTF-16; fall back to UTF-8, then Latin-1 (Windows-1252) heuristics on decode failure | Medium — these are the two real-world cases (a UTF-8 BOM from Excel-on-Windows exports, and Latin-1 from older systems with accented characters); silently mis-decoding either turns "café" into "cafÃ©" or a `�` replacement character throughout the preview |

### 3.2 What Must Be Asked, Never Guessed

**Date format ambiguity (`01/02/2026`) is the canonical case that must be a question,
not a guess.** `01/02/2026` is January 2nd under MM/DD/YYYY and February 1st under
DD/MM/YYYY, and both are common enough that guessing wrong silently reassigns real
dates on real records — an invoice due date shifted by a month is a customer-facing
incident, not a cosmetic glitch.

The rule: **if the file contains at least one row where the first two date
components could not resolve unambiguously to either format (e.g., every value is
≤ 12 in both positions), the system cannot self-resolve it and must ask.** Present
the actual detected sample values, not an abstract format picker:

```
We found dates like: 03/04/2026, 11/06/2026, 07/01/2026

Which format are these in?
  ○ Month/Day/Year  (03/04/2026 = April 3, 2026)
  ○ Day/Month/Year  (03/04/2026 = March 4, 2026)
  ○ Let me pick a different column — this isn't a date
```

If even one row in the sample has a first component > 12 (e.g., `25/03/2026`), the
format is no longer ambiguous — DD/MM/YYYY is the only legal reading — and the
system should auto-resolve it and simply state what it inferred, with an easy
override, rather than asking a question with only one correct answer.

The same principle — silent when unambiguous, asked when not — applies to:
- **Number formats** (`1.234,56` European vs `1,234.56` US thousands/decimal separators).
- **Boolean encodings** in a column that mixes `Y/N`, `TRUE/FALSE`, `1/0` — ask the
  user to confirm the mapping once ("we'll treat `Y` as true") rather than inferring
  per-row and risking an inconsistent read.

### 3.3 Showing the Detected Settings

Always render a small, editable settings summary above the raw preview, so the user
sees — and can correct — every inference in one place before moving to column
mapping:

```
Delimiter: Comma          [change]
Encoding:  UTF-8 (BOM)    [change]
Headers:   Row 1          [change]
Rows:      4,812 detected
```

**Do:**
- Ask explicitly whenever a date/number format is genuinely ambiguous in the sample.
- Show the raw detected values in the question, not an abstract format name alone.
- Surface every inferred setting as an editable summary before mapping.

**Don't:**
- Guess DD/MM vs MM/DD from locale alone and apply it silently.
- Bury encoding/delimiter overrides inside an "Advanced options" the user has to find after a failed parse.

---

## 4. Column Mapping

### 4.1 The Mapping Table

Column mapping is a two-list matching UI: source columns (from the file, in file
order) against target fields (from the destination schema). Auto-match by column
name similarity first, then let the user adjust.

```
Source column (file)          →   Target field                    Confidence
───────────────────────────────────────────────────────────────────────────
"Email Address"                →  [ Email             ▾ ]  ✓        High
"first_name"                   →  [ First name        ▾ ]  ✓        High
"Co."                          →  [ Company            ▾ ]  ~        Low — verify
"Phone"                        →  [ Phone number       ▾ ]  ✓        High
"Notes (internal)"             →  [ — Ignore this column — ]         —
"Region Code"                  →  [ — Create new field — ]           —

Required fields not yet mapped:  Email ✓  ·  Last name ✗
```

- **Auto-match by normalized name similarity** (case/whitespace/punctuation
  insensitive, common synonym table: "Co." ↔ "Company", "DOB" ↔ "Date of birth") and
  show a **confidence indicator** per match — High/Medium/Low, or a numeric score if
  the audience is technical. Low-confidence matches should visually stand out
  (amber, not red — it's a suggestion to check, not an error) rather than being
  presented with the same certainty as an exact-name match.
- **Every source column appears in the list, including unmapped ones**, with an
  explicit choice: map to an existing field, **Ignore** (data is dropped, and the
  dry-run summary in §7 should say how many columns are being ignored), or **Create
  new field** (only where the destination schema supports it). Never silently drop
  a column the user didn't get to see.
- **Required-field enforcement blocks progression**, not commit: the Next/Continue
  button to Validation Preview is disabled and names exactly which required target
  fields still lack a source ("Last name" above), rather than letting the user
  proceed and discovering the gap only after a slow validation pass.

### 4.2 Reusable Mapping Templates

For any import a customer will repeat (recurring supplier catalogs, monthly payroll
files, CRM syncs), **let the user save the current mapping as a named template** and
select it on the next import of the same file shape. This is a small feature that
converts a five-minute mapping chore into a two-click "same as last time," and it is
the difference between an import feature power users tolerate and one they actually
like.

- Templates should re-validate against the new file's actual headers on selection —
  a template built last quarter against a file that has since added a column should
  surface the new column as unmapped, not silently ignore it.
- Store templates per-source (an org may import from more than one supplier, each
  with a stable-but-different column layout) rather than one global template.

```tsx
// Mapping row: one source column against the target-field picker.
type MappingRowProps = {
  sourceColumn: string;
  sampleValues: string[]; // first 2-3 raw values, shown for context
  targetField: string | "ignore" | "create-new";
  confidence: "high" | "medium" | "low" | null;
  targetOptions: { value: string; label: string; required: boolean }[];
  onChange: (target: string) => void;
};

export function MappingRow({
  sourceColumn, sampleValues, targetField, confidence, targetOptions, onChange,
}: MappingRowProps) {
  return (
    <tr className={`mapping-row mapping-row--${confidence ?? "none"}`}>
      <td>
        <div className="mapping-row__source">{sourceColumn}</div>
        <div className="mapping-row__sample">{sampleValues.join(", ")}</div>
      </td>
      <td>
        <select value={targetField} onChange={(e) => onChange(e.target.value)}>
          <option value="ignore">— Ignore this column —</option>
          <option value="create-new">— Create new field —</option>
          {targetOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}{o.required ? " *" : ""}
            </option>
          ))}
        </select>
      </td>
      <td className="mapping-row__confidence">
        {confidence === "high" && "✓ High"}
        {confidence === "medium" && "~ Medium"}
        {confidence === "low" && "~ Low — verify"}
      </td>
    </tr>
  );
}
```

```css
.mapping-row--low td { background: var(--color-warning-subtle, #fff8e6); }
.mapping-row__sample { font-size: 12px; color: var(--color-text-muted); }
.mapping-row__confidence { font-size: 12px; white-space: nowrap; }
```

**Do:**
- List every source column, including the ones that will be ignored.
- Show a confidence signal on auto-matches and let the user save the mapping as a template.
- Block progression on unmapped required fields with a named list of what's missing.

**Don't:**
- Auto-map silently at low confidence with no visual distinction from a certain match.
- Drop unrecognized columns without ever showing them to the user.
- Force a mapping template to be redone from scratch when only one new column was added.

---

## 5. Validation Preview

### 5.1 Show the Landing Data, Not Just the Raw File

The validation preview renders the **first N rows (typically 20-50) as they will
land after mapping and type coercion** — not the raw file contents. This is the
first moment the user sees their data transformed, and it is where format mistakes
(a date parsed wrong, a currency string that didn't strip its `$`) become visible
before 4,000 rows commit the same mistake.

```
Row   Email                 First name   Last name   Signup date    Status
1     jane@acme.com         Jane         Doe         2026-04-03      ✓
2     bad-email              Sam          Ortiz       2026-04-03      ✗  Email: invalid format
3     kim@acme.com          Kim                       2026-04-04      ✗  Last name: required, missing
4     lee@acme.com          Lee          Park        2026-13-01      ✗  Signup date: month 13 is invalid
...
```

- **Per-cell error markers** live on the offending cell, not just a row-level flag —
  a row can fail for one reason while every other cell is fine, and the user
  correcting it inline (where inline fixing is supported, see §6) needs to know
  exactly which cell.
- **An error summary grouped by rule, not by row**, sits above or beside the table:

```
Errors found (grouped by rule):
  Invalid email format ............ 42 rows
  Missing required: Last name ..... 8 rows
  Invalid date (out of range) ..... 3 rows

  4,759 rows will succeed  ·  53 rows have errors  ·  4,812 total
```

  Grouping by rule is the more actionable view for a bulk import: "42 rows have a
  bad email" tells the user where to look in the source file (probably one bad
  export column) in a way that a 53-item row-by-row list does not.
- **State the succeed/fail counts prominently and before the user commits to a
  strategy** in §6 — the partial-failure decision is meaningless without the
  numbers behind it.

**Do:**
- Preview the coerced/mapped data, not the raw file.
- Group the error summary by rule with counts.
- Show exact succeed/fail row counts before asking how to handle failures.

**Don't:**
- Show only a total error count with no breakdown.
- Validate only a sample and silently apply the same rules to the full file without saying so — state whether the preview covers all rows or a sample, and if a sample, validate the full set before commit regardless.

---

## 6. The Partial-Failure Decision

**When some rows pass and some fail, the handling strategy is an explicit user
choice — never a silent default.** This is the single highest-leverage rule in this
document: an importer that silently skips bad rows produces a report that looks
successful and a dataset that is quietly incomplete, discovered weeks later when
someone asks where 53 customers went.

| Strategy | What happens | Best for |
|---|---|---|
| **All-or-nothing** | If any row fails validation, nothing commits | Small files, financial/compliance data where a partial state is worse than no import |
| **Skip bad rows** | Valid rows commit; failed rows are excluded and fully itemized in the result report (§9) | Large files where one bad supplier row shouldn't block 4,000 good ones |
| **Fix inline, then commit** | The user corrects failing cells directly in the validation preview grid, re-validates, then commits a fully clean set | Files with a small, correctable number of errors (roughly under a few dozen) where round-tripping to the source system is slower than fixing in-app |

Present the choice at the dry-run stage with the actual numbers substituted in, not
generic labels:

```
53 of 4,812 rows have errors. How should we proceed?

  ○ Stop — import nothing until all 53 rows are fixed
  ○ Import the 4,759 valid rows now, skip the 53 (you'll get a report to fix and re-import them)
  ○ Fix the 53 rows here, then import all 4,812
```

Never make "skip bad rows" the pre-selected default — require an active choice, and
remember the user's last choice as a suggested (not silently applied) default on
their *next* import of the same template, since a recurring supplier feed with the
same three chronically-malformed rows is a real pattern worth respecting without
removing the checkpoint.

---

## 7. Dry-Run & Commit Summary

Before anything writes, state **exactly what Commit will do**, using verbs and
counts, not vague reassurance:

```
Ready to import 4,812 rows using mapping "Supplier CSV — standard".

  Will create:   412 new records
  Will update:    88 existing records (matched by Email)
  Will skip:      12 records (unchanged — identical to existing data)
  Errors:          0  (strategy: skip bad rows, applied above)

  [ Back ]                                          [ Commit import ]
```

- The create/update/skip breakdown requires the **match key** decision from §10 to
  already be resolved — the dry-run is where duplicate/update logic becomes visible
  to the user for the first time, and is the last safe point to change the match key
  before it's applied to real records.
- If the strategy chosen in §6 was "skip bad rows," the skipped count and a link to
  preview them stays visible on this screen, not just in the eventual result report
  — the user commits with full knowledge of what's being left out.
- The Commit button's label states the action plainly ("Commit import," not a bare
  "Continue" or "Finish") — see the destructive/high-consequence action language in
  [forms.md §9.1](./forms.md#91-confirm-dialog-copy-formula), though a well-scoped,
  reversible import (§11) does not need a full confirm-dialog interruption on top of
  this summary screen — the summary *is* the confirmation.

---

## 8. Long-Running Commit

Any commit that could plausibly run past a few seconds — which is most imports over
a few hundred rows once side effects (validation re-checks, related-record creation,
webhook fan-out) are counted — runs as a **background job**, following the
long-running-work pattern in [states.md §8](./states.md#8-long-running-work):

- **The page is safe to leave.** Navigating away, closing the tab, or losing the
  network connection does not cancel the job — it is server-side work tracked by a
  job id, not a client-side loop tied to an open connection.
- **Progress is shown against the known total** ("1,204 / 4,812 rows processed"),
  not an indeterminate spinner, since the total row count is known from the moment
  the file was parsed.
- **Completion notifies the user** wherever they are — an in-app notification and,
  for imports the user is likely to have navigated away from, an email — linking
  directly to the result report. See [notifications.md](./notifications.md) for the
  notification-channel and timing rules this reuses.
- A **cancel-in-progress** control is worth building whenever partial commits are
  meaningful to stop early (e.g., a runaway job discovered to be using the wrong
  mapping) — canceling mid-commit should clearly state how many rows already
  landed, since a cancel is not a rollback (see §11 for the actual undo mechanism).

---

## 9. The Result Report

**The downloadable error report is the single most valuable artifact in the entire
import feature, and it is the piece most often left out.** Once a commit finishes:

```
Import complete: 4,800 succeeded, 12 skipped, 0 failed.

  [ Download error report (.csv) ]      [ View created records ]      [ Undo this import ]
```

- The error report is **the user's original rows plus one added `reason` column** —
  not a generic error code, not a link back into the app, but the literal source
  data the user can re-edit in the tool they already used to build the file, fix,
  and re-upload:

```csv
email,first_name,last_name,signup_date,reason
bad-email,Sam,Ortiz,2026-04-03,"Email: invalid format"
kim@acme.com,Kim,,2026-04-04,"Last name: required, missing"
```

- This closes the loop that "skip bad rows" (§6) opens: skipping without a usable
  error export just relocates the missing-53-customers problem from "silent" to
  "undocumented." With it, fixing and re-importing the failed rows is a five-minute
  task instead of a full re-audit of the original file.
- The result report, along with the batch id (§11) and a link to the error CSV,
  should remain accessible from an import-history list indefinitely, not just as a
  toast at commit time — someone will ask about an import from six weeks ago.

---

## 10. Idempotency & Duplicate Handling

### 10.1 Choosing the Match Key

Before any create/update decision can be made, the user chooses **which field(s)
identify "the same record"** across the import and the existing dataset — this is
the match key, and it must be an explicit step, not an assumption baked into the
importer:

```
How should we match rows to existing records?

  Match by:  [ Email                    ▾ ]

  If a match is found:      ○ Update the existing record   ○ Skip it   ○ Create a duplicate anyway
  If no match is found:                                      Create a new record
```

- Offer the fields most likely to be stable natural keys (email, external ID, SKU) —
  never default to matching by name alone, which collides constantly ("John Smith").
- **Show the match rate before commit** in the dry-run summary (§7) — "88 rows
  matched an existing record by Email" lets the user sanity-check the key choice
  itself before it's applied (an unexpectedly low or high match count is a strong
  signal the wrong field was picked).

### 10.2 Duplicate Handling Within the File Itself

Separately from matching against existing data, check for **duplicates within the
uploaded file** (two rows with the same email) and surface them at validation
preview time, not silently import the first or last occurrence — let the user
choose whether to keep the first, keep the last, or treat it as an error requiring
a manual decision.

---

## 11. Undo an Import

**Give every commit a batch id, and make "undo this import" a real, working button**
for a bounded time window after commit (24-72 hours is typical, longer for
low-volume/high-stakes imports).

Why this is worth building rather than deferred as a nice-to-have: an import is the
one write operation in most apps that touches hundreds or thousands of rows in a
single action, performed by a user who is often working from an unfamiliar or
messy source file. Mistakes here are common (wrong mapping, wrong file, wrong match
key) and the blast radius is large. A single confirm dialog before commit does not
protect against a mistake the user didn't know they were making at commit time — an
undo does, because it only needs to be understood *after* the mistake is visible.

- Tag every record created or updated by a commit with its batch id at write time —
  this is what makes undo a targeted, reliable delete/revert rather than a
  best-effort diff against a backup.
- Undo of an **update** must restore prior values, not delete the record — store the
  pre-update snapshot per row in the batch, not just the list of affected ids.
- State plainly what undo will do before it runs ("This will delete the 412 records
  created and restore the 88 records updated by this import, dated April 3."),
  following the confirm-dialog formula in
  [forms.md §9.1](./forms.md#91-confirm-dialog-copy-formula).

---

## 12. Export Design

### 12.1 Scope, Format, and Column Selection

Every export starts with three explicit choices, shown together, not defaulted
silently:

```
Export scope:    ○ Current view (243 rows, filtered by "Status: Active")   ○ All records (4,812 rows)
Format:          ○ CSV   ○ XLSX   ○ JSON
Columns:         [x] Email  [x] Name  [x] Status  [ ] Internal notes  [ ] Created by
                 Select all · Select none
```

- **Scope defaults to "current view"** when the user arrived via a filtered table —
  exporting "everything" when the user was looking at a 5% filtered slice is a
  common, confusing default that silently changes what "export" means from what the
  screen showed a moment ago. State the row count for both options so the choice is
  concrete, not abstract.
- **Format choice matters for downstream use**: CSV for spreadsheet/re-import
  round-trips, XLSX when formatting or multiple sheets matter, JSON for
  programmatic consumption. Don't force one format when the export's likely
  consumers clearly want another (an API-integrations page defaulting to CSV, when
  every consumer of that export is a script, adds a needless parse step).
- **Column selection respects the current schema, not a fixed export template** —
  and it must **respect field-level permissions**: a column the viewing user cannot
  see in the UI must not appear in their export options at all, not merely be
  excluded from the default selection. Exporting is not exempt from access control.

### 12.2 Async Generation for Large Exports

| Export size | Treatment |
|---|---|
| Small (fits comfortably in a browser download, generates in a couple seconds) | Synchronous — generate and trigger the download directly |
| Large (tens of thousands of rows, generation takes more than a few seconds) | Asynchronous background job — the user is notified when the file is ready, matching [states.md §8](./states.md#8-long-running-work) and the commit-notification pattern in §8 above |

- Async exports produce a **download-ready notification** (in-app and/or email) with
  a link, not a page the user has to keep open and poll.
- **Download links expire** (24-72 hours is typical) and are scoped to the
  requesting user's permissions at generation time — an export link should not
  become a durable, unauthenticated public URL to potentially sensitive data.
- The generated file **declares its own encoding and timezone** rather than leaving
  the consumer to guess: a UTF-8 BOM for spreadsheet compatibility with accented
  characters, and either UTC timestamps with an explicit `Z`/offset suffix, or the
  org's configured timezone stated in a header row/filename ("Exported in
  America/New_York, 2026-04-03 14:02"). An export with unlabeled local timestamps is
  a support ticket waiting to happen the first time it crosses a daylight-saving
  boundary or a second timezone.

### 12.3 PII and Permission Checks on Export

**Export is a data-exfiltration surface, and the access-control checks that gate a
field in the UI must be re-applied at export time, in the export-generation code
path — never assumed inherited from the screen the export button sits on.** A
common real-world bug class is a table that correctly hides a column from a
restricted role, paired with an export action that pulls all columns from the
underlying query unfiltered. Treat every export as its own authorization boundary.

- Log exports containing regulated PII (who exported what, when, and what scope) if
  the domain has any compliance surface (health, financial, EU personal data) —
  this is frequently a hard requirement, not a nice-to-have.
- Where the domain warrants it, require re-authentication or a permission check
  specifically for bulk export, separate from the read permission that lets a user
  view one record at a time — viewing one customer's email and exporting 40,000
  customers' emails are different risk levels even under the same nominal
  permission.

---

## 13. Scheduled Exports & API/Webhook

- **Recurring exports** (daily/weekly file drops to an email or an external
  location) are a natural extension once ad-hoc export exists — reuse the same
  scope/format/column configuration, add a schedule and a delivery target, and show
  the next run time and a history of past runs (with the same expiring-link
  behavior as §12.2) so the user can verify a recurring job is actually landing.
- **An API endpoint or webhook is the export of last resort** for integration-heavy
  customers who need data continuously rather than as a periodic file drop. It does
  not replace the file-based export UI (most users never touch an API) but should
  exist alongside it once the product has enough integration-minded customers
  asking for "can I just get this in real time" — offering it prevents those users
  from resorting to screen-scraping the exported CSV on a cron job of their own.

---

## 14. Accessibility

| Requirement | How |
|---|---|
| Drop zone is keyboard-operable | The zone is (or contains) a real `<button>`/`<input type="file">` reachable by Tab, not a `div` with only a `drop` handler |
| Upload progress is announced | A polite live region reports percentage milestones (25/50/75/100), not just a visual bar |
| Mapping table is a real table | Use `<table>` semantics (or ARIA grid roles if a custom widget) so screen reader users get row/column context per source-to-target pair |
| Per-cell validation errors | Associate each errored cell with its message via `aria-describedby`, consistent with the field-error pattern in [forms.md §12](./forms.md#12-accessibility) |
| Error summary announcement | The grouped error summary (§5.1) uses `role="alert"` or `aria-live="polite"` depending on whether it appears on user action (assertive) or async validation completion (polite) |
| Long-running job status | `aria-busy` on the progress region while running; focus moves to the completion summary heading when the job finishes, matching [states.md §10](./states.md#10-accessibility-of-state-changes) |
| Downloadable reports | The error CSV and export files are reachable via a real link/button with a descriptive accessible name ("Download error report, CSV, 53 rows"), not an icon-only control |

---

## 15. Import/Export Coverage Checklist

- [ ] Import is a named-stage wizard (Upload → Parse & Detect → Mapping → Validation → Dry-Run → Commit → Result), each stage addressable and resumable
- [ ] Upload states accepted formats and the size limit before any attempt, not after a rejection
- [ ] Upload offers drag-drop and a keyboard-reachable browse fallback, with real cancel and, for large files, resumable chunking
- [ ] Delimiter, encoding (UTF-8 BOM and Latin-1 covered), and header row are auto-detected and shown, not hidden
- [ ] Ambiguous date/number formats are asked explicitly with sample values, never guessed from locale
- [ ] Column mapping shows every source column including unmapped ones, with an ignore/create choice
- [ ] Auto-matches show a confidence indicator; mappings can be saved as a reusable template
- [ ] Required-field mapping gaps block progression with a named list of what's missing
- [ ] Validation preview shows coerced landing data, per-cell errors, and an error summary grouped by rule with counts
- [ ] The all-or-nothing / skip-bad-rows / fix-inline choice is explicit, never a silent default
- [ ] Dry-run states exact create/update/skip counts before commit
- [ ] Commits over a few seconds run as a background job; the page is safe to leave; completion notifies the user
- [ ] Every commit produces a downloadable error CSV containing original rows plus a reason column
- [ ] A match key is chosen explicitly, with the match rate shown before commit
- [ ] In-file duplicates are surfaced at validation time with an explicit keep-first/keep-last/flag choice
- [ ] Every commit gets a batch id and a working undo for a stated time window
- [ ] Export offers explicit scope (current view vs all, with row counts), format, and column selection
- [ ] Export column options respect field-level permissions; bulk export is its own authorization boundary
- [ ] Large exports generate asynchronously with a download-ready notification and an expiring link
- [ ] Exported files declare their encoding and timezone
- [ ] Recurring exports and an API/webhook path exist for integration-heavy use once ad-hoc export is solid
- [ ] Drop zones, mapping tables, and progress/error regions are keyboard-operable and properly announced

---

## References

- [../patterns/components.md](../patterns/components.md) — file-drop, progress bar, and table primitives
- [../patterns/interaction.md](../patterns/interaction.md) — timing for upload progress and async job polling
- [../patterns/accessibility.md](../patterns/accessibility.md) — live regions, focus management for async completion
- [../patterns/layout.md](../patterns/layout.md) — wizard step layout, dense mapping-table layout
- [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) — scoring import/export flows in a design review
- [./index.md](./index.md) — application UI file map and design sequence
- [./forms.md](./forms.md) — wizard stepper pattern, confirm-dialog copy formula, save-model conventions this reuses
- [./states.md](./states.md) — long-running work, background jobs, error-state copy rules
- [./data-display.md](./data-display.md) — the tables that imports land into and exports are drawn from
- [./overlays.md](./overlays.md) — where mapping/validation steps live when hosted in a drawer vs a full page
- [./dashboards.md](./dashboards.md) — exporting filtered widget/report data
- [./onboarding-and-settings.md](./onboarding-and-settings.md) — where recurring export schedules and API keys are configured
- [./notifications.md](./notifications.md) — commit-complete and export-ready notification channels and timing
- [./billing-and-usage.md](./billing-and-usage.md) — export scope checks alongside plan-based data limits
- [./elegance-playbook.md](./elegance-playbook.md) — restraint in wizard chrome and empty/loading states along the pipeline
- [./exemplars.md](./exemplars.md) — reference implementations of import wizards and export configuration worth studying

---

*Version: 0.1.0*
