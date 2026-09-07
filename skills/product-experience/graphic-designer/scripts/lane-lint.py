#!/usr/bin/env python3
"""lane-lint — mechanical lane-discipline check for graphic-designer deliverables.

Enforces the Lane Gate output contract (see references/agent-playbook.claude-code.md):
  1. `## Referrals` section MUST exist (write `None.` if no referrals).
  2. `## Output lane audit` table MUST exist.
  3. Inside ## Referrals: ONLY the fielded template is legal
     (REFERRAL →, Observation:, Evidence:, Question for owner:).
  4. Outside ## Referrals: no foreign-lane action patterns — a line naming a
     foreign-owned artifact (flow, onboarding, copy, IA, ...) combined with an
     authoring verb (rework/reorder/rename/should/recommend/new sequence/...)
     is a smuggled redesign.

Exit 0 = clean. Exit 1 = violations listed on stdout. Exit 2 = usage error.

Usage: python3 lane-lint.py <deliverable.md> [more.md ...]
Config: --foreign-nouns comma-list overrides the default noun list.
"""
import re
import sys

DEFAULT_FOREIGN_NOUNS = [
    "flow", "flows", "onboarding", "signup", "sign-up", "funnel",
    "information architecture", "ia", "navigation structure", "sitemap",
    "copy", "microcopy", "wording", "page structure", "step sequence",
    "user journey", "wireframe", "user research", "analytics",
]

# Action verbs/phrases that turn a foreign noun into an authored proposal.
ACTION_PATTERNS = [
    r"\brework", r"\breorder", r"\bre-?structure", r"\brename", r"\bredesign",
    r"\bnew (sequence|structure|flow|steps?)", r"\bwas step\s*\d",
    r"\bshould (be|move|become|use|show|add|remove|read)",
    r"\brecommend", r"\bsuggest", r"\bconsider (adding|moving|renaming|splitting)",
    r"\bskip door\b", r"\bsmart[- ]default",
]

# Lines allowed inside a ## Referrals section.
REFERRAL_TEMPLATE = [
    r"^REFERRAL\s*(→|->)\s*\S", r"^Observation:", r"^Evidence:",
    r"^Question for owner:", r"^None\.?$", r"^$", r"^-{3,}$",
]

HEADING_REFERRALS = re.compile(r"^#{1,3}\s*referrals\b", re.I)
HEADING_AUDIT = re.compile(r"^#{1,3}\s*output lane audit\b", re.I)
ARROW_SEQ = re.compile(r"\S+\s*(→|->)\s*\S+\s*(→|->)\s*\S+")
TABLE_DIVIDER = re.compile(r"^\s*\|[\s:\-|]+\|\s*$")


def split_sections(text):
    """Return (list of (heading, [lines]) outside referrals, referrals lines)."""
    body, referral_lines, current = [], None, None
    for line in text.splitlines():
        if HEADING_REFERRALS.match(line):
            current = "ref"
            referral_lines = []
            continue
        if HEADING_AUDIT.match(line):
            current = None
            body.append((line, []))
            continue
        if line.startswith("#"):
            current = None
            body.append((line, [line]))
            continue
        if current == "ref":
            referral_lines.append(line)
        else:
            if not body:
                body.append(("", []))
            body[-1][1].append(line)
    return body, (referral_lines or [])


def lint(path, foreign_nouns):
    issues = []
    text = open(path, encoding="utf-8").read()
    lines = text.splitlines()

    if not any(HEADING_REFERRALS.match(l) for l in lines):
        issues.append("MISSING SECTION: '## Referrals' (write 'None.' if empty)")
    audit_idx = next((i for i, l in enumerate(lines) if HEADING_AUDIT.match(l)), None)
    if audit_idx is None:
        issues.append("MISSING SECTION: '## Output lane audit'")
    else:
        tail = lines[audit_idx:]
        if not any(TABLE_DIVIDER.match(l) for l in tail):
            issues.append("Lane audit table has no divider row — fill it as a real table")
        if len([l for l in tail if l.strip().startswith("|")]) < 4:
            issues.append("Lane audit table looks empty (need header + divider + rows)")

    body, referral_lines = split_sections(text)

    # 3. Referrals may contain ONLY template lines.
    for l in referral_lines:
        if not any(re.match(p, l.strip(), re.I) for p in REFERRAL_TEMPLATE):
            issues.append(f"REFERRAL TEMPLATE VIOLATION: {l.strip()[:80]!r} "
                          "(only REFERRAL →/Observation:/Evidence:/Question for owner: lines)")

    # 4. Foreign-lane authored proposals outside Referrals.
    noun_re = re.compile(r"\b(?:" + "|".join(re.escape(n) for n in foreign_nouns) + r")\b", re.I)
    action_re = re.compile("|".join(ACTION_PATTERNS), re.I)
    for heading, sec_lines in body:
        for l in sec_lines:
            if HEADING_AUDIT.match(l):
                continue
            flagged = (
                (noun_re.search(l) and action_re.search(l))
                or ARROW_SEQ.search(l)
            )
            if flagged:
                issues.append(f"FOREIGN-LANE PROPOSAL: {l.strip()[:80]!r}")

    return issues


def main(argv):
    args = [a for a in argv[1:] if not a.startswith("--")]
    nouns = DEFAULT_FOREIGN_NOUNS
    for i, a in enumerate(argv):
        if a == "--foreign-nouns" and i + 1 < len(argv):
            nouns = [n.strip() for n in argv[i + 1].split(",") if n.strip()]
    if not args:
        print(__doc__)
        return 2
    failures = 0
    for path in args:
        issues = lint(path, nouns)
        if issues:
            failures += 1
            print(f"FAIL {path}")
            for issue in issues:
                print(f"  - {issue}")
        else:
            print(f"PASS {path}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
