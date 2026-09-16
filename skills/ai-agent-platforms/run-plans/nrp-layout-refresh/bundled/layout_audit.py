#!/usr/bin/env python3
"""layout_audit.py — drift + path-existence audit for PROJ-LAYOUT.md-style layout docs.

Subcommands:
  drift ROOT DOC [--depth N|full]
      Walk the on-disk directory tree under ROOT (gitignore-approximating prune list)
      and diff it against the directory tree parsed from DOC. Report-only: prints both
      diff sections and exits 0 regardless of findings — the run agent interprets.
  paths DOC [--root ROOT]
      Extract every path from DOC's tree block and verify each exists on disk
      (directories must be directories). Prints BROKEN lines and exits 1 on any miss;
      prints "OK: N paths verified" and exits 0 otherwise.

Tree parsing conventions (matches the update-layout-doc contract):
  - The audited block is the fenced code block containing the most box-drawing lines.
  - Standard 4-column tree layout: "├── ", "└── " entries, "│   " continuation.
  - An entry's name is the FIRST whitespace token after the glyph. One name per line;
    a line listing several names ("Assets/  media/  KnowledgeBase/") is read as its
    first name only. Spaces inside names are unsupported.
  - A trailing "/" marks the entry as a directory.
  - The root is the first non-glyph, non-empty line of the block; its first token
    (trailing "/" stripped) maps to ROOT.

Limitations (accepted, by design — this is a first-pass mechanical audit; the run
agent adjudicates the diff): gitignore handling is a prune-list approximation, not a
real gitignore parser; nested repos/submodules are walked like normal directories.
"""
from __future__ import annotations

import argparse
import os
import re
import sys

# Directories never worth documenting or diffing (build outputs, VCS, tool caches).
PRUNE = {
    ".git", ".claude", ".worktrees", ".direnv", ".cache", ".venv", "venv",
    "node_modules", "deps", "_build", "__pycache__", ".next", ".turbo",
    ".nuxt", "dist", "build", "target", "coverage", ".pytest_cache",
    ".mypy_cache", ".ruff_cache", ".terraform", ".terragrunt-cache", "tmp",
}

GLYPH = re.compile(r"[├└]──\s*(\S+)")


def _tree_block(doc_path: str) -> list[str]:
    """Return the fenced code block with the most box-drawing lines."""
    text = open(doc_path, encoding="utf-8").read()
    blocks: list[list[str]] = []
    current: list[str] | None = None
    for line in text.splitlines():
        if line.lstrip().startswith("```"):
            if current is not None:
                blocks.append(current)
                current = None
            else:
                current = []
            continue
        if current is not None:
            current.append(line)
    if current:  # unterminated fence; take what we got
        blocks.append(current)
    if not blocks:
        sys.exit(f"error: no fenced code blocks found in {doc_path}")
    best = max(blocks, key=lambda b: sum(1 for l in b if GLYPH.search(l)))
    if not any(GLYPH.search(l) for l in best):
        sys.exit(f"error: no tree block (box-drawing entries) found in {doc_path}")
    return best


def _parse_tree(doc_path: str) -> tuple[str, list[tuple[int, str, bool]]]:
    """Parse the tree block into (root_name, [(depth, name, is_dir), ...])."""
    root = ""
    entries: list[tuple[int, str, bool]] = []
    seen_glyph = False
    for line in _tree_block(doc_path):
        m = GLYPH.search(line)
        if not m:
            if not seen_glyph and line.strip():
                root = line.strip().split()[0].rstrip("/")
            continue
        seen_glyph = True
        col = m.start()
        depth = col // 4
        name = m.group(1)
        is_dir = name.endswith("/")
        entries.append((depth, name.rstrip("/"), is_dir))
    if not root:
        sys.exit(f"error: could not identify the tree root line in {doc_path}")
    return root, entries


def _doc_paths(doc_path: str, maxdepth: int | None) -> list[tuple[str, bool]]:
    """Resolve parsed entries to paths relative to the tree root.

    The root line names the checkout directory (which may be checked out under any
    local name) and produces no entry itself — first-glyph-level entries (column 0)
    ARE the top level, so their path components are kept verbatim, never matched
    against the on-disk basename.
    """
    stack: dict[int, str] = {}
    out: list[tuple[str, bool]] = []
    for depth, name, is_dir in _parse_tree(doc_path)[1]:
        stack[depth] = name
        for d in list(stack):
            if d > depth:
                del stack[d]
        rel = "/".join(stack[i] for i in sorted(stack))
        if maxdepth is not None and len(rel.split("/")) > maxdepth:
            continue
        out.append((rel, is_dir))
    return out


def _on_disk_dirs(root: str, maxdepth: int) -> list[str]:
    """Relative dir paths under root, pruned, symlink-respecting, to maxdepth."""
    found: list[str] = []
    for dirpath, dirnames, _files in os.walk(root):
        dirnames[:] = sorted(
            d for d in dirnames
            if d not in PRUNE and not os.path.islink(os.path.join(dirpath, d))
        )
        rel = os.path.relpath(dirpath, root)
        if rel == ".":
            continue
        depth = len(rel.split(os.sep))
        if depth > maxdepth:
            dirnames[:] = []
            continue
        found.append(rel.replace(os.sep, "/"))
    return found


def _scan_depth(depth: str) -> int:
    if depth == "full":
        return 99
    if depth.isdigit():
        return int(depth)
    sys.exit(f"error: --depth must be an integer or 'full' (got '{depth}')")


def cmd_drift(args: argparse.Namespace) -> int:
    root = os.path.abspath(args.root)
    if not os.path.isdir(root):
        sys.exit(f"error: ROOT '{args.root}' is not a directory")
    maxdepth = _scan_depth(args.depth)
    disk = set(_on_disk_dirs(root, maxdepth))
    doc = {rel for rel, is_dir in _doc_paths(args.doc, maxdepth) if is_dir}
    added = sorted(disk - doc)
    missing = sorted(doc - disk)
    print("# Layout drift report")
    print(f"root: {root}")
    print(f"scan depth: {args.depth}; on-disk dirs: {len(disk)}; documented dirs: {len(doc)}")
    print()
    print(f"## On disk, not documented ({len(added)})")
    print("# Candidate new/undocumented directories — adjudicate against the outline;")
    print("# dirs folded behind a layout/*.md extraction link legitimately surface here.")
    for rel in added:
        print(f"  + {rel}/")
    print()
    print(f"## Documented, not on disk ({len(missing)})")
    print("# Stale or broken documented directories — each must be fixed or explained.")
    for rel in missing:
        print(f"  - {rel}/")
    print()
    print("# Report-only audit: exit 0 by design. Interpretation happens in the run.")
    return 0


def cmd_paths(args: argparse.Namespace) -> int:
    doc = os.path.abspath(args.doc)
    if args.root:
        root = os.path.abspath(args.root)
    else:
        # Convention: <root>/docs/PROJ-LAYOUT.md — repo root is two levels up.
        root = os.path.dirname(os.path.dirname(doc))
    if not os.path.isdir(root):
        sys.exit(f"error: root '{root}' is not a directory")
    entries = _doc_paths(doc, None)
    if not entries:
        sys.exit("error: no path entries parsed from the tree block")
    broken = 0
    for rel, is_dir in entries:
        full = os.path.join(root, *rel.split("/"))
        ok = os.path.isdir(full) if is_dir else os.path.exists(full)
        if not ok:
            broken += 1
            print(f"BROKEN: {rel}{'/' if is_dir else ''} ({'dir' if is_dir else 'file'} not found under {root})")
    total = len(entries)
    if broken:
        print(f"BROKEN: {broken} of {total} documented paths do not resolve")
        return 1
    print(f"OK: {total} documented paths verified under {root}")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(
        description="Drift + path-existence audit for PROJ-LAYOUT.md-style layout docs."
    )
    sub = ap.add_subparsers(dest="cmd", required=True)

    d = sub.add_parser("drift", help="diff on-disk dirs vs the doc tree (report-only, exit 0)")
    d.add_argument("root", help="repository root to scan")
    d.add_argument("doc", help="path to PROJ-LAYOUT.md")
    d.add_argument("--depth", default="full",
                   help="scan depth as an integer, or 'full' (default: full)")

    p = sub.add_parser("paths", help="verify every documented path exists (exit 1 on any miss)")
    p.add_argument("doc", help="path to PROJ-LAYOUT.md")
    p.add_argument("--root", default="", help="repo root (default: doc's grandparent directory)")

    args = ap.parse_args()
    if args.cmd == "drift":
        return cmd_drift(args)
    return cmd_paths(args)


if __name__ == "__main__":
    sys.exit(main())
