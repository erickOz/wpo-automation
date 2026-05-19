// psi-fetcher.js
// Uso: node --env-file=.env psi-fetcher.js
// Requiere: PSI_KEY en .env (ver .env.example)

const PSI_KEY = process.env.PSI_KEY;
const RUNS = 3; // Número de llamadas por URL/estrategia para promediar

const PAGES = [
  'https://uniflex.com.pe/erp-para-distribuidoras',
  'https://uniflex.com.pe/erp',
  'https://uniflex.com.pe',
  // Agrega más URLs aquí
];

// ─── Fetch individual ────────────────────────────────────────────────────────

async function fetchPSI(url, strategy) {
  const endpoint = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
  endpoint.searchParams.set('url', url);
  endpoint.searchParams.set('strategy', strategy);
  endpoint.searchParams.set('category', 'performance');
  endpoint.searchParams.set('key', PSI_KEY);

  const res = await fetch(endpoint.toString());

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`PSI error ${res.status} [${strategy}] ${url}: ${body}`);
  }

  return res.json();
}

// ─── Extraer métricas de un resultado ───────────────────────────────────────

// IDs de diagnósticos que siempre se incluyen aunque tengan score OK
const DIAGNOSTICS_ALWAYS = [
  'largest-contentful-paint-element',
  'layout-shift-elements',
  'lcp-lazy-loaded',
  'third-party-summary',
  'bootup-time',
  'mainthread-work-breakdown',
  'uses-long-cache-ttl',
  'long-tasks',
];

function extractMetrics(psiData) {
  const lhr    = psiData.lighthouseResult;
  const audits = lhr.audits;
  const crux   = psiData.loadingExperience?.metrics ?? null;

  return {
    // Score numérico (0-100) para promediar
    score: lhr.categories.performance.score * 100,

    // Core Web Vitals + métricas de servidor — valores numéricos en ms o unitless
    lcp_ms:  audits['largest-contentful-paint']?.numericValue  ?? null,
    inp_ms:  audits['interaction-to-next-paint']?.numericValue ?? null,
    fcp_ms:  audits['first-contentful-paint']?.numericValue    ?? null,
    ttfb_ms: audits['server-response-time']?.numericValue      ?? null,
    tbt_ms:  audits['total-blocking-time']?.numericValue       ?? null,
    si_ms:   audits['speed-index']?.numericValue               ?? null,
    tti_ms:  audits['interactive']?.numericValue               ?? null,
    cls:     audits['cumulative-layout-shift']?.numericValue   ?? null,

    // Oportunidades — savings en ms y bytes como números para poder priorizar
    opportunities: Object.values(audits)
      .filter(a => a.details?.type === 'opportunity' && (a.score ?? 1) < 0.9)
      .map(a => ({
        id:          a.id,
        title:       a.title,
        savingsMs:   a.details?.overallSavingsMs    ?? null,
        savingsBytes:a.details?.overallSavingsBytes ?? null,
        displayValue:a.displayValue ?? null,
        score:       a.score ?? null,
      }))
      .sort((a, b) => (b.savingsMs ?? 0) - (a.savingsMs ?? 0)),

    // Diagnósticos — audits tipo table con problemas + lista fija de interés
    diagnostics: Object.values(audits)
      .filter(a =>
        a.title &&
        (
          (a.details?.type === 'table' && (a.score ?? 1) < 0.9) ||
          DIAGNOSTICS_ALWAYS.includes(a.id)
        )
      )
      .map(a => ({
        id:           a.id,
        title:        a.title,
        displayValue: a.displayValue ?? null,
        score:        a.score ?? null,
      })),

    // CrUX (datos reales de campo)
    crux: crux ? {
      lcp: crux.LARGEST_CONTENTFUL_PAINT_MS?.category  ?? null,
      cls: crux.CUMULATIVE_LAYOUT_SHIFT_SCORE?.category ?? null,
      fid: crux.FIRST_INPUT_DELAY_MS?.category         ?? null,
      inp: crux.INTERACTION_TO_NEXT_PAINT?.category     ?? null,
    } : null,
  };
}

// ─── Promediar N runs ────────────────────────────────────────────────────────

function average(runs) {
  const numericKeys = ['score', 'lcp_ms', 'inp_ms', 'fcp_ms', 'ttfb_ms', 'tbt_ms', 'si_ms', 'tti_ms', 'cls'];
  const result = { ...runs[runs.length - 1] }; // base: último run (para opportunities y crux)

  for (const key of numericKeys) {
    const values = runs.map(r => r[key]).filter(v => v !== null);
    result[key] = values.length
      ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 100) / 100
      : null;
  }

  return result;
}

// ─── Formatear ms a string legible ──────────────────────────────────────────

function formatMs(ms) {
  if (ms === null) return null;
  return ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${Math.round(ms)} ms`;
}

function formatDisplay(metrics) {
  return {
    score:   Math.round(metrics.score),
    lcp:     formatMs(metrics.lcp_ms),
    inp:     formatMs(metrics.inp_ms),
    fcp:     formatMs(metrics.fcp_ms),
    ttfb:    formatMs(metrics.ttfb_ms),
    tbt:     formatMs(metrics.tbt_ms),
    si:      formatMs(metrics.si_ms),
    tti:     formatMs(metrics.tti_ms),
    cls:     metrics.cls?.toFixed(3) ?? null,
    crux:    metrics.crux,
    opportunities: metrics.opportunities,
    diagnostics:   metrics.diagnostics,
  };
}

// ─── Analizar una página (N runs × 2 estrategias) ───────────────────────────

async function analyzePage(url) {
  const results = { url, mobile: null, desktop: null };

  for (const strategy of ['mobile', 'desktop']) {
    const runs = [];
    console.log(`  [${strategy}] Ejecutando ${RUNS} runs...`);

    for (let i = 1; i <= RUNS; i++) {
      process.stdout.write(`    Run ${i}/${RUNS}... `);
      try {
        const data = await fetchPSI(url, strategy);
        const metrics = extractMetrics(data);
        runs.push(metrics);
        console.log(`✓ Score: ${Math.round(metrics.score)}`);
      } catch (err) {
        console.log(`✗ Error: ${err.message}`);
      }
      // Pausa entre runs para no saturar
      if (i < RUNS) await sleep(2000);
    }

    if (runs.length > 0) {
      const averaged = average(runs);
      results[strategy] = {
        runs_completed: runs.length,
        ...formatDisplay(averaged),
      };
    } else {
      results[strategy] = { error: 'Todos los runs fallaron' };
    }

    // Pausa entre estrategias
    await sleep(1000);
  }

  return results;
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\n🔍 PSI Fetcher — ${PAGES.length} página(s), ${RUNS} runs cada una\n`);

  if (!PSI_KEY || PSI_KEY === 'TU_API_KEY_AQUI') {
    console.error('❌ Falta PSI_KEY. Usa: PSI_KEY=tu_key node psi-fetcher.js');
    process.exit(1);
  }

  const output = [];

  for (const url of PAGES) {
    console.log(`\n📄 ${url}`);
    const result = await analyzePage(url);
    output.push(result);
    // Pausa entre páginas
    await sleep(2000);
  }

  // Output final como JSON listo para pegar en Claude
  const json = JSON.stringify(output, null, 2);
  console.log('\n\n══════════════════ OUTPUT PARA CLAUDE ══════════════════\n');
  console.log(json);

  // También guarda en archivo
  const fs = await import('fs');
  const filename = `psi-results-${Date.now()}.json`;
  fs.writeFileSync(filename, json);
  console.log(`\n✅ Guardado en: ${filename}`);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

main().catch(err => {
  console.error('Error fatal:', err);
  process.exit(1);
});