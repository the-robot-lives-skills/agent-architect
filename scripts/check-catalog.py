#!/usr/bin/env python3
"""Check canonical catalog path coverage without third-party dependencies."""
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
text = (root / "catalog.yaml").read_text()
section = text.split("\nskills:\n", 1)[1].split("\nagents:", 1)[0]
entries = {}
name = None
for line in section.splitlines():
    match = re.fullmatch(r"  ([A-Za-z0-9_.-]+):", line)
    if match:
        name = match[1]
        if name in entries:
            sys.exit(f"Duplicate catalog name: {name}")
        entries[name] = None
    elif line.startswith("    path:") and name:
        entries[name] = line.split(":", 1)[1].strip()
actual = {p.parent.relative_to(root).as_posix() for p in (root / "skills").rglob("SKILL.md")}
errors = []
for name, relative in entries.items():
    if not relative or Path(relative).is_absolute():
        errors.append(f"{name}: missing or absolute path")
        continue
    directory = (root / relative).resolve()
    if not directory.is_relative_to(root) or not (directory / "SKILL.md").is_file() or not (directory / "SKILL.md").resolve().is_relative_to(root):
        errors.append(f"{name}: invalid/outside skill directory {relative}")
    if directory.name != name:
        errors.append(f"{name}: expected directory name to match catalog key")
listed = set(entries.values())
errors += [f"Missing catalog entry: {path}" for path in sorted(actual - listed)]
errors += [f"Stale catalog entry: {path}" for path in sorted(listed - actual, key=str)]
if errors:
    sys.exit("\n".join(errors))
print(f"Catalog covers all {len(actual)} nested skills with valid relative paths.")
