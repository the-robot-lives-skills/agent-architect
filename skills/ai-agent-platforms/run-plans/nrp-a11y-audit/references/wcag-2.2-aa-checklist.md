# WCAG 2.2 Level A + AA — in-scope criterion list

The canonical criterion list for `nrp-a11y-audit` runs. Intake (s1) extracts the ids:

```bash
grep -oE '^[0-9]+\.[0-9]+\.[0-9]+' "{plan_root}/references/wcag-2.2-aa-checklist.md" | sort -u > "{runs_dir}/criteria.txt"
```

This file is also the **fallback** when the web-accessibility skill is absent — it carries
every criterion's requirement and threshold inline. Criteria marked *(N/A-able)* may
legitimately be covered `N/A` in the register (e.g. 1.2.x media criteria on a site with
no audio/video) — the coverage line's evidence must state why.

Line format: `id | level | name | requirement`

## Perceivable

1.1.1 | A | Non-text Content | every image has a text alternative (alt, aria-label, or figure caption); decorative images alt=""
1.2.1 | A | Audio-only and Video-only | transcript for audio-only; transcript or audio description for video-only (N/A-able)
1.2.2 | A | Captions (Prerecorded) | prerecorded video with audio has captions (N/A-able)
1.2.3 | A | Audio Description or Media Alternative | video has audio description or a media alternative (N/A-able)
1.2.4 | AA | Captions (Live) | live audio content has captions (N/A-able)
1.2.5 | AA | Audio Description (Prerecorded) | prerecorded video has audio description (N/A-able)
1.3.1 | A | Info and Relationships | structure (headings, lists, labels, tables) is programmatically determinable — semantic HTML or ARIA
1.3.2 | A | Meaningful Sequence | reading order is correct with CSS disabled
1.3.3 | A | Sensory Characteristics | instructions don't rely on shape, size, position, or sound alone
1.3.4 | AA | Orientation | content works in both portrait and landscape
1.3.5 | AA | Identify Input Purpose | common input purposes (name, email…) identified via autocomplete or programmatic hints
1.4.1 | A | Use of Color | color is never the only visual means of conveying information
1.4.3 | AA | Contrast (Minimum) | text ≥ 4.5:1; large text (≥ 24px regular, ≥ 18.66px bold) ≥ 3:1 — computed, never eyeballed
1.4.4 | AA | Resize Text | text resizes to 200% without loss of content or functionality
1.4.5 | AA | Images of Text | text is real text, not images of text (logotypes excepted)
1.4.10 | AA | Reflow | at 320px width / 400% zoom, no horizontal scrolling (2D data tables and maps excepted)
1.4.11 | AA | Non-text Contrast | UI component boundaries, icons, and focus indicators ≥ 3:1 against adjacent colors
1.4.12 | AA | Text Spacing | user-applied text spacing (line height 1.5, paragraph 2em, letter 0.12em, word 0.16em) breaks nothing
1.4.13 | AA | Content on Hover or Focus | hover/focus tooltips are dismissible, hoverable, and persistent

## Operable

2.1.1 | A | Keyboard | every function is operable via keyboard alone
2.1.2 | A | No Keyboard Trap | keyboard focus can always leave a component (modals trap only within themselves and release on close)
2.1.4 | A | Character Key Shortcuts | single-character shortcuts can be turned off, remapped, or activate only on focus
2.2.1 | A | Timing Adjustable | time limits can be extended or disabled
2.2.2 | A | Pause, Stop, Hide | moving/auto-updating content can be paused, stopped, or hidden (N/A-able)
2.3.1 | A | Three Flashes | nothing flashes more than 3 times per second
2.4.1 | A | Bypass Blocks | a skip link or landmark structure lets users bypass repeated navigation
2.4.2 | A | Page Titled | every page has a descriptive title
2.4.3 | A | Focus Order | focus order preserves meaning and operability
2.4.4 | A | Link Purpose (In Context) | link text describes its destination (in context or via accessible name)
2.4.5 | AA | Multiple Ways | at least two ways to find any page (nav + search/sitemap) (N/A-able for small sites)
2.4.6 | AA | Headings and Labels | headings and labels describe topic or purpose
2.4.7 | AA | Focus Visible | keyboard focus indicator is visible on every interactive element (≥ 3:1 non-text contrast per 1.4.11)
2.4.11 | AA | Focus Not Obscured (Minimum) | focused element is never entirely hidden by author-placed content (sticky headers, cookie banners)
2.5.1 | A | Pointer Gestures | multipoint/path-based gestures have single-pointer alternatives
2.5.2 | A | Pointer Cancellation | down-event activation can be aborted/up-event completed
2.5.3 | A | Label in Name | accessible name contains the visible label text
2.5.4 | A | Motion Actuation | device-motion-triggered functions have a UI alternative and respond to reduced-motion
2.5.8 | AA | Target Size (Minimum) | pointer targets ≥ 24×24 CSS px (or spacing equivalent)

## Understandable

3.1.1 | A | Language of Page | `<html lang>` set correctly
3.1.2 | AA | Language of Parts | passages in another language carry `lang`
3.2.1 | A | On Focus | focusing an element never triggers navigation or submission
3.2.2 | A | On Input | changing a setting never auto-submits without warning
3.2.3 | AA | Consistent Navigation | repeated nav is in the same relative order across pages
3.2.4 | AA | Consistent Identification | components with the same function are identified consistently
3.2.6 | A | Consistent Help | help entry points are in the same place on every page (N/A-able)
3.3.1 | A | Error Identification | input errors are identified in text
3.3.2 | A | Labels or Instructions | inputs have labels or instructions
3.3.3 | AA | Error Suggestion | error messages suggest the correction (when known and safe)
3.3.4 | AA | Error Prevention (Legal, Financial, Data) | submissions that are legal/financial/irreversible are reversible, checked, or confirmed
3.3.7 | A | Redundant Entry | info already entered in the same process is auto-populated or selectable
3.3.8 | AA | Accessible Authentication (Minimum) | no cognitive function test (memorized puzzle, transcription) to log in, unless an alternative or support is provided

## Robust

4.1.2 | A | Name, Role, Value | custom widgets expose name, role, states, and values (ARIA or native)
4.1.3 | AA | Status Messages | status changes are announced without moving focus (live regions)
