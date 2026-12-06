#!/usr/bin/env node
// hype-psi: PageSpeed Insights (lab, Lighthouse) + CrUX (field, p75 of URL and origin) for ad-hoc audits.
// GrowthOps already measures key landings daily (growthops/landing_speed.py, docs/VELOCIDAD.md); use this for audits,
// before/after a fix, or sites GrowthOps doesn't track.
// Usage: node psi.mjs --urls https://a.com,https://a.com/x [--strategy mobile|desktop|both] [--runs 3] [--out results/name]
// Key: PSI_KEY env var, or the macOS Keychain item shared with GrowthOps (service growthops-pagespeed, account api-key).
// The key is never written to disk by this script.
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { extract, summarize } from './psi-lib.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => {
  if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : 'true']);
  return acc;
}, []));
const urls = (args.urls || '').split(',').filter(Boolean);
if (!urls.length) { console.error('Falta --urls'); process.exit(2); }
const strategies = args.strategy === 'both' ? ['mobile', 'desktop'] : [args.strategy || 'mobile'];
const runs = Number(args.runs || 3);

function key() {
  if (process.env.PSI_KEY) return process.env.PSI_KEY;
  try { return execFileSync('security', ['find-generic-password', '-s', 'growthops-pagespeed', '-a', 'api-key', '-w'], { encoding: 'utf8' }).trim(); }
  catch { return ''; }
}
const apiKey = key();

async function run(url, strategy) {
  const endpoint = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
  endpoint.searchParams.set('url', url);
  endpoint.searchParams.set('strategy', strategy);
  endpoint.searchParams.set('category', 'performance');
  if (apiKey) endpoint.searchParams.set('key', apiKey);
  const res = await fetch(endpoint);
  if (!res.ok) throw new Error(`PSI ${res.status} [${strategy}] ${url}: ${(await res.text()).slice(0, 300)}`);
  return extract(await res.json());
}

const report = [];
for (const url of urls) for (const strategy of strategies) {
  const results = [];
  for (let i = 0; i < runs; i++) results.push(await run(url, strategy));
  report.push({ url, strategy, ...summarize(results) });
}
const json = JSON.stringify({ date: new Date().toISOString(), keyUsed: Boolean(apiKey), report }, null, 1);
if (args.out) { mkdirSync(dirname(args.out), { recursive: true }); writeFileSync(`${args.out}.json`, json); console.log(`Escrito: ${args.out}.json`); }
else console.log(json);
