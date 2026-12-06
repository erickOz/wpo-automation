import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, summary } from '../scripts/image-lib.mjs';

test('a heavy, oversized JPEG below the fold without lazy gets every issue and a suggestion', () => {
  const r = classify({ url: 'a.jpg', transferKb: 1800, naturalWidth: 4000, renderedWidth: 390, dpr: 3, format: 'jpg', loading: 'auto', aboveFold: false, isLcp: false });
  assert.equal(r.needed, 1170);
  assert.equal(r.issues.length, 4);
  assert.match(r.action, /max-width 1170/);
});

test('the LCP image must not be lazy', () => {
  const r = classify({ url: 'hero.webp', transferKb: 90, naturalWidth: 1200, renderedWidth: 1200, dpr: 1, format: 'webp', loading: 'lazy', aboveFold: true, isLcp: true });
  assert.deepEqual(r.issues, ['es el LCP y tiene loading="lazy": quitarlo y considerar fetchpriority="high"']);
});

test('a well-sized WebP is ok', () => {
  const r = classify({ url: 'ok.webp', transferKb: 40, naturalWidth: 800, renderedWidth: 400, dpr: 2, format: 'webp', loading: 'lazy', aboveFold: false, isLcp: false });
  assert.equal(r.action, 'ok');
});

test('summary adds totals', () => {
  const s = summary([{ transferKb: 100, issues: ['x'] }, { transferKb: 50, issues: [] }]);
  assert.deepEqual(s, { images: 2, flagged: 1, totalKb: 150, flaggedKb: 100 });
});
