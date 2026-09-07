#!/usr/bin/env node
/**
 * design-lint-cli.mjs — run design-lint.js against a URL across viewports and themes.
 *
 *   node scripts/design-lint-cli.mjs http://localhost:3000/deployments
 *   node scripts/design-lint-cli.mjs <url> --viewports 1440x900,768x1024,375x812
 *   node scripts/design-lint-cli.mjs <url> --themes light,dark --accent '#3b5bdb'
 *   node scripts/design-lint-cli.mjs <url> --json report.json
 *   node scripts/design-lint-cli.mjs <url> --shot out/           # also save screenshots
 *
 * Requires playwright (`npx playwright install chromium` once). If playwright is not
 * installed the script says so and prints the two dependency-free alternatives rather
 * than failing obscurely.
 *
 * Exit code is the number of failing checks (capped at 250), so CI can gate on it.
 */

import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const LINT_SRC = readFileSync(join(HERE, 'design-lint.js'), 'utf8');

const args = process.argv.slice(2);
const url = args.find((a) => !a.startsWith('--'));
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i !== -1 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : fallback;
};

if (!url) {
  console.error(`usage: node scripts/design-lint-cli.mjs <url> [--viewports WxH,...] [--themes light,dark]
                                       [--accent <css-color>] [--json <file>] [--shot <dir>]`);
  process.exit(2);
}

const viewports = flag('viewports', '1440x900,768x1024,375x812')
  .split(',')
  .map((v) => {
    const [w, h] = v.toLowerCase().split('x').map(Number);
    return { width: w, height: h, label: v };
  });
const themes = flag('themes', 'light,dark').split(',');
const accent = flag('accent', null);
const jsonOut = flag('json', null);
const shotDir = flag('shot', null);

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch (_) {
  console.error(`design-lint: playwright is not installed.

  Install it:      npm i -D playwright && npx playwright install chromium

  Or run the linter without any dependency:
    • DevTools console — paste the contents of scripts/design-lint.js
    • Chrome MCP       — pass the same contents to mcp__claude-in-chrome__javascript_tool
`);
  process.exit(2);
}

const browser = await chromium.launch();
const runs = [];

for (const theme of themes) {
  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      colorScheme: theme,
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    } catch (err) {
      console.error(`design-lint: could not load ${url} — ${err.message}`);
      await context.close();
      continue;
    }
    // Honour an explicit theme attribute too, so a page with its own toggle is tested
    // in the state we asked for rather than whatever it persisted.
    await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
    if (accent) await page.evaluate((a) => { window.__designLintOptions = { accent: a }; }, accent);
    await page.waitForTimeout(250);

    const report = await page.evaluate(LINT_SRC);
    report.viewportLabel = vp.label;
    report.themeRequested = theme;
    runs.push(report);

    if (shotDir) {
      mkdirSync(resolve(shotDir), { recursive: true });
      const name = `${theme}-${vp.label}.png`;
      await page.screenshot({ path: join(resolve(shotDir), name), fullPage: true });
      report.screenshot = join(shotDir, name);
    }
    await context.close();
  }
}

await browser.close();

// ------------------------------------------------------------------ output

const RESET = '\x1b[0m', RED = '\x1b[31m', GREEN = '\x1b[32m', DIM = '\x1b[2m', BOLD = '\x1b[1m';
let totalFailures = 0;

for (const r of runs) {
  const head = `${r.themeRequested} · ${r.viewportLabel}`;
  const verdict = r.summary.failed === 0 ? `${GREEN}clean${RESET}` : `${RED}${r.summary.verdict}${RESET}`;
  console.log(`\n${BOLD}${head}${RESET}  ${r.summary.passed} passed, ${r.summary.failed} failed — ${verdict}`);
  if (r.screenshot) console.log(`${DIM}  screenshot: ${r.screenshot}${RESET}`);
  for (const f of r.failures) {
    totalFailures++;
    console.log(`  ${RED}✕${RESET} ${BOLD}${f.rule}${RESET} ${DIM}(${f.section})${RESET} — ${f.message}`);
    if (f.detail) {
      const first = Object.entries(f.detail)[0];
      if (first) {
        const items = Array.isArray(first[1]) ? first[1].slice(0, 4) : [first[1]];
        for (const it of items) {
          const line = typeof it === 'object'
            ? Object.entries(it).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(' ')
            : String(it);
          console.log(`      ${DIM}${line.slice(0, 140)}${RESET}`);
        }
      }
    }
  }
}

console.log(`\n${BOLD}${totalFailures}${RESET} failing checks across ${runs.length} run(s).`);
console.log(`${DIM}Mechanical checks only — run the visual pass in references/app/render-and-critique.md next.${RESET}`);

if (jsonOut) {
  writeFileSync(resolve(jsonOut), JSON.stringify({ url, runs }, null, 2));
  console.log(`${DIM}wrote ${jsonOut}${RESET}`);
}

process.exit(Math.min(totalFailures, 250));
