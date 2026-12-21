// Pure helpers for hype-psi: extract lab + field metrics from a PageSpeed Insights v5 response.
// Fixes the known gaps of the old psi-fetcher.js (SKILLS-PROPIAS.md §2): median instead of mean, CrUX p75 for URL and
// origin, Lighthouse version recorded, no FID (retired), audit IDs tolerated across Lighthouse versions.

/** Audits worth surfacing for performance work. Missing IDs are skipped, so older and newer Lighthouse both work. */
export const AUDITS = [
  'third-parties-insight', 'third-party-summary', 'render-blocking-insight', 'render-blocking-resources',
  'lcp-discovery-insight', 'largest-contentful-paint-element', 'image-delivery-insight', 'uses-optimized-images',
  'cache-insight', 'uses-long-cache-ttl', 'bootup-time', 'mainthread-work-breakdown', 'long-tasks', 'font-display-insight',
];

const FIELD = { LARGEST_CONTENTFUL_PAINT_MS: 'lcp_ms', INTERACTION_TO_NEXT_PAINT: 'inp_ms', CUMULATIVE_LAYOUT_SHIFT_SCORE: 'cls', EXPERIMENTAL_TIME_TO_FIRST_BYTE: 'ttfb_ms', FIRST_CONTENTFUL_PAINT_MS: 'fcp_ms' };

function field(block) {
  if (!block?.metrics) return null;
  const out = { category: block.overall_category ?? null };
  for (const [k, name] of Object.entries(FIELD)) {
    const m = block.metrics[k];
    if (!m) continue;
    // PSI reports CLS percentile ×100.
    out[name] = name === 'cls' ? m.percentile / 100 : m.percentile;
  }
  return out;
}

export function extract(psi) {
  const lhr = psi.lighthouseResult;
  const a = lhr.audits;
  const num = id => a[id]?.numericValue ?? null;
  return {
    lighthouse: lhr.lighthouseVersion,
    fetchedAt: lhr.fetchTime,
    score: Math.round((lhr.categories.performance.score ?? 0) * 100),
    lab: { lcp_ms: num('largest-contentful-paint'), tbt_ms: num('total-blocking-time'), cls: num('cumulative-layout-shift'), fcp_ms: num('first-contentful-paint'), si_ms: num('speed-index') },
    field_url: field(psi.loadingExperience),
    field_origin: field(psi.originLoadingExperience),
    audits: AUDITS.filter(id => a[id] && a[id].score !== null && a[id].score < 0.9).map(id => ({ id, title: a[id].title, display: a[id].displayValue ?? '' })),
  };
}

export function median(values) {
  const v = values.filter(Number.isFinite).sort((x, y) => x - y);
  if (!v.length) return null;
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

/** Median of the lab numbers over several runs; field data is the same in every run, so it comes from the last one. */
export function summarize(results) {
  const last = results.at(-1);
  const lab = {};
  for (const k of Object.keys(last.lab)) lab[k] = median(results.map(r => r.lab[k]));
  return { ...last, runs: results.length, score: median(results.map(r => r.score)), lab };
}

/** Version of Lighthouse that PageSpeed Insights ran in Dec 2026. The local fallback pins it so both sources use the same engine. */
export const LIGHTHOUSE_VERSION = '13.8.0';

/**
 * Data beacons cut in the local fallback. Tag scripts (gtm.js, gtag, fbevents.js, TikTok…) still download and run, so
 * their cost stays in the measurement; only the hits that would record a fake visit or conversion are blocked.
 */
export const BEACONS = [
  // Google: GA4, Ads, Floodlight, conversion linker
  '*/g/collect*', '*google-analytics.com/collect*', '*analytics.google.com/*collect*',
  '*googleadservices.com/pagead/conversion*', '*google.com/pagead/1p-conversion*', '*google.com/pagead/1p-user-list*',
  '*googleads.g.doubleclick.net/pagead/viewthroughconversion*', '*/ccm/collect*', '*/ccm/s/collect*',
  '*doubleclick.net/activity*', '*td.doubleclick.net*',
  // Ad and analytics pixels
  '*facebook.com/tr*', '*analytics.tiktok.com/api/*', '*clarity.ms/collect*', '*bat.bing.com/action*',
  '*track.hubspot.com/__pt*', '*mc.yango.com/watch*', '*mc.yandex.ru/watch*', '*mc.yandex.com/watch*',
  // Real-user monitoring and storefront events that would count the test as a visit
  '*bam.nr-data.net/*', '*commerce.adobedc.net/collector*',
];

/** Hosts that only receive beacons and are reached from iframes; the local run can't connect to them at all. */
export const UNRESOLVABLE = ['www.facebook.com', '*.fls.doubleclick.net'];

/** CLI arguments for one local Lighthouse run (performance only, same presets as PageSpeed). */
// No gtm_debug marker here: with ?gtm_debug GTM loads its debug bootstrap and fires no tags, so the tagging cost would
// vanish from the measurement (seen on lacuracao.pe, 17-dic-2026). Blocking the beacons is what keeps the data clean.
export function lighthouseArgs(url, strategy, outPath) {
  return [
    '--yes', `lighthouse@${LIGHTHOUSE_VERSION}`, url,
    '--only-categories=performance', '--output=json', `--output-path=${outPath}`, '--quiet',
    // Default is 45 s; heavy e-commerce homes (16-30 MB) hit it and Lighthouse warns the run may be incomplete.
    '--max-wait-for-load=90000',
    // Cross-origin iframes (Floodlight activityi, Meta's POST to /tr) escape --blocked-url-patterns even without site
    // isolation (17-dic-2026), so their beacon-only hosts are made unresolvable instead. Tag scripts come from other hosts
    // (connect.facebook.net, googletagmanager.com) and still load.
    `--chrome-flags=--headless=new --host-resolver-rules="${UNRESOLVABLE.map(h => `MAP ${h} ~NOTFOUND`).join(', ')}"`,
    ...(strategy === 'desktop' ? ['--preset=desktop'] : []),
    ...BEACONS.map(p => `--blocked-url-patterns=${p}`),
  ];
}
