#!/usr/bin/env node
// hype-psi: PageSpeed Insights (lab, Lighthouse) + CrUX (field, p75 of URL and origin) for ad-hoc audits.
// GrowthOps already measures key landings daily (growthops/landing_speed.py, docs/VELOCIDAD.md); use this for audits,
// before/after a fix, or sites GrowthOps doesn't track.
// Usage: node psi.mjs --urls https://a.com,https://a.com/x [--strategy mobile|desktop|both] [--runs 3] [--out results/name]
//        [--retries 5] [--no-fallback] [--local]
// Each PSI run is retried (PSI answers 502 or times out on heavy pages). If a URL/strategy gets no PSI run at all, it is
// measured with local Lighthouse (same version, data beacons blocked) and marked source: 'lighthouse-local'.
// Never compare a PSI number with a local one: keep each before/after series on one source.
// Key: PSI_KEY env var, or the macOS Keychain item shared with GrowthOps (service growthops-pagespeed, account api-key).
// The key is never written to disk by this script.
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync, readFileSync, rmSync, mkdtempSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { extract, summarize, lighthouseArgs } from './psi-lib.mjs';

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

const retries = Number(args.retries || 5);
const fallback = args['no-fallback'] !== 'true';
const onlyLocal = args.local === 'true';  // whole series on local Lighthouse, e.g. when PSI keeps failing for a site
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = [];

async function psiOnce(url, strategy) {
  const endpoint = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
  endpoint.searchParams.set('url', url);
  endpoint.searchParams.set('strategy', strategy);
  endpoint.searchParams.set('category', 'performance');
  if (apiKey) endpoint.searchParams.set('key', apiKey);
  const res = await fetch(endpoint, { signal: AbortSignal.timeout(240000) });
  if (!res.ok) throw new Error(`PSI ${res.status}`);
  return extract(await res.json());
}

async function psiRuns(url, strategy) {
  const results = [];
  for (let i = 0; i < runs; i++) {
    for (let a = 1; a <= retries; a++) {
      try { results.push(await psiOnce(url, strategy)); break; }
      catch (err) { log.push(`${strategy} ${url} corrida ${i + 1} intento ${a}: ${err.message}`); if (a < retries) await sleep(15000 * a); }
    }
  }
  return results;
}

function localRuns(url, strategy) {
  const dir = mkdtempSync(join(tmpdir(), 'hype-psi-'));
  const results = [];
  try {
    for (let i = 0; i < runs; i++) {
      const out = join(dir, `${strategy}-${i}.json`);
      try {
        execFileSync('npx', lighthouseArgs(url, strategy, out), { stdio: 'ignore', timeout: 300000 });
        results.push({ ...extract({ lighthouseResult: JSON.parse(readFileSync(out, 'utf8')) }), field_url: null, field_origin: null });
      } catch (err) { log.push(`${strategy} ${url} Lighthouse local corrida ${i + 1}: ${err.message.split('\n')[0]}`); }
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
  return results;
}

async function measure(url, strategy) {
  const psi = onlyLocal ? [] : await psiRuns(url, strategy);
  if (psi.length) return { url, strategy, source: 'pagespeed', ...summarize(psi) };
  if (!fallback && !onlyLocal) return { url, strategy, source: null, runs: 0 };
  const local = localRuns(url, strategy);
  return local.length ? { url, strategy, source: 'lighthouse-local', ...summarize(local) } : { url, strategy, source: null, runs: 0 };
}

// PSI calls run in parallel per URL/strategy; local Lighthouse runs one at a time (execFileSync) so runs don't compete for CPU.
const report = await Promise.all(urls.flatMap(url => strategies.map(strategy => measure(url, strategy))));
const json = JSON.stringify({ date: new Date().toISOString(), keyUsed: Boolean(apiKey), report, failures: log }, null, 1);
if (args.out) { mkdirSync(dirname(args.out), { recursive: true }); writeFileSync(`${args.out}.json`, json); console.log(`Escrito: ${args.out}.json`); }
else console.log(json);
for (const r of report) console.error(`${r.source ?? 'SIN DATOS'} ${r.strategy} ${r.url}: ${r.runs} corridas${r.score != null ? `, puntaje ${r.score}` : ''}`);
if (report.some(r => !r.runs)) process.exitCode = 1;
