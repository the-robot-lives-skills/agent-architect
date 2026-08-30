#!/usr/bin/env node
// WCAG 2.2 contrast-ratio checker for theme tuning (no dependencies).
// Usage: node check-contrast.mjs <hex> <hex> [more pairs...]
//   node check-contrast.mjs "#000" "#fff"          -> 21:1
//   node check-contrast.mjs f5efe8 1a1512 --all    -> also print AA/AAA verdicts
// Math: relative luminance per sRGB linearization, ratio = (L1+0.05)/(L2+0.05).

function parseHex(hex) {
  let h = hex.replace(/^#/, '').trim();
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`invalid hex: ${hex}`);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}

// sRGB channel -> linear (WCAG 2.2 threshold 0.04045)
function linear(c) {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const [r, g, b] = parseHex(hex).map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a, b) {
  const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (hi + 0.05) / (lo + 0.05);
}

const args = process.argv.slice(2);
const verbose = args.includes('--all');
const colors = args.filter((a) => a !== '--all');
if (colors.length < 2 || colors.length % 2 !== 0) {
  console.error('usage: node check-contrast.mjs <hex> <hex> [...more pairs] [--all]');
  process.exit(1);
}

for (let i = 0; i < colors.length; i += 2) {
  const ratio = contrastRatio(colors[i], colors[i + 1]);
  let line = `${colors[i]} vs ${colors[i + 1]}: ${ratio.toFixed(2)}:1`;
  if (verbose) {
    const verdicts = [
      ratio >= 4.5 ? 'AA-text pass' : 'AA-text FAIL',
      ratio >= 3 ? 'large-text/UI pass' : 'large-text/UI FAIL',
      ratio >= 7 ? 'AAA pass' : 'AAA FAIL',
    ];
    line += `  (${verdicts.join(', ')})`;
  }
  console.log(line);
}
