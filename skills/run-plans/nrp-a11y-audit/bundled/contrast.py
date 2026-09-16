#!/usr/bin/env python3
"""WCAG 2.2 contrast ratio between two colors.

Usage: contrast.py FG BG [--min=RATIO]
  FG, BG   hex colors (#RGB or #RRGGBB)

Prints the contrast ratio (2 decimals). With --min=R, exits 1 when ratio < R, so the
tool invocation itself is the pass/fail — usable directly in a run-plan verify string.

Example:
  $ contrast.py '#767676' '#ffffff' --min=4.50
  4.54
"""
import sys


def _chan(v):
    v /= 255.0
    return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4


def luminance(color):
    h = color.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        raise ValueError(f"not a hex color: {color!r}")
    r, g, b = (_chan(int(h[i : i + 2], 16)) for i in (0, 2, 4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_ratio(fg, bg):
    l1, l2 = sorted((luminance(fg), luminance(bg)), reverse=True)
    return (l1 + 0.05) / (l2 + 0.05)


def main(argv):
    if "-h" in argv or "--help" in argv:
        print(__doc__)
        return 0
    colors = [a for a in argv if not a.startswith("--")]
    minimum = None
    for a in argv:
        if a.startswith("--min="):
            minimum = float(a.split("=", 1)[1])
        elif a == "--min":
            print("error: use --min=RATIO form", file=sys.stderr)
            return 2
    if len(colors) != 2:
        print(__doc__, file=sys.stderr)
        return 2
    try:
        ratio = contrast_ratio(*colors)
    except ValueError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    print(f"{ratio:.2f}")
    if minimum is not None and ratio < minimum:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
