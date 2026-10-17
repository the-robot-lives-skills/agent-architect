# Print & Reports

> The output surface nobody designs until an invoice looks broken in a customer's hands — every business app eventually needs a printable record, and screen-first CSS does not survive contact with paper.

## Table of Contents

- [1. When Print Matters](#1-when-print-matters)
- [2. Choosing the Mechanism](#2-choosing-the-mechanism)
- [3. Print Stylesheet Fundamentals](#3-print-stylesheet-fundamentals)
- [4. Pagination Control](#4-pagination-control)
- [5. Links in Print](#5-links-in-print)
- [6. Page Furniture](#6-page-furniture)
- [7. Data Fidelity](#7-data-fidelity)
- [8. Charts in Print](#8-charts-in-print)
- [9. PDF-Specific Concerns](#9-pdf-specific-concerns)
- [10. Email-Delivered Reports](#10-email-delivered-reports)
- [11. Localization of Reports](#11-localization-of-reports)
- [12. Checklist & Starter CSS](#12-checklist--starter-css)
- [References](#references)

---

## 1. When Print Matters

Print is not a legacy concern — it is the format a document takes the moment it leaves the app and enters a filing cabinet, an accountant's inbox, a courtroom, or a board packet. Design for it deliberately for:

| Document | Why print/PDF is load-bearing |
|---|---|
| Invoices & receipts | Legal proof of transaction; often required by the counterparty's own AP system |
| Statements (account, billing) | Archival record; frequently printed for reconciliation |
| Work orders & packing slips | Physically travel with goods or a technician — printed by necessity, not preference |
| Contracts & agreements | Signature workflows still often print-sign-scan; must paginate cleanly for physical signing |
| Compliance & audit records | Regulator or auditor requires a fixed, timestamped, immutable rendering |
| Board / exec reports | Printed for a meeting, annotated by hand, archived in board minutes |

If a document's job is to be handed to someone outside your app, or kept as a record after the app forgets it, it needs a designed print or PDF path — not a "Ctrl+P and hope" fallback.

---

## 2. Choosing the Mechanism

| Factor | Browser print CSS | Server-generated PDF | Dedicated report builder |
|---|---|---|---|
| Visual fidelity | Depends on the browser's print engine; small cross-browser drift | High — one rendering engine, fully controlled | High, plus drag-and-drop layout for non-engineers |
| Pagination control | Good with modern `break-*` properties, but engine-dependent | Best — headless browser or a layout engine gives exact control | Best, with a WYSIWYG page model |
| Font embedding | Relies on the browser; web fonts usually honored | Full control; guarantee exact glyphs | Full control |
| Headers/footers, page N of M | Limited (`@page` margin boxes have partial, inconsistent support) | Full control (script-generated, deterministic) | Built in |
| Charts | Screen chart libraries often print poorly (canvas clipping, missing legends) | Rasterize server-side or use a print-specific chart render | Built-in print-safe chart rendering |
| Effort to build | Low — CSS on an existing page | Medium — a render pipeline (headless Chromium, wkhtmltopdf, or a PDF library) | High — licensing or building the builder itself |
| Cost | Free (uses the browser the user already has) | Infra cost (render workers) but no licensing | Often a paid product or significant build investment |
| Best for | Simple, single-page documents users print occasionally (an order summary) | Anything needing guaranteed fidelity, archival, or emailing (invoices, statements, compliance) | Recurring, user-configurable, multi-report programs (BI-style reporting) |

**Decision rule:** if the document must be identical every time it's regenerated (an invoice reprinted a year later must match the original), use server-generated PDF — a browser's print rendering is not guaranteed deterministic across browser versions. Reserve browser print CSS for ephemeral, user-triggered printing of a page that isn't itself an archival record (e.g., "print this dashboard view for a meeting").

---

## 3. Print Stylesheet Fundamentals

```css
@media print {
  /* base rules — see §12 for the full starter block */
}

@page {
  size: letter; /* or A4 — pick per primary audience locale, see §11 */
  margin: 0.75in;
}
```

### 3.1 What to hide

Every piece of interactive chrome that has no meaning on paper: navigation, sidebars, filter bars, action buttons, tooltips, toasts, the app shell entirely. A printed invoice should contain the invoice, not the app it was viewed in.

```css
@media print {
  .app-shell__nav,
  .app-shell__topbar,
  .toolbar,
  .filter-bar,
  [data-print-hide],
  button:not([data-print-keep]) {
    display: none !important;
  }
}
```

### 3.2 What to expand

Anything collapsed for screen density must expand for the printed record — a truncated cell, a collapsed accordion section, a "show more" list, or a tab that hides other tabs' content. A printed report with `…` where a full value belongs is a bug, not a stylistic choice; paper has no hover state to reveal the rest.

```css
@media print {
  .truncate { white-space: normal !important; overflow: visible !important; text-overflow: clip !important; }
  [data-collapsed] { display: block !important; } /* force-expand collapsed sections */
  .tabs__panel { display: block !important; }      /* all tab panels render, not just the active one */
}
```

### 3.3 Force light mode, remove dark backgrounds

Print must never emit a dark-mode theme — dark backgrounds waste ink/toner, and by default **browsers do not print background colors or images at all** (`background-color`/`background-image` are dropped unless the user opts into "print backgrounds"). Design print styles assuming backgrounds are off:

```css
@media print {
  :root { color-scheme: light; }
  body { background: #fff !important; color: #000 !important; }

  /* Don't rely on a background fill to communicate a boundary or status —
     it may not print. Replace with a border. */
  .card { background: none !important; border: 1px solid #ccc; }
  .badge--success { background: none !important; border: 1px solid #2a7a3b; color: #1c5228; }
}
```

If a background genuinely must print (a colored status swatch that carries meaning), force it with `print-color-adjust: exact` (and the legacy `-webkit-print-color-adjust: exact`) — but treat this as the exception, not the default, since some viewers still ignore it and printers vary in ink cost tolerance.

---

## 4. Pagination Control

Rows, cards, and sections must not split across a page break in a way that orphans a heading or fragments a record.

```css
@media print {
  /* Keep each row/card intact — never split a single record across two pages. */
  tr, .report-card { break-inside: avoid; }

  /* Start a major section on a fresh page when it's substantial enough to deserve one. */
  .report-section--major { break-before: page; }

  /* Avoid a lone heading or single line stranded at the bottom/top of a page. */
  h2, h3 { orphans: 3; widows: 3; }

  /* Repeat the table header on every printed page. */
  thead { display: table-header-group; }
  tfoot { display: table-footer-group; }
}
```

- `break-inside: avoid` on a table **row** keeps that row from splitting mid-record; apply it to the row, not the whole table, or a long table can never paginate at all.
- `thead { display: table-header-group }` is what makes a multi-page table repeat its column headers on every page — without it, page 2 of a report is an unlabeled grid of numbers.
- Avoid producing a single trailing row alone on its own page: either force a `break-before` on the section so the split lands at a cleaner boundary, or accept the row and add a footer note ("continued") rather than silently leaving one row orphaned with no context.
- `orphans`/`widows` (both default to 2 in most browsers) prevent a paragraph or heading from leaving a single line stranded — set explicitly to 3 for report body text where a stranded line is especially jarring (a heading with its first line separated from its body onto the next page).

---

## 5. Links in Print

- **Print the destination URL, but only where it's actionable on paper** — a reference document, a public-facing PDF, or a contract citing an external policy. Use the generated-content pattern so no template change is needed per link:

```css
@media print {
  a[href^="http"]::after {
    content: " (" attr(href) ")";
    font-size: 0.85em;
    color: #555;
  }
}
```

- **Never** apply this to in-app navigation links — a "View project" link inside a printed report should not sprout `(https://app.example.com/projects/8f2c…)` after every occurrence; it adds noise for a URL the reader cannot follow anyway. Scope the rule to content links (`.report-body a`), not global `a` selectors, or exclude in-app links explicitly with `:not([data-internal-link])`.

---

## 6. Page Furniture

A printed or PDF report is often separated from its digital context the moment it's printed or forwarded — it must be self-identifying.

| Element | Why it's required |
|---|---|
| Running header/footer | Identifies the document on every page once pages are separated or shuffled |
| Page N of M | Confirms nothing is missing; required by many compliance/audit conventions |
| Generated-at timestamp, with timezone | States exactly when the data was current — without it, "as of" is ambiguous the moment it's read later |
| Account / tenant name | A report with no tenant identifier is unusable in any multi-account context (support, audit, a stack of printed invoices from different clients) |
| Document ID | A stable identifier support or audit can reference ("re: report #RPT-88214") without describing the report in prose |

```html
<footer class="report-footer">
  Acme Corp — Account #4821 · Generated 2026-09-05 14:32 UTC · Report RPT-88214 · Page <span class="page-num"></span> of <span class="page-count"></span>
</footer>
```

Browser-native `@page` margin boxes (`@bottom-center`, `@top-right`, etc.) have inconsistent support for dynamic "page N of M" counters across browsers — for anything that must be reliable, generate page furniture server-side as part of a PDF render pipeline (§9) rather than depending on `@page` counters in browser print.

---

## 7. Data Fidelity

**Show the report's own parameters on the report.** A report that states a total without stating the date range, filters, and currency it was computed under is not reproducible and cannot be trusted by anyone who receives it secondhand — put the applied filters, date range, and any exclusions in a visible header block, not just in the URL that generated it.

```
Report: Monthly Revenue Summary
Filters: Region = APAC · Status = Paid · Excludes refunds
Date range: 2026-08-01 – 2026-08-31 (Asia/Singapore)
Generated: 2026-09-05 14:32 UTC by keith.brings@noizu.com
```

- **Full precision vs. display rounding**: a printed report is a permanent record — decide deliberately whether cell values show display-rounded figures (`$1,234.5k`) or full precision, and if rounded, either state the rounding rule once in the footer or provide full precision in a data appendix. A total that doesn't match the visible sum of its rounded line items is a support ticket waiting to happen; either avoid the mismatch (sum before rounding) or label it ("figures may not sum due to rounding").
- Never silently exclude filtered-out or superseded records from a compliance/audit report without saying so on the document itself — an auditor reading the PDF has no other way to know a "voided" transaction was omitted.

---

## 8. Charts in Print

| Concern | Fix |
|---|---|
| Interactive tooltips are the only way to read a value | Direct-label the chart (value labels on bars/points) instead of relying on hover — print has no hover |
| Canvas-based charts clip or blank on some print engines | Rasterize to a static image (SVG or PNG) server-side or at print-time rather than shipping the live interactive canvas/WebGL chart |
| Legend relies on hue alone | Ensure the legend is legible in **grayscale** — many office printers default to black-and-white; use pattern/shape differentiation or direct labels, not color alone (this is the same rule as [../patterns/accessibility.md](../patterns/accessibility.md)'s color-is-never-the-only-signal, doubly true once color itself may not render) |
| Chart controls (zoom, filter toggles, play/pause) print as dead UI | Strip all interactive chrome in the print render; ship a static image variant of the chart component specifically for `@media print` |

Test every chart on a report by printing (or PDF-exporting) it on a grayscale/black-and-white printer profile, not just by eyeballing the color screen render.

---

## 9. PDF-Specific Concerns

- **Embedded fonts**: embed the actual fonts used, not a substitution — a PDF that falls back to a system font on the recipient's machine can reflow, misalign columns, or break a carefully paginated layout.
- **Selectable text, not an image**: render text as real text objects, never as a rasterized screenshot of the page — a scanned-looking PDF cannot be searched, copied, or read by assistive technology, and looks unprofessional at any zoom beyond 100%.
- **Accessibility tagging**: tag the PDF with a logical reading order, heading structure, and alt text for figures (PDF/UA or at minimum well-formed tags) — an untagged PDF is invisible structure to a screen reader even though the text itself is selectable.
- **File naming convention**: a deterministic, descriptive name (`invoice-INV-88214-2026-09-05.pdf`, not `download.pdf` or `report(3).pdf`) so a folder of downloaded reports stays navigable without opening each one.
- **Deterministic output for archival**: the same report request, run twice against unchanged data, must produce byte-for-byte (or at least visually and textually identical) output — pin the render engine version, font versions, and locale/timezone inputs used for generation; a report that reformats numbers differently depending on which day it was regenerated fails any audit trail that stores a hash of the document.

---

## 10. Email-Delivered Reports

A report attached to or embedded in an email inherits print's self-identification requirements (page furniture, stated parameters, timezone) but adds delivery-specific concerns — recipient list and access control, retry/failure handling, unsubscribe/preference management, and inline-HTML-vs-attachment tradeoffs. That surface is covered in full in `./notifications.md` (not yet written in this series) — treat email delivery as a separate concern layered on top of a report that is already print/PDF-correct, not a reason to skip §6's page furniture because "it's just going in an email."

---

## 11. Localization of Reports

Reports carry every i18n concern from [./i18n-rtl-and-reflow.md](./i18n-rtl-and-reflow.md), with print-specific consequences:

- **Page size defaults by region** — Letter (US, Canada, parts of Latin America) vs. A4 (most of the rest of the world). Pick `@page { size: }` from the recipient's locale/region, not a single global default, or a US-generated PDF prints with unexpected margins on an A4 printer.
- **Number/date/currency formatting** (§4 of the i18n reference) applies identically to a printed report — a report is not exempt from `Intl.*` formatting just because it's a static document.
- **RTL reports** mirror per the rules in [./i18n-rtl-and-reflow.md](./i18n-rtl-and-reflow.md) §5 — including page furniture: a page footer's "Page 3 of 12" reads right-to-left, and the physical page-turn direction convention for RTL documents differs from LTR, which matters if the report is bound or stapled.
- **String growth** (§1 of the i18n reference) hits table headers and column labels in printed tables exactly as it does on screen — a German column header that fits on screen at 96px may not fit in a fixed-width printed table column; measure against real translations before finalizing report templates.

---

## 12. Checklist & Starter CSS

### Section checklist

- [ ] Mechanism chosen deliberately (browser print / server PDF / report builder) based on the fidelity and archival table in §2
- [ ] All app chrome (nav, toolbar, filters, buttons) hidden in print
- [ ] All truncated, collapsed, or tabbed content expands fully for print
- [ ] Dark mode disabled; backgrounds either removed with a border fallback or forced with `print-color-adjust: exact` where meaningful
- [ ] Rows/cards use `break-inside: avoid`; table headers repeat via `thead { display: table-header-group }`
- [ ] No section ends with a single orphaned trailing row with no context
- [ ] In-app navigation links do not print bracketed URLs; content links do, where useful
- [ ] Running header/footer, page N of M, generated-at timestamp with timezone, tenant/account, and document ID present on every page
- [ ] Report states its own filters and date range on the document itself
- [ ] Rounding behavior is either avoided (sum before rounding) or explicitly labeled
- [ ] Charts are direct-labeled, rasterized for print, and legible in grayscale
- [ ] PDFs embed fonts, use real selectable text, and are tagged for accessibility
- [ ] Output file naming is deterministic and descriptive
- [ ] Regenerating the same report from unchanged data produces identical output
- [ ] Page size (`Letter`/`A4`) and number/date formatting selected per recipient locale

### Minimal complete starter block

```css
@page {
  size: letter;
  margin: 0.75in;
}

@media print {
  :root { color-scheme: light; }
  body { background: #fff !important; color: #000 !important; }

  /* Hide app chrome */
  .app-shell__nav,
  .app-shell__topbar,
  .toolbar,
  .filter-bar,
  [data-print-hide],
  button:not([data-print-keep]) {
    display: none !important;
  }

  /* Expand anything collapsed for screen density */
  .truncate { white-space: normal !important; overflow: visible !important; text-overflow: clip !important; }
  [data-collapsed] { display: block !important; }
  .tabs__panel { display: block !important; }

  /* Replace color-only affordances with borders since backgrounds may not print */
  .card { background: none !important; border: 1px solid #ccc; }
  .badge--success { background: none !important; border: 1px solid #2a7a3b; color: #1c5228; }

  /* Pagination control */
  tr, .report-card { break-inside: avoid; }
  .report-section--major { break-before: page; }
  h2, h3 { orphans: 3; widows: 3; }
  thead { display: table-header-group; }
  tfoot { display: table-footer-group; }

  /* Print destination URLs for content links only, never in-app navigation */
  .report-body a[href^="http"]::after {
    content: " (" attr(href) ")";
    font-size: 0.85em;
    color: #555;
  }
}
```

---

## References

- [./i18n-rtl-and-reflow.md](./i18n-rtl-and-reflow.md) — string growth, RTL, and `Intl.*` formatting that reports must also honor
- [./data-display.md](./data-display.md) — table anatomy, column design, and numeric formatting reports render from
- [./dashboards.md](./dashboards.md) — chart and metric-tile components whose print variants are covered in §8
- [../patterns/accessibility.md](../patterns/accessibility.md) — color-is-never-the-only-signal, reused for grayscale chart legends
- [../typography.md](../typography.md) — base type scale that printed reports inherit before scaling for paper
- [../design-tokens.md](../design-tokens.md) — color and spacing tokens; print overrides should reference the same scale, not invent new values
- [../eval/rubrics/accessibility-audit.md](../../eval/rubrics/accessibility-audit.md) — audit procedure extended to PDF tagging and reading order
- [./index.md](./index.md) — series index

---

*Version: 0.1.0*
