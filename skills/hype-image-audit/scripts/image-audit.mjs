#!/usr/bin/env node
// hype-image-audit: list the images a page actually loads (transfer size, natural vs rendered width, format, lazy,
// above the fold, LCP) and suggest compression with the owner's imgs-optimizer. Read-only: it never changes the site.
// Usage: node image-audit.mjs --url https://example.com/ [--mobile] [--out results/name]
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { classify, summary } from './image-lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => {
  if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : 'true']);
  return acc;
}, []));
if (!args.url) { console.error('Falta --url'); process.exit(2); }

function loadPlaywright() {
  for (const from of [join(process.cwd(), 'noop.js'), join(here, 'noop.js')]) {
    const req = createRequire(from);
    for (const name of ['playwright', '@playwright/test']) { try { return req(name); } catch { /* next */ } }
  }
  throw new Error('Playwright not found. Run from a project with playwright installed.');
}
const { chromium } = loadPlaywright();
const mobile = args.mobile === 'true';
const browser = await chromium.launch();
const ctx = await browser.newContext(mobile ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const sizes = new Map();
page.on('response', async res => {
  if (res.request().resourceType() !== 'image') return;
  try { const body = await res.body(); sizes.set(res.url(), Math.round(body.length / 1024)); } catch { /* opaque */ }
});
await page.addInitScript(() => { window.__lcpEl = null; new PerformanceObserver(l => { const e = l.getEntries().at(-1); window.__lcpEl = e?.element || null; }).observe({ type: 'largest-contentful-paint', buffered: true }); });
await page.goto(args.url, { waitUntil: 'load', timeout: 60000 });
await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); });
await page.waitForTimeout(1500);
const imgs = await page.evaluate(() => [...document.images].filter(i => i.currentSrc).map(i => {
  const r = i.getBoundingClientRect();
  const src = i.currentSrc;
  const ext = (src.split('?')[0].split('.').pop() || '').toLowerCase();
  return { url: src, naturalWidth: i.naturalWidth, renderedWidth: Math.round(r.width), dpr: window.devicePixelRatio, format: ext, loading: i.loading, aboveFold: r.top + window.scrollY < window.innerHeight, isLcp: window.__lcpEl === i };
}));
await browser.close();
const rows = imgs.map(i => classify({ ...i, transferKb: sizes.get(i.url) ?? 0 }));
const result = { url: args.url, date: new Date().toISOString(), profile: mobile ? 'mobile' : 'desktop', summary: summary(rows), images: rows.sort((a, b) => b.transferKb - a.transferKb) };
const json = JSON.stringify(result, null, 1);
if (args.out) { mkdirSync(dirname(args.out), { recursive: true }); writeFileSync(`${args.out}.json`, json); console.log(`Escrito: ${args.out}.json`); }
console.table(rows.filter(r => r.issues.length).map(r => ({ kB: r.transferKb, ancho: `${r.naturalWidth}→${r.needed}`, formato: r.format, problemas: r.issues.length, url: r.url.slice(0, 60) })));
console.log(result.summary);
