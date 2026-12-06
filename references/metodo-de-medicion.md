# Método de medición

Base de todo lo demás. Sin método, no hay antes ni después.

## Reglas

1. **El mismo método antes y después:** mismo script, mismas rutas, mismos perfiles, misma cantidad de corridas. Una comparación con métodos distintos no vale.
2. **Varias corridas y mediana.** Cinco es lo ideal; tres como mínimo. Guarda el rango: si es muy amplio, la medición es ruidosa.
3. **Escritorio 1440×900 y móvil 390×844 con CPU 4x** (`hype-perf-budget`).
4. **Con y sin terceros**, más el **piso** (una página casi vacía del mismo sitio). Ver `hype-third-party-floor`.
5. **Laboratorio no es campo:**
   - El laboratorio (Playwright, Lighthouse) es repetible y dice qué falla.
   - El campo (CrUX, p75 de 28 días) dice qué viven los usuarios. Lo trae `hype-psi`.
   - Para afirmar «los usuarios lo viven más rápido» hace falta el campo. Para afirmar «el cambio quitó X ms de bloqueo», basta el laboratorio con el mismo método.
6. **TBT aproximado ≠ TBT de Lighthouse.** El script suma long tasks (−50 ms) hasta 3 s después de `load`. Lighthouse lo mide entre FCP y TTI. No mezcles cifras de uno y otro.
7. **TTFB:** una sola muestra no sirve. Repite cinco veces o más y descarta la primera (hy-pedigital.com, 2026-12-04: una muestra de 0,95 s y después ~0,29 s estable).
8. **FPS sin pantalla** no representa la GPU de un móvil real. El 3D y las animaciones se confirman en un teléfono.
9. Las librerías importadas con `import()` no aparecen en «First Load JS» del build de Next: mide en el navegador.

## Antes y después: plantilla

| | Antes | Después | Método |
|---|---|---|---|
| Fecha y versión del sitio | | | |
| Bloqueo móvil 4x (mediana, rango) | | | `hype-perf-budget`, N corridas |
| LCP móvil | | | |
| JS kB / total kB | | | |
| Campo (p75) | | | `hype-psi` |

## Un caso que enseña

La línea base de TBT de la optimización de GTM en hy-pedigital.com (2026-12-05) se tomó sobre la home **anterior**; al medir el después, la home ya era otra. La comparación de la home dejó de valer. Lo que sí valió: el peso de las etiquetas (medido sobre la misma home, una hora antes y una hora después, sin despliegues de por medio) y la página legal, que casi no cambió. Lección: **guarda la versión del sitio** (commit o fecha de despliegue) junto a cada medición.
