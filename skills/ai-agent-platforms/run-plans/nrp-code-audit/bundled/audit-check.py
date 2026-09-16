#!/usr/bin/env python3
"""audit-check.py — validate a nrp-code-audit findings register and (optionally) its report.

Usage:
  audit-check.py <findings-register.md> [--report <audit-report.md>]

Register grammar (one finding per line, under a `## <Dimension>` section):
  - F<n> | P<k> | <path>:<line> | <confidence> | <one-line finding> [| followup: <ticket>]
    confidence in {confirmed, likely, unverified}
    P0 <= k <= P3; unverified findings are flagged (they never count toward the verdict)

Checks:
  - every finding line matches the grammar; the location carries a line number
  - finding ids are unique; severities are ordered P0 -> P3 within each section
  - prints the mechanical verdict (mirrors code-auditor references/severity-model.md):
      any P0                                          -> Do not ship
      any confirmed P1 without a followup ticket      -> Fix first
      P1s only with ticketed follow-ups               -> Ship with follow-ups
      else                                            -> Ship

With --report: additionally requires that the report states `**Verdict: <derived verdict>`
and that every `F<n>` id referenced in the report exists in the register.

Exit 0 = valid; exit 1 = problems (listed on stdout).
"""
import re
import sys

FINDING_RE = re.compile(
    r"^- F(\d+) \| P([0-3]) \| (.+):(\d+) \| (confirmed|likely|unverified) \| (.+)$"
)
SEV_NAMES = {0: "P0", 1: "P1", 2: "P2", 3: "P3"}


def parse_register(text):
    findings = []
    problems = []
    section = None
    for lineno, raw in enumerate(text.splitlines(), 1):
        line = raw.rstrip()
        if line.startswith("## "):
            section = line[3:].strip()
            continue
        if not line.startswith("- F"):
            continue
        m = FINDING_RE.match(line)
        if not m:
            problems.append(f"register:{lineno}: malformed finding line: {line}")
            continue
        fid, sev, path, ln, conf, rest = m.groups()
        findings.append(
            {
                "id": f"F{fid}",
                "sev": int(sev),
                "path": path,
                "line": int(ln),
                "conf": conf,
                "line_no": lineno,
                "section": section,
                "followup": None,
            }
        )
        rest_l = rest.lower()
        if "followup:" in rest_l:
            findings[-1]["followup"] = rest[rest_l.index("followup:") + len("followup:") :].strip()
    return findings, problems


def check_findings(findings, problems):
    ids = [f["id"] for f in findings]
    for fid in set(ids):
        if ids.count(fid) > 1:
            problems.append(f"register: duplicate finding id {fid}")
    last_by_section = {}
    for f in findings:
        sec = f["section"] or ""
        last = last_by_section.get(sec)
        if last is not None and f["sev"] < last:
            problems.append(
                f"register:{f['line_no']}: severity ordering break — {f['id']} is "
                f"{SEV_NAMES[f['sev']]} after a {SEV_NAMES[last]} finding in '{f['section']}'"
            )
        last_by_section[sec] = max(f["sev"], last if last is not None else f["sev"])
        if f["conf"] == "unverified":
            print(f"note: {f['id']} is unverified — excluded from the verdict, prose only in the report")
        if f["conf"] == "unverified":
            print(f"note: {f['id']} is unverified — excluded from the verdict, prose only in the report")


def derive_verdict(findings):
    counted = [f for f in findings if f["conf"] != "unverified"]
    if any(f["sev"] == 0 for f in counted):
        return "Do not ship"
    blocking_p1 = [f for f in counted if f["sev"] == 1 and not f["followup"]]
    if blocking_p1:
        return "Fix first"
    if any(f["sev"] == 1 for f in counted):
        return "Ship with follow-ups"
    return "Ship"


def check_report(report_text, derived, register_ids, problems):
    verdict = None
    for raw in report_text.splitlines():
        if raw.startswith("**Verdict:"):
            verdict = raw[len("**Verdict:") :].strip().strip("*").strip()
            break
    if verdict is None:
        problems.append("report: no '**Verdict:' line found")
    elif verdict != derived:
        problems.append(
            f"report: verdict '{verdict}' != mechanically derived '{derived}' "
            "(if {inputs.severity_bar} overrode the default bar, state the override in the report)"
        )
    for fid in set(re.findall(r"\bF\d+\b", report_text)):
        if fid not in register_ids:
            problems.append(f"report: finding id {fid} not present in the register")


def main(argv):
    args = [a for a in argv[1:] if a != "--report"]
    if "--report" in argv:
        i = argv.index("--report")
        if i + 1 >= len(argv):
            print("usage: audit-check.py <findings-register.md> [--report <audit-report.md>]")
            return 2
        report_path = argv[i + 1]
    else:
        report_path = None
    if not args:
        print(__doc__)
        return 2
    try:
        with open(args[0], encoding="utf-8") as fh:
            reg_text = fh.read()
    except OSError as exc:
        print(f"error: cannot read register: {exc}")
        return 1

    problems = []
    findings, problems = parse_register(reg_text)
    check_findings(findings, problems)
    verdict = derive_verdict(findings)
    print(f"findings: {len(findings)}  derived verdict: {verdict}")

    if report_path:
        try:
            with open(report_path, encoding="utf-8") as fh:
                report_text = fh.read()
        except OSError as exc:
            print(f"error: cannot read report: {exc}")
            return 1
        check_report(report_text, verdict, {f["id"] for f in findings}, problems)

    if problems:
        print("\n".join(problems))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
