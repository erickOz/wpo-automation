# Método de medición

Base de todo lo demás. Sin método, no hay antes ni después.

## Criterios

Son criterios de método, no un trámite: si un caso pide otra cosa, se dice y se justifica.

1. **El mismo método antes y después:** mismo script, mismas rutas, mismos perfiles, misma cantidad de corridas. Una comparación con métodos distintos no vale.
2. **Varias corridas y mediana.** Cinco es lo ideal; tres como mínimo. Guarda el rango: si es muy amplio, la medición es ruidosa.
3. **Escritorio 1440×900 y móvil 390×844 con CPU 4x** (`hype-perf-budget`).
4. **Con y sin terceros**, más el **piso** (una página casi vacía del mismo sitio). Ver `hype-third-party-floor` y la pauta de campo C1 más abajo.
5. **Laboratorio no es campo:**
   - El laboratorio (Playwright, Lighthouse) es repetible y dice qué falla.
   - El campo (CrUX, p75 de 28 días) dice qué viven los usuarios. Lo trae `hype-psi`.
   - Para afirmar «los usuarios lo viven más rápido» hace falta el campo. Para afirmar «el cambio quitó X ms de bloqueo», basta el laboratorio con el mismo método.
6. **TBT aproximado ≠ TBT de Lighthouse.** El script suma long tasks (−50 ms) hasta 3 s después de `load`. Lighthouse lo mide entre FCP y TTI. No mezcles cifras de uno y otro.
7. **TTFB:** una sola muestra dice poco. Ver la pauta de campo C9 más abajo.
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

## Pautas de campo

Sugerencias nacidas de un caso concreto. Ayudan a decidir con el contexto, el histórico y los datos de cada cliente; no son reglas que se cumplen de inicio a fin.

### C1 · Medir el piso antes de culpar al diseño

- **Sugerencia:** antes de atribuir el bloqueo al diseño de una página, conviene medir una página casi vacía del mismo sitio con y sin terceros (`hype-third-party-floor`). Si el piso ya bloquea, el problema está en las etiquetas, no en la página.
- **Origen:** hy-pedigital.com, 2026-12-04 y 2026-12-06. La página vacía bloqueaba 448–480 ms con terceros y 0 sin ellos (T-29.1); la página legal, 336 frente a 63 ms en móvil 4x (`research/campo/hype-digital_web/mediciones/2026-12-06-perf-budget.md`).
- **Puede no aplicar:** sitios sin etiquetas de terceros, o cuando ya se sabe que el problema es propio (por ejemplo, una escena 3D que bloquea aun sin terceros).
- Aprobada como pauta por el propietario, 2026-12-06.

### C7 · Guardar la versión del sitio con cada medición

- **Sugerencia:** anotar el commit o la fecha de despliegue junto a cada medición, para saber si el antes y el después se tomaron sobre la misma página.
- **Origen:** hy-pedigital.com, 2026-12-05/06. La línea base de bloqueo de la optimización de GTM se tomó sobre la home **anterior**; al medir el después, la home ya era otra y la comparación de la home dejó de valer. Sí valieron el peso de las etiquetas (misma home, una hora antes y una hora después, sin despliegues de por medio) y la página legal, que casi no cambió.
- **Puede no aplicar:** sitios de terceros donde no se conoce la versión; entonces conviene al menos guardar la fecha y la hora y medir antes y después el mismo día.
- Aprobada como pauta por el propietario, 2026-12-06.

### C9 · TTFB con varias muestras, sin la primera

- **Sugerencia:** tomar cinco muestras o más y descartar la primera, que puede incluir el arranque en frío del servidor o el llenado de la caché.
- **Origen:** hy-pedigital.com, 2026-12-04: una muestra de 0,95 s y después ~0,29 s estable.
- **Puede no aplicar:** cuando lo que se quiere medir es justamente el arranque en frío (por ejemplo, la primera visita tras un despliegue o un servidor que se duerme).
- Aprobada como pauta por el propietario, 2026-12-06.
