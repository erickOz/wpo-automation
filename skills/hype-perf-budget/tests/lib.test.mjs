import { test } from 'node:test';
import assert from 'node:assert/strict';
import { median, aggregate, evaluate, toMarkdown, THIRD_PARTY_PATTERN } from '../scripts/lib.mjs';

const budgets = { products: { landing: { critical: true, mobile4x: { tbt_ms: 300 }, desktop: { tbt_ms: 20 } } } };

test('median handles odd, even and empty lists', () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 3, 2]), 2.5);
  assert.equal(median([]), null);
  assert.equal(median([null, 5]), 5);
});

test('aggregate takes the median per profile, route and variant and keeps the TBT range', () => {
  const runs = [450, 480, 470].map(t => ({ profile: 'mobile4x', route: '/', thirdParties: true, tbt_ms: t, lcp_ms: 800, heap_mb: 16.7 }));
  const [row] = aggregate(runs);
  assert.equal(row.tbt_ms, 470);
  assert.deepEqual(row.tbt_range, [450, 480]);
  assert.equal(row.runs, 3);
});

test('evaluate judges only rows with third parties and reports each failure', () => {
  const rows = [
    { profile: 'mobile4x', route: '/', thirdParties: true, tbt_ms: 581 },
    { profile: 'mobile4x', route: '/', thirdParties: false, tbt_ms: 999 },
    { profile: 'desktop', route: '/', thirdParties: true, tbt_ms: 3 },
  ];
  const v = evaluate(rows, budgets, 'landing');
  assert.equal(v.pass, false);
  assert.equal(v.failures.length, 1);
  assert.deepEqual(v.failures[0], { profile: 'mobile4x', route: '/', metric: 'tbt_ms', value: 581, max: 300 });
});

test('evaluate rejects an unknown product', () => {
  assert.throws(() => evaluate([], budgets, 'nave-espacial'), /No budget/);
});

test('markdown report states lab limits and the verdict', () => {
  const md = toMarkdown({ base: 'https://x.test', date: '2026-12-06', runs: 3 }, [{ profile: 'desktop', route: '/', thirdParties: true, tbt_ms: 3, tbt_range: [0, 5], lcp_ms: 600, js_kb: 579, total_kb: 786, heap_mb: 15.6, canvas: 2 }], { product: 'landing', critical: true, failures: [], pass: true });
  assert.match(md, /dentro del presupuesto/);
  assert.match(md, /no es la ventana FCP→TTI/);
});

test('third-party pattern blocks tags but not the site itself', () => {
  const re = new RegExp(THIRD_PARTY_PATTERN);
  assert.ok(re.test('https://www.googletagmanager.com/gtm.js?id=GTM-X'));
  assert.ok(re.test('https://www.clarity.ms/tag/abc'));
  assert.ok(!re.test('https://hy-pedigital.com/_next/static/chunks/main.js'));
});
