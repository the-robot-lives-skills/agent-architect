# Color & Contrast

Contrast requirements for text, UI components, and graphics. Color-independence checks to ensure information isn't conveyed by color alone.

---

## Contrast Ratio Formula

```
Contrast Ratio = (L1 + 0.05) / (L2 + 0.05)

Where:
  L1 = relative luminance of the lighter color
  L2 = relative luminance of the darker color
  L  = 0.2126 * R + 0.7152 * G + 0.0722 * B

  R, G, B are gamma-corrected channel values:
    if channel <= 0.03928: channel / 12.92
    else: ((channel + 0.055) / 1.055) ^ 2.4
```

Ratios range from 1:1 (same color) to 21:1 (black on white).

---

## WCAG Requirements

| Element Type | AA (Minimum) | AAA (Enhanced) |
|-------------|-------------|----------------|
| Normal text (< 18pt / < 14pt bold) | 4.5:1 | 7:1 |
| Large text (>= 18pt / >= 14pt bold) | 3:1 | 4.5:1 |
| UI components (borders, focus indicators, icons) | 3:1 | — |
| Graphical objects (charts, diagrams) | 3:1 | — |

### What Counts as "Text"

- Body text, headings, labels, buttons, links, tooltips, placeholder text
- Text inside images (should be avoided — use real text)
- Icon font characters (count as text for contrast purposes)

### What Counts as "Large Text"

- >= 18pt (24px) regular weight
- >= 14pt (18.5px) bold weight

### Placeholder Text

Placeholder text must meet the same contrast requirements as regular text (WCAG 1.4.3). Browsers typically render placeholders at reduced opacity (~50%), which often causes failures. Fix by overriding:

```css
input::placeholder {
  color: #767676; /* or whatever meets 4.5:1 against your background */
}
```

### Disabled Controls

Disabled controls are **exempt** from contrast requirements (WCAG 1.4.3 exception). However, they should still be visually distinguishable — ensure the disabled state has a clear visual signal beyond just dimming.

---

## Quick Reference: Common Pairs

| Foreground | Background | Ratio | AA Normal? |
|-----------|-----------|-------|-----------|
| `#000000` | `#FFFFFF` | 21:1 | Yes |
| `#767676` | `#FFFFFF` | 4.54:1 | Yes (barely) |
| `#999999` | `#FFFFFF` | 2.85:1 | No |
| `#FFFFFF` | `#0066CC` | 5.3:1 | Yes |
| `#FFFFFF` | `#004E9A` | 8.6:1 | Yes |
| `#333333` | `#FFFFFF` | 12.6:1 | Yes |
| `#666666` | `#FFFFFF` | 5.7:1 | Yes |
| `#CCCCCC` | `#FFFFFF` | 1.6:1 | No |
| `#FF0000` | `#FFFFFF` | 4:1 | No (barely) |
| `#007FFF` | `#FFFFFF` | 4.1:1 | No (barely) |

**Takeaway:** Gray text is the most common contrast failure. `#999999` on white looks readable to most sighted users but fails AA for normal text.

---

## Calculating Fixes

When a color pair fails, darken the text (or lighten the background) until the threshold is met.

### Algorithm for Finding the Nearest Passing Color

1. Keep the background fixed
2. Start from the failing foreground color
3. Interpolate toward black (or the nearest dark color) in steps
4. Calculate ratio at each step
5. Return the first color that meets the threshold

**Shortcut for common cases:**

If the background is `#FFFFFF` (white) and you need 4.5:1, the darkest "light gray" that passes is approximately `#767676`. Anything lighter than `#767676` on white will fail for normal text.

---

## Color Independence (WCAG 1.4.1)

Information must not be conveyed by color alone. This applies to:

| Pattern | Failure | Fix |
|---------|---------|-----|
| Error states | Red border only | Red border + text "Error: …" + icon |
| Required fields | Red asterisk only | Text "Required" or add `required` attribute |
| Status indicators | Green dot = active, red dot = inactive | Add text label or icon |
| Links | Blue text only (no underline) | Underline links, or add non-color differentiation on hover/focus |
| Charts | Different colors only | Add patterns, direct labels, or text legend |
| Selected state | Background color change only | Add checkmark, border, or text indicator |

### Test for Color Independence

1. Take a screenshot
2. Convert to grayscale (or view in high-contrast mode)
3. Can you still distinguish all states, errors, statuses, and data series?
4. If anything becomes indistinguishable, add a non-color cue

---

## Dark Mode Considerations

### Don't Just Invert

Dark mode isn't "light mode inverted." Key differences:

| Element | Light Mode | Dark Mode |
|---------|-----------|-----------|
| Text color | Dark on light | Light on dark — but not pure white (#FFFFFF causes eye strain; use #E0E0E0) |
| Background | White (#FFFFFF) | Dark gray (#1A1A1A) — not pure black (OLED issues aside, pure black causes halation) |
| Borders | Dark borders | Light borders — but lower contrast than light mode (borders aren't text) |
| Shadows | Dark, prominent | Often less effective — use elevation/borders instead |
| Focus indicators | Blue ring | May need higher contrast against dark backgrounds |

### Contrast Still Applies

Dark mode color pairs must independently meet contrast thresholds. A pair that passes on white may fail on dark, and vice versa. Test both themes.

---

## Focus Indicator Contrast

WCAG 2.4.11 (AA, added in WCAG 2.2) requires:

- Focus indicator has >= 3:1 contrast against adjacent colors
- If the indicator changes the component's colors, the change must be >= 3:1

### Practical Patterns

```css
/* Pattern 1: Outline with offset (most common) */
:focus-visible {
  outline: 2px solid #0066cc; /* must be 3:1 against background */
  outline-offset: 2px;
}

/* Pattern 2: Box-shadow ring */
:focus-visible {
  box-shadow: 0 0 0 3px #0066cc;
}

/* Pattern 3: Double ring for low-contrast backgrounds */
:focus-visible {
  outline: 2px solid white;
  outline-offset: 2px;
  box-shadow: 0 0 0 4px #0066cc;
}
```

---

## High Contrast Mode (Windows)

Windows High Contrast Mode (HCM) uses a limited system palette and ignores most CSS colors.

### Rules

1. Don't rely on background images for information (they may be hidden in HCM)
2. Use `currentColor` for SVG icons so they adapt to HCM palette
3. Test with Windows HCM (Settings → Accessibility → Contrast themes)
4. Use `forced-color-adjust: none` sparingly — only when a specific element must retain its colors

```css
/* SVG icon that adapts to HCM */
.icon {
  fill: currentColor;
}

/* Element that should keep its colors in HCM (rare) */
.critical-indicator {
  forced-color-adjust: none;
}
```
