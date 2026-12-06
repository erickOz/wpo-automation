import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extract, summarize } from '../scripts/psi-lib.mjs';

// Synthetic PSI v5 response (shape of the real API, made-up values).
function fixture(score, tbt) {
  return {
    lighthouseResult: {
      lighthouseVersion: '13.0.0', fetchTime: '2026-12-06T00:00:00Z',
      categories: { performance: { score } },
      audits: {
        'largest-contentful-paint': { numericValue: 2900 }, 'total-blocking-time': { numericValue: tbt },
        'cumulative-layout-shift': { numericValue: 0.02 }, 'first-contentful-paint': { numericValue: 1200 }, 'speed-index': { numericValue: 1800 },
        'third-parties-insight': { score: 0, title: 'Terceros', displayValue: '562 KiB' },
        'cache-insight': { score: 1, title: 'Caché' },
      },
    },
    loadingExperience: { overall_category: 'AVERAGE', metrics: { LARGEST_CONTENTFUL_PAINT_MS: { percentile: 2600 }, INTERACTION_TO_NEXT_PAINT: { percentile: 180 }, CUMULATIVE_LAYOUT_SHIFT_SCORE: { percentile: 5 } } },
    originLoadingExperience: { overall_category: 'FAST', metrics: { LARGEST_CONTENTFUL_PAINT_MS: { percentile: 2100 } } },
  };
}

test('extract keeps lab, field p75 for URL and origin, Lighthouse version and failing audits only', () => {
  const r = extract(fixture(0.83, 386));
  assert.equal(r.lighthouse, '13.0.0');
  assert.equal(r.score, 83);
  assert.equal(r.lab.tbt_ms, 386);
  assert.equal(r.field_url.inp_ms, 180);
  assert.equal(r.field_url.cls, 0.05);
  assert.equal(r.field_origin.lcp_ms, 2100);
  assert.deepEqual(r.audits.map(a => a.id), ['third-parties-insight']);
  assert.equal('fid_ms' in r.field_url, false);
});

test('summarize uses the median, not the mean', () => {
  const s = summarize([extract(fixture(0.8, 300)), extract(fixture(0.9, 1000)), extract(fixture(0.85, 400))]);
  assert.equal(s.lab.tbt_ms, 400);
  assert.equal(s.score, 85);
  assert.equal(s.runs, 3);
});
