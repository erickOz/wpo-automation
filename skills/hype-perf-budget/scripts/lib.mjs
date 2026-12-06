// Pure helpers for hype-perf-budget: aggregation, budget evaluation and reporting. No browser here, so they are testable.
import { readFileSync } from 'node:fs';

/** Hosts that count as "third parties" for the floor measurement (tags, analytics, ads, widgets). */
export const THIRD_PARTY_PATTERN = 'googletagmanager|google-analytics|analytics\\.google|doubleclick|googleadservices|google\\.com/(ccm|pagead)|clarity\\.ms|bing\\.com|facebook|fbcdn|connect\\.facebook|tiktok|linkedin|licdn|amplitude|hotjar|hs-scripts|hs-analytics|hubspot|challenges\\.cloudflare';

export function median(values) {
  const nums = values.filter(v => Number.isFinite(v)).sort((a, b) => a - b);
  if (!nums.length) return null;
  const mid = Math.floor(nums.length / 2);
  return nums.length % 2 ? nums[mid] : (nums[mid - 1] + nums[mid]) / 2;
}

/** Collapse N runs of the same profile+route into one row with the median of every numeric metric and the spread of TBT. */
export function aggregate(runs) {
  const groups = new Map();
  for (const r of runs) {
    const key = `${r.profile}|${r.route}|${r.thirdParties}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  return [...groups.values()].map(list => {
    const first = list[0];
    const row = { profile: first.profile, route: first.route, thirdParties: first.thirdParties, runs: list.length };
    for (const k of ['lcp_ms', 'tbt_ms', 'fps', 'js_kb', 'media_kb', 'total_kb', 'heap_mb', 'canvas', 'video']) {
      const m = median(list.map(r => r[k]));
      row[k] = m === null ? null : (k === 'heap_mb' ? +m.toFixed(1) : Math.round(m));
    }
    const tbts = list.map(r => r.tbt_ms).filter(Number.isFinite);
    row.tbt_range = tbts.length ? [Math.min(...tbts), Math.max(...tbts)] : null;
    return row;
  });
}

export function loadBudgets(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

/**
 * Compare aggregated rows with the budget of a product profile.
 * Only rows measured WITH third parties are judged (that is what users get); floor rows are informative.
 */
export function evaluate(rows, budgets, product) {
  const budget = budgets.products?.[product];
  if (!budget) throw new Error(`No budget for product «${product}». Known: ${Object.keys(budgets.products || {}).join(', ')}`);
  const failures = [];
  for (const row of rows) {
    if (!row.thirdParties) continue;
    const limits = budget[row.profile];
    if (!limits) continue;
    for (const [metric, max] of Object.entries(limits)) {
      if (row[metric] != null && row[metric] > max) failures.push({ profile: row.profile, route: row.route, metric, value: row[metric], max });
    }
  }
  return { product, critical: budget.critical, failures, pass: failures.length === 0 };
}

export function toMarkdown(meta, rows, verdict) {
  const lines = [];
  lines.push(`# Presupuesto de rendimiento — ${meta.base}`, '');
  lines.push(`- Fecha: ${meta.date}`, `- Producto: **${verdict.product}** (${verdict.critical ? 'el rendimiento es crítico' : 'mejora, no crítico'})`, `- Corridas por caso: ${meta.runs} (mediana) · CPU móvil 4x · TBT aproximado con long tasks (no es la ventana FCP→TTI de Lighthouse)`, '');
  lines.push('| Perfil | Ruta | Terceros | TBT ms (rango) | LCP ms | JS kB | Total kB | Heap MB | Canvas |', '|---|---|---|---|---|---|---|---|---|');
  for (const r of rows) {
    const range = r.tbt_range ? ` (${r.tbt_range[0]}–${r.tbt_range[1]})` : '';
    lines.push(`| ${r.profile} | ${r.route} | ${r.thirdParties ? 'con' : 'sin'} | ${r.tbt_ms}${range} | ${r.lcp_ms} | ${r.js_kb} | ${r.total_kb} | ${r.heap_mb} | ${r.canvas} |`);
  }
  lines.push('', verdict.pass ? '**Veredicto: dentro del presupuesto.**' : `**Veredicto: fuera del presupuesto (${verdict.failures.length}).**`);
  for (const f of verdict.failures) lines.push(`- ${f.profile} ${f.route}: ${f.metric} = ${f.value} (máximo ${f.max})`);
  lines.push('', '> Medición de laboratorio. FPS en navegador sin pantalla no representa la GPU de un móvil real. Para datos de campo, usa `hype-psi` (CrUX).');
  return lines.join('\n') + '\n';
}
