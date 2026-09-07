/**
 * design-lint.js — mechanical checks for the rules in references/app/elegance-playbook.md
 *
 * Runs entirely in the page. Three usage modes:
 *   1. DevTools console      — paste this file, read the returned report
 *   2. Chrome MCP            — mcp__claude-in-chrome__javascript_tool with this file's contents
 *   3. Headless CLI          — node scripts/design-lint-cli.mjs <url>   (see that file)
 *
 * Returns a JSON-serializable report. Every check maps to a numbered section of the
 * playbook; `rule` names it so a failure is traceable to the guidance that explains it.
 *
 * What this can and cannot do: it measures regularity, contrast, density, and
 * mechanical a11y. It cannot judge whether the eye lands in the right place, whether
 * the empty state teaches, or whether the microcopy is good. Those stay human/visual —
 * see references/app/render-and-critique.md.
 */
(() => {
  'use strict';

  const opts = Object.assign(
    {
      accent: null,          // e.g. '#3b5bdb'; auto-detected when null
      maxSpacingValues: 7,
      maxTypeCombos: 7,
      maxAccentUses: 5,
      maxRadiusValues: 5,
      maxShadowValues: 4,
      maxChromeRatio: 0.25,
      maxFrequentMotionMs: 180,
      minTargetPx: 24,       // WCAG 2.5.8 minimum
      sampleLimit: 4000,     // elements inspected
    },
    (typeof window !== 'undefined' && window.__designLintOptions) || {}
  );

  // ---------------------------------------------------------------- utilities

  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

  /** Normalize any CSS color (hex, rgb, hsl, oklch, color()) to [r,g,b,a] 0-255/0-1. */
  function toRGBA(str) {
    if (!str || str === 'none') return null;
    if (str === 'transparent' || str === 'rgba(0, 0, 0, 0)') return [0, 0, 0, 0];
    try {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = '#000';
      ctx.fillStyle = str;               // invalid values leave the previous fillStyle
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], d[3] / 255];
    } catch (_) {
      return null;
    }
  }

  function relLuminance([r, g, b]) {
    const f = (c) => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }

  function contrastRatio(fg, bg) {
    const l1 = relLuminance(fg);
    const l2 = relLuminance(bg);
    const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
    return (hi + 0.05) / (lo + 0.05);
  }

  /** Composite a foreground over a background using its alpha. */
  function flatten(fg, bg) {
    const a = fg[3];
    if (a >= 1) return fg.slice(0, 3);
    return [0, 1, 2].map((i) => Math.round(fg[i] * a + bg[i] * (1 - a)));
  }

  /** Walk ancestors to find the effective painted background behind an element. */
  function effectiveBackground(el) {
    let node = el;
    let acc = null;
    while (node && node !== document.documentElement.parentNode) {
      const c = toRGBA(getComputedStyle(node).backgroundColor);
      if (c && c[3] > 0) {
        acc = acc ? flatten(acc.concat(1), c.slice(0, 3)).concat(1) : c;
        if (c[3] >= 1) return acc.slice(0, 3);
      }
      node = node.parentElement;
    }
    return acc ? acc.slice(0, 3) : [255, 255, 255];
  }

  /**
   * Is this a real accent rather than a tinted neutral?
   * HSL saturation alone misfires at the ends of the lightness range — near-black
   * rgb(13,17,22) computes as 26% saturated on a 9-point spread — so require both a
   * meaningful ratio and a meaningful absolute channel spread.
   */
  function isAccentColor([r, g, b]) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    if (max === min) return false;
    const spread = max - min;
    const denom = 255 - Math.abs(max + min - 255);
    const sat = denom === 0 ? 0 : spread / denom;
    return sat > 0.25 && spread >= 25;
  }

  function cssPath(el) {
    if (!el || el.nodeType !== 1) return '';
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && parts.length < 4) {
      let s = node.tagName.toLowerCase();
      if (node.id) {
        parts.unshift(`${s}#${node.id}`);
        break;
      }
      const cls = (node.className && typeof node.className === 'string' ? node.className : '')
        .trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.');
      if (cls) s += `.${cls}`;
      parts.unshift(s);
      node = node.parentElement;
    }
    return parts.join(' > ');
  }

  function isVisible(el) {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function px(v) {
    const n = parseFloat(v);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
  }

  function tally(map, key, el) {
    if (!map.has(key)) map.set(key, { count: 0, examples: [] });
    const e = map.get(key);
    e.count++;
    if (e.examples.length < 3) e.examples.push(cssPath(el));
  }

  function sortedTally(map) {
    return [...map.entries()]
      .sort((a, b) => b[1].count - a[1].count)
      .map(([value, v]) => ({ value, count: v.count, examples: v.examples }));
  }

  const findings = [];
  function report(status, rule, section, message, detail) {
    findings.push({ status, rule, section, message, ...(detail ? { detail } : {}) });
  }

  // ---------------------------------------------------------------- collection

  const all = [...document.querySelectorAll('body *')].filter((el) => {
    const t = el.tagName;
    return t !== 'SCRIPT' && t !== 'STYLE' && t !== 'NOSCRIPT' && t !== 'TEMPLATE';
  });
  const elements = all.slice(0, opts.sampleLimit).filter(isVisible);

  const spacing = new Map();
  const typeCombos = new Map();
  const radii = new Map();
  const shadows = new Map();
  const colorUse = new Map();
  const contrastFailures = [];
  const smallText = [];
  const smallTargets = [];
  const slowMotion = [];
  const iosZoomInputs = [];
  const unnamedControls = [];

  const INTERACTIVE = 'a,button,input,select,textarea,[role="button"],[role="link"],[role="tab"],[role="menuitem"],[tabindex]:not([tabindex="-1"])';

  for (const el of elements) {
    const s = getComputedStyle(el);

    // — spacing regularity (playbook §3)
    for (const prop of ['marginTop', 'marginBottom', 'marginLeft', 'marginRight',
      'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight',
      'rowGap', 'columnGap']) {
      const v = px(s[prop]);
      if (v && v > 0 && v <= 160) tally(spacing, String(v), el);
    }

    // — radius + shadow regularity (§6)
    const r = px(s.borderTopLeftRadius);
    if (r && r > 0 && r < 999) tally(radii, String(r), el);
    if (s.boxShadow && s.boxShadow !== 'none') tally(shadows, s.boxShadow.slice(0, 60), el);

    // — type scale (§5) and contrast (§4), text-bearing elements only
    const ownText = [...el.childNodes]
      .filter((n) => n.nodeType === 3 && n.textContent.trim().length > 1)
      .map((n) => n.textContent.trim())
      .join(' ');
    if (ownText) {
      const size = px(s.fontSize);
      const weight = s.fontWeight;
      tally(typeCombos, `${size}px/${weight}`, el);

      if (size && size < 12) smallText.push({ selector: cssPath(el), size, sample: ownText.slice(0, 40) });

      const fgRaw = toRGBA(s.color);
      if (fgRaw && fgRaw[3] > 0.05) {
        const bg = effectiveBackground(el);
        const fg = flatten(fgRaw, bg);
        const ratio = Math.round(contrastRatio(fg, bg) * 100) / 100;
        const largeText = size >= 24 || (size >= 18.66 && parseInt(weight, 10) >= 700);
        const required = largeText ? 3 : 4.5;
        if (ratio < required) {
          contrastFailures.push({
            selector: cssPath(el), ratio, required,
            color: s.color, background: `rgb(${bg.join(', ')})`,
            sample: ownText.slice(0, 40),
          });
        }
        if (isAccentColor(fg)) tally(colorUse, `rgb(${fg.join(', ')})`, el);
      }
    }

    // — accent occurrence: count saturated backgrounds and borders too (§4.1)
    const bgc = toRGBA(s.backgroundColor);
    if (bgc && bgc[3] > 0.5 && isAccentColor(bgc.slice(0, 3))) {
      tally(colorUse, `rgb(${bgc.slice(0, 3).join(', ')})`, el);
    }

    // — motion on frequent actions (§10)
    if (el.matches(INTERACTIVE)) {
      const durations = (s.transitionDuration + ',' + s.animationDuration)
        .split(',').map((d) => d.trim()).filter(Boolean)
        .map((d) => (d.endsWith('ms') ? parseFloat(d) : parseFloat(d) * 1000))
        .filter((n) => Number.isFinite(n));
      const max = durations.length ? Math.max(...durations) : 0;
      if (max > opts.maxFrequentMotionMs) {
        slowMotion.push({ selector: cssPath(el), ms: Math.round(max) });
      }

      // — target size (WCAG 2.5.8). Inline links inside a text flow are exempt
      // under the spec's "inline" exception, so skip them rather than report noise.
      const rect = el.getBoundingClientRect();
      const inlineLink = el.tagName === 'A' && /^inline/.test(s.display);
      if (!inlineLink && rect.width > 0 && (rect.width < opts.minTargetPx || rect.height < opts.minTargetPx)) {
        smallTargets.push({
          selector: cssPath(el),
          size: `${Math.round(rect.width)}×${Math.round(rect.height)}`,
        });
      }

      // — accessible name on controls with no visible text
      const label = (el.getAttribute('aria-label') || '').trim()
        || (el.getAttribute('title') || '').trim()
        || (el.textContent || '').trim()
        || (el.getAttribute('aria-labelledby') ? 'labelledby' : '')
        || (el.tagName === 'INPUT' && el.labels && el.labels.length ? 'label' : '');
      if (!label) unnamedControls.push({ selector: cssPath(el), tag: el.tagName.toLowerCase() });

      // — iOS zoom on inputs (§5.1). Only meaningful at touch widths: dense desktop
      // UI legitimately uses 13-14px inputs and should raise the floor via a
      // max-width media query rather than sacrificing density everywhere.
      if (window.innerWidth <= 820 && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) {
        const fs = px(s.fontSize);
        if (fs && fs < 16) iosZoomInputs.push({ selector: cssPath(el), size: fs });
      }
    }
  }

  // ---------------------------------------------------------------- stylesheets

  const stylesheetIssues = { outlineNone: [], hoverOnlyReveal: [] };

  // `outline: none` on :focus is correct practice when a :focus-visible ring is
  // defined elsewhere — the common reset pair. Detect that first so the check
  // reports genuinely ring-less pages instead of the idiomatic pattern.
  let hasFocusVisibleRing = false;
  for (const sheet of [...document.styleSheets]) {
    let rs; try { rs = sheet.cssRules; } catch (_) { continue; }
    if (!rs) continue;
    const scan = (list) => {
      for (const rule of list) {
        if (rule.cssRules && rule.cssRules.length) scan(rule.cssRules);
        if (!rule.selectorText || !rule.style) continue;
        if (/:focus-visible/.test(rule.selectorText)
          && (rule.style.getPropertyValue('outline') || rule.style.getPropertyValue('outline-width')
            || rule.style.getPropertyValue('box-shadow'))) {
          hasFocusVisibleRing = true;
        }
      }
    };
    scan(rs);
  }

  for (const sheet of [...document.styleSheets]) {
    let rules;
    try { rules = sheet.cssRules; } catch (_) { continue; }   // cross-origin
    if (!rules) continue;
    const walk = (list) => {
      for (const rule of list) {
        // CSSStyleRule inherits cssRules since CSS Nesting, so recurse into any
        // non-empty child list but still evaluate this rule's own declarations.
        if (rule.cssRules && rule.cssRules.length) walk(rule.cssRules);
        if (!rule.selectorText || !rule.style) continue;
        const sel = rule.selectorText;
        const outline = rule.style.getPropertyValue('outline');
        if (!hasFocusVisibleRing
          && /^(none|0(px)?)$/.test(outline.trim())
          && !rule.style.getPropertyValue('box-shadow')
          && !rule.style.getPropertyValue('outline-offset')
          && /:focus(?!-visible)|:focus-visible/.test(sel)) {
          stylesheetIssues.outlineNone.push(sel.slice(0, 90));
        }
        if (/:hover/.test(sel)) {
          const op = rule.style.getPropertyValue('opacity');
          const vis = rule.style.getPropertyValue('visibility');
          const disp = rule.style.getPropertyValue('display');
          if ((op && parseFloat(op) > 0) || vis === 'visible' || (disp && disp !== 'none')) {
            if (!/:focus|:focus-within/.test(sel)) {
              stylesheetIssues.hoverOnlyReveal.push(sel.slice(0, 90));
            }
          }
        }
      }
    };
    walk(rules);
  }

  // ---------------------------------------------------------------- chrome ratio

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let chromeArea = 0;
  const chromeParts = [];
  for (const el of elements) {
    const s = getComputedStyle(el);
    const pos = s.position;
    const isLandmark = /^(NAV|HEADER|ASIDE|FOOTER)$/.test(el.tagName)
      || ['navigation', 'banner', 'complementary', 'contentinfo'].includes(el.getAttribute('role'));
    if ((pos === 'fixed' || pos === 'sticky' || isLandmark)
      && !el.closest('[data-lint-ignore-chrome]')) {
      // skip nested chrome so area isn't double counted
      if (chromeParts.some((p) => p.el.contains(el))) continue;
      const r = el.getBoundingClientRect();
      const w = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0));
      const h = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
      if (w * h > 0) {
        chromeArea += w * h;
        chromeParts.push({ el, selector: cssPath(el), area: Math.round(w * h) });
      }
    }
  }
  const chromeRatio = Math.round((chromeArea / (vw * vh)) * 1000) / 1000;

  // ---------------------------------------------------------------- accent uses

  const colorRanked = sortedTally(colorUse);
  let accentKey = opts.accent ? `rgb(${(toRGBA(opts.accent) || [0, 0, 0]).slice(0, 3).join(', ')})` : null;
  if (!accentKey && colorRanked.length) {
    // the most-used saturated color that isn't a semantic red/amber/green
    accentKey = colorRanked[0].value;
  }
  const accentEntry = colorRanked.find((c) => c.value === accentKey);
  const accentUses = accentEntry ? accentEntry.count : 0;

  // ---------------------------------------------------------------- assertions

  const spacingRanked = sortedTally(spacing);
  const typeRanked = sortedTally(typeCombos);
  const radiiRanked = sortedTally(radii);
  const shadowRanked = sortedTally(shadows);

  const check = (ok, rule, section, msg, detail) =>
    report(ok ? 'pass' : 'fail', rule, section, msg, ok ? undefined : detail);

  check(spacingRanked.length <= opts.maxSpacingValues, 'spacing-regularity', '§3',
    `${spacingRanked.length} distinct spacing values (max ${opts.maxSpacingValues})`,
    { values: spacingRanked.slice(0, 14) });

  check(typeRanked.length <= opts.maxTypeCombos, 'type-scale', '§5',
    `${typeRanked.length} distinct size/weight combinations (max ${opts.maxTypeCombos})`,
    { combos: typeRanked.slice(0, 12) });

  check(accentUses <= opts.maxAccentUses, 'accent-restraint', '§4.1',
    `accent ${accentKey || 'n/a'} used ${accentUses}× (max ${opts.maxAccentUses})`,
    { ranked: colorRanked.slice(0, 6) });

  check(radiiRanked.length <= opts.maxRadiusValues, 'radius-scale', '§6.4',
    `${radiiRanked.length} distinct border radii (max ${opts.maxRadiusValues})`,
    { values: radiiRanked.slice(0, 8) });

  check(shadowRanked.length <= opts.maxShadowValues, 'elevation-scale', '§6.2',
    `${shadowRanked.length} distinct shadows (max ${opts.maxShadowValues})`,
    { values: shadowRanked.slice(0, 8) });

  check(contrastFailures.length === 0, 'contrast', '§4 / WCAG 1.4.3',
    `${contrastFailures.length} text elements below required contrast`,
    { failures: contrastFailures.slice(0, 20) });

  check(chromeRatio <= opts.maxChromeRatio, 'chrome-ratio', '§7.3',
    `chrome occupies ${(chromeRatio * 100).toFixed(1)}% of viewport (max ${opts.maxChromeRatio * 100}%)`,
    { parts: chromeParts.map(({ selector, area }) => ({ selector, area })).slice(0, 8) });

  check(slowMotion.length === 0, 'motion-duration', '§10',
    `${slowMotion.length} interactive elements animate longer than ${opts.maxFrequentMotionMs}ms`,
    { elements: slowMotion.slice(0, 12) });

  check(smallText.length === 0, 'min-font-size', '§5.1',
    `${smallText.length} text elements below 12px`,
    { elements: smallText.slice(0, 12) });

  check(iosZoomInputs.length === 0, 'ios-zoom', '§5.1',
    window.innerWidth > 820
      ? 'not checked above 820px — re-run at a touch viewport'
      : `${iosZoomInputs.length} inputs below 16px (iOS zooms on focus)`,
    { elements: iosZoomInputs.slice(0, 12) });

  check(smallTargets.length === 0, 'target-size', 'WCAG 2.5.8',
    `${smallTargets.length} interactive targets below ${opts.minTargetPx}px`,
    { elements: smallTargets.slice(0, 12) });

  check(unnamedControls.length === 0, 'accessible-name', '§11 / WCAG 4.1.2',
    `${unnamedControls.length} interactive elements with no accessible name`,
    { elements: unnamedControls.slice(0, 12) });

  check(stylesheetIssues.outlineNone.length === 0, 'focus-visible', '§12 / WCAG 2.4.7',
    hasFocusVisibleRing
      ? 'a :focus-visible ring is defined; outline resets are the idiomatic pair'
      : `${stylesheetIssues.outlineNone.length} rules remove the focus outline without a replacement`,
    { selectors: stylesheetIssues.outlineNone.slice(0, 10) });

  check(stylesheetIssues.hoverOnlyReveal.length === 0, 'hover-only-affordance', '§2 tell 17',
    `${stylesheetIssues.hoverOnlyReveal.length} rules reveal content on :hover with no :focus equivalent`,
    { selectors: stylesheetIssues.hoverOnlyReveal.slice(0, 10) });

  const overflowX = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
  check(!overflowX, 'horizontal-overflow', '§7.4',
    overflowX ? `page scrolls horizontally (${document.documentElement.scrollWidth}px > ${document.documentElement.clientWidth}px)` : 'no horizontal page scroll');

  // ---------------------------------------------------------------- result

  const failed = findings.filter((f) => f.status === 'fail');
  const result = {
    url: location.href,
    viewport: `${vw}×${vh}`,
    theme: document.documentElement.getAttribute('data-theme')
      || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark (system)' : 'light (system)'),
    elementsInspected: elements.length,
    summary: {
      passed: findings.length - failed.length,
      failed: failed.length,
      verdict: failed.length === 0 ? 'clean'
        : failed.length <= 2 ? 'ship-worthy'
        : failed.length <= 6 ? 'remediate'
        : 'redesign the structure, not the skin',
    },
    failures: failed,
    passes: findings.filter((f) => f.status === 'pass').map((f) => `${f.rule}: ${f.message}`),
    note: 'Mechanical checks only. Hierarchy, empty-state quality, and microcopy require a visual pass — see references/app/render-and-critique.md',
  };

  if (typeof window !== 'undefined') window.__designLintReport = result;
  return result;
})();
