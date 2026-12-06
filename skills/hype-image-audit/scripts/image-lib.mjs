// Pure helpers for hype-image-audit: classify each image of a page and suggest what to do.

/** Thresholds (candidates, adjustable with evidence). */
export const LIMITS = { heavyKb: 200, oversize: 1.5 };

/**
 * img: { url, transferKb, naturalWidth, renderedWidth, dpr, format, loading, aboveFold, isLcp }
 * Returns the list of issues and a suggested action for each image.
 */
export function classify(img, limits = LIMITS) {
  const issues = [];
  const needed = Math.ceil((img.renderedWidth || 0) * (img.dpr || 1));
  if (img.transferKb > limits.heavyKb) issues.push(`pesa ${img.transferKb} kB (> ${limits.heavyKb})`);
  if (needed > 0 && img.naturalWidth > needed * limits.oversize) issues.push(`mide ${img.naturalWidth} px de ancho y se muestra a ${needed} px`);
  if (['jpeg', 'jpg', 'png', 'gif', 'bmp', 'tiff'].includes((img.format || '').toLowerCase())) issues.push(`formato ${img.format}: probar WebP o AVIF`);
  if (!img.aboveFold && img.loading !== 'lazy') issues.push('fuera de la primera pantalla sin loading="lazy"');
  if (img.isLcp && img.loading === 'lazy') issues.push('es el LCP y tiene loading="lazy": quitarlo y considerar fetchpriority="high"');
  return { ...img, needed, issues, action: issues.length ? suggest(img, needed) : 'ok' };
}

export function suggest(img, needed) {
  const width = needed > 0 ? Math.min(img.naturalWidth || needed, needed) : img.naturalWidth;
  return `Comprimir a WebP con ancho máximo ${width} px (imgs-optimizer: \`uv run img_optimizer.py --input <carpeta> --output <carpeta> -f webp --quality 80 --max-width ${width} --keep-smaller\`, desde ~/Developer/imgs-optimizer).`;
}

export function summary(rows) {
  const flagged = rows.filter(r => r.issues.length);
  const totalKb = rows.reduce((s, r) => s + (r.transferKb || 0), 0);
  const flaggedKb = flagged.reduce((s, r) => s + (r.transferKb || 0), 0);
  return { images: rows.length, flagged: flagged.length, totalKb: Math.round(totalKb), flaggedKb: Math.round(flaggedKb) };
}
