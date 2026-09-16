#!/usr/bin/env python3
"""nrp-a11y-audit validator: findings register, contrast ledger, fix list, audit report.

Usage:
  a11y-check.py REGISTER [--criteria FILE] [--ledger FILE] [--fixlist FILE] [--report FILE]

REGISTER is the run's findings-register.md. Exit 0 = everything checked passes; exit 1
with one `error:` line per failure.

Checks:
  (base)     register sections present; violation + coverage line grammar; unique A-ids;
             coverage FAIL rows cite existing A-ids
  --criteria every id in FILE has a PASS/FAIL/N-A coverage line with evidence
  --ledger   every row's ratio reproduces from its colors (tolerance 0.05) and the
             verdict matches the row's own threshold
  --fixlist  Critical/High/Medium/Low sections present; every register critical cited
  --report   the `Summary:` counts match the register; cited A-ids exist
"""
import re
import sys

VIOLATION_SECTIONS = ["Violations", "Keyboard", "Screen Reader", "Manual Sweep"]
REQUIRED_SECTIONS = VIOLATION_SECTIONS + ["Criterion Coverage"]
FIXLIST_SECTIONS = ["Critical", "High", "Medium", "Low"]

VIOL_RE = re.compile(
    r"^- (A\d{3}) \| (\d+\.\d+\.\d+) \| (critical|high|medium|low) \| ([^|]+?) "
    r"\| ([^|]+?) \| fix: (.+)$"
)
COV_RE = re.compile(
    r"^- (\d+\.\d+\.\d+) \| (PASS|FAIL|N/A) \| ([^|]+?) \| evidence: (.+)$"
)
LEDGER_RE = re.compile(
    r"^- (L\d{2}) \| (\d+\.\d+\.\d+) \| ([^|]+?) \| (#[0-9a-fA-F]{6}) on (#[0-9a-fA-F]{6}) "
    r"\| (\d+\.\d{2}) \| (\d+\.\d{2}) \| (PASS|FAIL)$"
)
SUMMARY_RE = re.compile(
    r"^Summary:\s*(\d+) violations? — (\d+) Critical, (\d+) High, "
    r"(\d+) Medium, (\d+) Low\s*$",
    re.MULTILINE,
)


def luminance(color):
    h = color.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        raise ValueError(f"not a hex color: {color!r}")

    def chan(v):
        v /= 255.0
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4

    r, g, b = (chan(int(h[i : i + 2], 16)) for i in (0, 2, 4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_ratio(fg, bg):
    l1, l2 = sorted((luminance(fg), luminance(bg)), reverse=True)
    return (l1 + 0.05) / (l2 + 0.05)


def parse_register(text, errors):
    sections = {}
    current = None
    for raw in text.splitlines():
        line = raw.rstrip()
        m = re.match(r"^## (.+)$", line)
        if m:
            current = m.group(1).strip()
            sections.setdefault(current, [])
            continue
        if current:
            sections[current].append(line)
    for name in REQUIRED_SECTIONS:
        if name not in sections:
            errors.append(f"register is missing required section '## {name}'")
    findings = []
    seen = set()
    for name in VIOLATION_SECTIONS:
        body = [ln for ln in sections.get(name, []) if ln.strip()]
        if not body:
            errors.append(f"section '## {name}' is empty — add finding rows or '(no findings)'")
            continue
        for ln in body:
            if ln.strip() == "(no findings)":
                continue
            m = VIOL_RE.match(ln)
            if not m:
                errors.append(f"'## {name}': malformed finding line: {ln!r}")
                continue
            fid, crit, sev = m.group(1), m.group(2), m.group(3)
            if fid in seen:
                errors.append(f"duplicate finding id {fid}")
            seen.add(fid)
            findings.append({"id": fid, "criterion": crit, "severity": sev, "section": name})
    coverage = []
    for ln in [x for x in sections.get("Criterion Coverage", []) if x.strip()]:
        m = COV_RE.match(ln)
        if not m:
            errors.append(f"'## Criterion Coverage': malformed line: {ln!r}")
            continue
        coverage.append(
            {
                "criterion": m.group(1),
                "verdict": m.group(2),
                "refs": m.group(3),
                "evidence": m.group(4),
            }
        )
    ids = {f["id"] for f in findings}
    for cov in coverage:
        if cov["verdict"] != "FAIL":
            continue
        refs = [
            r.strip()
            for r in cov["refs"].split(",")
            if r.strip() and r.strip() not in ("-", "—")
        ]
        if not refs:
            errors.append(
                f"coverage {cov['criterion']} is FAIL but cites no finding id — a failed"
                " criterion must trace to at least one register row"
            )
        for r in refs:
            if r not in ids:
                errors.append(f"coverage {cov['criterion']} cites unknown finding id {r!r}")
    return findings, coverage, ids


def check_criteria(path, coverage, errors):
    try:
        text = open(path, encoding="utf-8").read()
    except OSError as exc:
        errors.append(f"--criteria {path}: unreadable ({exc})")
        return
    wanted = sorted(set(re.findall(r"^\d+\.\d+\.\d+$", text, re.MULTILINE)))
    if not wanted:
        errors.append(f"--criteria {path}: no WCAG ids found (one per line expected)")
        return
    have = {c["criterion"]: c for c in coverage}
    missing = [c for c in wanted if c not in have]
    if missing:
        errors.append(
            f"--criteria: {len(missing)} criteria lack a coverage line:"
            f" {', '.join(missing[:10])}{' …' if len(missing) > 10 else ''}"
        )
    extra = [c for c in have if c not in wanted]
    if extra:
        print(f"note: coverage includes ids not in criteria.txt: {', '.join(extra)}")


def check_ledger(path, errors):
    try:
        text = open(path, encoding="utf-8").read()
    except OSError as exc:
        errors.append(f"--ledger {path}: unreadable ({exc})")
        return
    rows = [ln.rstrip() for ln in text.splitlines() if ln.strip().startswith("- L")]
    if not rows:
        errors.append(f"--ledger {path}: no ledger rows (lines starting '- Lnn |')")
        return
    for ln in rows:
        m = LEDGER_RE.match(ln)
        if not m:
            errors.append(f"--ledger: malformed row: {ln!r}")
            continue
        lid, crit, _sel, fg, bg, stated_s, required_s, verdict = m.groups()
        stated, required = float(stated_s), float(required_s)
        computed = contrast_ratio(fg, bg)
        if abs(computed - stated) > 0.05:
            errors.append(
                f"--ledger {lid}: stated ratio {stated:.2f} does not reproduce from"
                f" {fg}/{bg} (computed {computed:.2f})"
            )
        expected = "PASS" if stated >= required else "FAIL"
        if verdict != expected:
            errors.append(
                f"--ledger {lid}: verdict {verdict} contradicts ratio {stated:.2f} vs"
                f" threshold {required:.2f} (expected {expected})"
            )


def check_fixlist(path, findings, errors):
    try:
        text = open(path, encoding="utf-8").read()
    except OSError as exc:
        errors.append(f"--fixlist {path}: unreadable ({exc})")
        return
    for name in FIXLIST_SECTIONS:
        if f"## {name}" not in text:
            errors.append(f"--fixlist: missing '## {name}' section")
    criticals = {f["id"] for f in findings if f["severity"] == "critical"}
    cited_ids = set(re.findall(r"\bA\d{3}\b", text))
    for unknown in sorted(cited_ids - {f["id"] for f in findings}):
        errors.append(f"--fixlist cites finding id {unknown} not present in the register")
    uncited = criticals - cited_ids
    if uncited:
        errors.append(
            f"--fixlist: register criticals missing from the fix list:"
            f" {', '.join(sorted(uncited))}"
        )


def check_report(path, findings, errors):
    try:
        text = open(path, encoding="utf-8").read()
    except OSError as exc:
        errors.append(f"--report {path}: unreadable ({exc})")
        return
    m = SUMMARY_RE.search(text)
    if not m:
        errors.append(
            "--report: no 'Summary: N violations — C Critical, H High, M Medium, L Low'"
            " line found"
        )
        return
    total, crit, high, med, low = (int(g) for g in m.groups())
    counts = {"critical": 0, "high": 0, "medium": 0, "low": 0}
    for f in findings:
        counts[f["severity"]] += 1
    expected = (len(findings), counts["critical"], counts["high"], counts["medium"], counts["low"])
    if (total, crit, high, med, low) != expected:
        errors.append(
            f"--report: Summary counts ({total}, {crit}, {high}, {med}, {low}) do not"
            f" match the register {expected}"
        )
    for unknown in sorted(set(re.findall(r"\bA\d{3}\b", text)) - {f["id"] for f in findings}):
        errors.append(f"--report cites finding id {unknown} not present in the register")


def main(argv):
    if "-h" in argv or "--help" in argv:
        print(__doc__)
        return 0
    flags = ("--criteria", "--ledger", "--fixlist", "--report")
    opts = {}
    args = []
    pending = None
    for a in argv:
        if pending:
            opts[pending] = a
            pending = None
        elif a in flags:
            pending = a
        elif a.startswith("--"):
            print(f"error: unknown option {a!r}", file=sys.stderr)
            return 2
        else:
            args.append(a)
    if pending:
        print(f"error: option {pending} needs a FILE argument", file=sys.stderr)
        return 2
    if len(args) != 1:
        print(__doc__, file=sys.stderr)
        return 2
    errors = []
    try:
        text = open(args[0], encoding="utf-8").read()
    except OSError as exc:
        print(f"error: register unreadable: {exc}", file=sys.stderr)
        return 1
    findings, coverage, _ids = parse_register(text, errors)
    if opts.get("--criteria"):
        check_criteria(opts["--criteria"], coverage, errors)
    if opts.get("--ledger"):
        check_ledger(opts["--ledger"], errors)
    if opts.get("--fixlist"):
        check_fixlist(opts["--fixlist"], findings, errors)
    if opts.get("--report"):
        check_report(opts["--report"], findings, errors)
    if errors:
        for e in errors:
            print(f"error: {e}", file=sys.stderr)
        return 1
    counts = {"critical": 0, "high": 0, "medium": 0, "low": 0}
    for f in findings:
        counts[f["severity"]] += 1
    print(
        f"register OK: {len(findings)} findings"
        f" ({counts['critical']} critical, {counts['high']} high,"
        f" {counts['medium']} medium, {counts['low']} low),"
        f" {len(coverage)} coverage lines"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
