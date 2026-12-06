#!/usr/bin/env node
// hype-perf-budget: lab measurement of main-thread blocking (approx. TBT from long tasks), LCP, FPS, bytes, heap and
// canvas per route, desktop 1440x900 and mobile 390x844 with CPU 4x, N runs (median), with and/or without third parties.
// Generalized from hype-digital_web/scripts/perf-budget.mjs (T-29, 2026-12-04).
//
// Usage:
//   node perf-budget.mjs --base https://example.com --routes /,/contacto --runs 5 --product landing \
//        [--third-parties with|without|both] [--block 'regex'] [--channel chrome] [--out results/name]
// Playwright is resolved from the current working directory (run it from a project that has `playwright` or
// `@playwright/test` installed) or from this repo if you ran `npm i -D playwright` here.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THIRD_PARTY_PATTERN, aggregate, evaluate, loadBudgets, toMarkdown } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => {
  if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : 'true']);
  return acc;
}, []));
const base = (args.base || process.env.PERF_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const routes = (args.routes || process.env.ROUTES || '/').split(',');
const runs = Number(args.runs || 3);
const product = args.product || 'landing';
const mode = args['third-parties'] || 'with';
const blockExtra = args.block || process.env.BLOCK || '';
const out = args.out || '';

function loadPlaywright() {
  for (const from of [join(process.cwd(), 'noop.js'), join(here, 'noop.js')]) {
    const req = createRequire(from);
    for (const name of ['playwright', '@playwright/test']) {
      try { return req(name); } catch { /* try next */ }
    }
  }
  throw new Error('Playwright not found. Run from a project with playwright installed, or `npm i -D playwright` in this repo.');
}

const { chromium } = loadPlaywright();
const profiles = [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, cpu: 1, mobile: false },
  { name: 'mobile4x', viewport: { width: 390, height: 844 }, cpu: 4, mobile: true },
];
const variants = mode === 'both' ? [true, false] : [mode !== 'without'];
const launch = { args: ['--enable-gpu', '--ignore-gpu-blocklist'] };
if (args.channel) launch.channel = args.channel;
const browser = await chromium.launch(launch);
const raw = [];
for (const thirdParties of variants) for (const p of profiles) for (const route of routes) for (let n = 0; n < runs; n++) {
  const ctx = await browser.newContext({ viewport: p.viewport, isMobile: p.mobile, hasTouch: p.mobile, deviceScaleFactor: p.mobile ? 3 : 1, userAgent: undefined });
  const page = await ctx.newPage();
  const block = [thirdParties ? '' : THIRD_PARTY_PATTERN, blockExtra].filter(Boolean).join('|');
  if (block) await page.route(new RegExp(block), r => r.abort());
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: p.cpu });
  let js = 0, total = 0, media = 0;
  const types = new Map();
  cdp.on('Network.responseReceived', e => types.set(e.requestId, e.type));
  cdp.on('Network.loadingFinished', e => {
    total += e.encodedDataLength;
    const t = types.get(e.requestId);
    if (t === 'Script') js += e.encodedDataLength;
    if (t === 'Media' || t === 'Image') media += e.encodedDataLength;
  });
  await page.addInitScript(() => {
    window.__lt = 0; window.__lcp = 0;
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt += Math.max(0, e.duration - 50); }).observe({ type: 'longtask', buffered: true });
    new PerformanceObserver(l => { const e = l.getEntries().at(-1); window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  await page.goto(base + route, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(3000);
  const fps = await page.evaluate(() => new Promise(res => { let n = 0; const s = performance.now(); const f = () => { n++; if (performance.now() - s < 2000) requestAnimationFrame(f); else res(n / ((performance.now() - s) / 1000)); }; requestAnimationFrame(f); }));
  const m = await page.evaluate(() => ({ lcp: window.__lcp, tbt: window.__lt, heap: performance.memory ? performance.memory.usedJSHeapSize : 0, canvas: document.querySelectorAll('canvas').length, video: document.querySelectorAll('video').length }));
  raw.push({ profile: p.name, route, thirdParties, run: n + 1, lcp_ms: Math.round(m.lcp), tbt_ms: Math.round(m.tbt), fps: Math.round(fps), js_kb: Math.round(js / 1024), media_kb: Math.round(media / 1024), total_kb: Math.round(total / 1024), heap_mb: +(m.heap / 1048576).toFixed(1), canvas: m.canvas, video: m.video });
  await ctx.close();
}
await browser.close();

const rows = aggregate(raw);
const verdict = evaluate(rows, loadBudgets(join(here, '..', 'budgets.json')), product);
const meta = { base, date: new Date().toISOString(), runs, product, mode };
console.table(rows.map(({ tbt_range, ...r }) => r));
const md = toMarkdown(meta, rows, verdict);
if (out) {
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(`${out}.json`, JSON.stringify({ meta, rows, raw, verdict }, null, 1));
  writeFileSync(`${out}.md`, md);
  console.log(`Escrito: ${out}.json y ${out}.md`);
} else {
  console.log(md);
}
process.exit(verdict.pass ? 0 : 1);
