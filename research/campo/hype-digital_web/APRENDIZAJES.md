# Aprendizajes de campo — hype-digital_web (candidatos)

**Revisión del propietario (2026-12-06).** Cada candidato lleva su estado. Los aprobados pasan a `references/` como **pautas** (sugerencias con su origen y cuándo pueden no aplicar), no como reglas rígidas. Cada entrada conserva fecha, evidencia y origen.

## Primera medición del toolkit (2026-12-06)

`hype-perf-budget` contra https://hy-pedigital.com, 3 corridas por caso (mediana), perfil `landing`. Datos: [`mediciones/2026-12-06-perf-budget.md`](mediciones/2026-12-06-perf-budget.md) y `.json`.

| Perfil | Ruta | Bloqueo con terceros | Bloqueo sin terceros | JS kB con / sin | LCP con |
|---|---|---|---|---|---|
| Escritorio | `/` | 19 ms | 18 ms | 575 / 130 | 507 ms |
| Escritorio | `/politica-de-privacidad` | 0 ms | 0 ms | 548 / 131 | 494 ms |
| Móvil 4x | `/` | **741 ms** | 395 ms | 575 / 130 | 812 ms |
| Móvil 4x | `/politica-de-privacidad` | **336 ms** | 63 ms | 548 / 131 | 564 ms |

Lectura:
- Escritorio cumple la meta (≤20 ms). **Móvil no** (meta ≤300 ms): la home queda en 741 ms y hasta la página legal en 336 ms.
- Los terceros explican **~350 ms en la home y ~270 ms en la legal**, y ~420–445 kB de JS. Aun después de optimizar el contenedor de GTM, las etiquetas son la mitad del bloqueo móvil de la home.
- Sin terceros, la home todavía bloquea 395 ms en móvil: hay trabajo propio (hidratación, framer-motion de los KPI, B-39).
- Laboratorio, no campo. Falta `hype-psi` con CrUX para hablar de usuarios.

## Candidatos

| # | Candidato | Evidencia | Fecha | Estado |
|---|---|---|---|---|
| C1 | **Medir el piso** (página casi vacía) con y sin terceros antes de culpar al diseño | Página vacía: 448–480 ms con terceros, 0 sin ellos (T-29.1); hoy, legal 336 vs 63 ms | 2026-12-04 / 06 | aprobado como pauta (2026-12-06) → `references/metodo-de-medicion.md` |
| C2 | **3D en un Web Worker con OffscreenCanvas** + respaldo + póster | 803 → 0 ms móvil 4x, 318 → 0 ms escritorio, JS del hilo principal 330 → 184 kB (laboratorio, sin GTM) | 2026-12-04 | aprobado como pauta (2026-12-06) → `references/movimiento-y-3d.md` |
| C3 | **Más de ~20 partículas animadas van en canvas**, nunca CSS 3D por elemento | ~220 capas compuestas recargaban Safari en iOS; un canvas 2D lo resolvió; confirmado en un iPhone real | 2026-12-05 | aprobado como pauta (2026-12-06) → `references/movimiento-y-3d.md` |
| C4 | **La escena espera a que su caja tenga tamaño** y se recompone si cambia de forma | En un iPhone real la escena arrancó sin tamaño y eligió la composición de escritorio | 2026-12-06 | aprobado como pauta (2026-12-06) → `references/movimiento-y-3d.md` |
| C5 | **No animar `width` con `view()`**: `scaleX` en una capa interna | Saltos de layout en Safari | 2026-12-05 | aprobado como pauta (2026-12-06) → `references/movimiento-y-3d.md` |
| C6 | **Optimizar el contenedor de GTM** quita `gtag/js` | 329,3 kB / 2 peticiones → 208,4 kB / 1 (−37 %), misma home, sin despliegues entre medio | 2026-12-06 | aprobado como pauta (2026-12-06) → `references/terceros-y-etiquetas.md`. Tabla v8 frente a v9: escritorio 21 → 0 ms; móvil 4x 620 → 566 ms; Google 333 → 208 kB |
| C7 | **Guardar la versión del sitio con cada medición** | La línea base de TBT de GTM se tomó sobre la home anterior y la comparación de la home dejó de valer | 2026-12-06 | aprobado como pauta (2026-12-06) → `references/metodo-de-medicion.md` |
| C8 | **HTML estático de Next sin `Cache-Control` = DYNAMIC en hCDN**; la caché del panel no lo arregla | `x-hcdn-cache-status: DYNAMIC`; probado y revertido | 2026-12-04 | aprobado como pauta (2026-12-06) → `references/cdn-y-cache.md` |
| C9 | **TTFB: ≥5 muestras y descartar la primera** | 0,95 s una vez, luego ~0,29 s estable | 2026-12-04 | aprobado como pauta (2026-12-06) → `references/metodo-de-medicion.md` |
| C10 | **Medir anchos de texto después de `document.fonts.ready`** | El terminal cortaba líneas medido con la fuente de respaldo | 2026-12-05 | aprobado como pauta (2026-12-06) → `references/fuentes.md` |
| C11 | **Los terceros también rompen el SEO** | Canonical y description duplicados solo con Amplitude + Clarity juntos. Causa real: se insertan delante del primer `<script>` del head, que era el JSON-LD dentro del bloque de `next-head-count`; arreglado moviendo el JSON-LD al body (`hype-digital_web@b093586`). Mismo caso que SEO C6 | 2026-12-06 | se une a SEO C6 (2026-12-06) → pauta en `seo-intelligence/skills/seo-orchestrator/references/tecnico.md`; aquí queda una línea en `references/terceros-y-etiquetas.md` |
| C12 | **Gateway y `gtm.js` propio no son velocidad** | Cambian el origen, no la ejecución (Google, Analytics Mania) | 2026-12-05 | aprobado como pauta (2026-12-06) → `references/terceros-y-etiquetas.md` |
| C13 | **`content-visibility: auto` en las secciones bajo el primer pantallazo** cuando el costo de la carga es layout y estilos, no JavaScript | B-43: móvil 4x sin terceros 319 → 164 ms en producción (con terceros 574 → 407 ms; escritorio 13–21 → 0 ms). Traza previa: ~250 ms de layout y ~100 ms de estilos por carga. `hype-digital_web@dd783d6`, `docs/perf/b43/` | 2026-12-06 | candidato |
| C14 | **Cuidados de `content-visibility`:** (a) alturas estimadas (`contain-intrinsic-size: auto <alto>`) cercanas a las reales por ancho; (b) solo en bloques de nivel superior: un selector genérico como `footer` tomó pies pequeños dentro del dashboard, que arrancaban con 900 px estimados y lo hacían saltar; (c) apagarlo al saltar a un `#ancla` (clase en `<html>` al pulsar un enlace interno o al abrir `/#sección`), porque con alturas estimadas el salto cae mal; (d) el scroll anchoring que provoca puede disparar detectores de «scroll hacia arriba» (ver CRO) | B-43, anclas medidas en 390 y 1440 px; 6 pruebas E2E que fallaron hasta corregirlo | 2026-12-06 | candidato |
| C15 | **Trazar antes de elegir la técnica:** hidratación diferida o progresiva no movió nada (319 → 309 ms) porque el JavaScript de las secciones de abajo era liviano; la traza del hilo principal (layout, estilos, React) dijo dónde estaba el costo | B-43, traza con `Tracing` de CDP solo del hilo `CrRendererMain`, 3 cargas | 2026-12-06 | candidato |
| C16 | **Verificar el bundle real antes de optimizar una librería:** la tarea «quitar framer-motion» (B-39) estaba obsoleta: la home ya no la cargaba (`.next/build-manifest.json`); solo la usaban páginas de laboratorio | B-39, B-45 (`hype-digital_web@35cbd9c`) | 2026-12-06 | candidato |
| C17 | **Compresión en Hostinger:** HTML, JS y CSS van con gzip; Brotli no se sirve aunque el navegador lo pida (`Accept-Encoding: br`). Revisarlo en cada sitio: Brotli suele pesar entre 15 y 20 % menos. La minificación la hace Next al compilar | `curl -H 'Accept-Encoding: br, gzip'` a la home, un chunk y el CSS de hy-pedigital.com | 2026-12-06 | candidato |
| C18 | **Server Components (App Router) recortan la hidratación, no el layout:** el prototipo de la home bajó el bloqueo móvil sin terceros de 166/146 a 77/104 ms (scripting 196 → 77 ms; layout y estilos iguales), pero el HTML pesa +54 % comprimido y migrar exige rehacer i18n, redirecciones y la 404. Conviene medir un prototipo antes de migrar | B-44, `hype-digital_web/docs/perf/b44/INFORME.md`, rama `exp/app-router` | 2026-12-06 | candidato |
| C19 | **Compile hints de V8 para el arranque del framework:** `//# allFunctionsCalledOnLoad` (Chrome 136+, https://v8.dev/blog/explicit-compile-hints) solo en los archivos que se ejecutan en cada carga (en Next, `rootMainFiles` de `.next/build-manifest.json`), con un script tras el build. Cuándo puede no aplicar: si el perfil de CPU no muestra compilación diferida; nunca en chunks de página (V8 pide mesura). | B-48/B-52: perfil de CPU con ~74 ms en `instantiateModule` del runtime de Turbopack (compilación diferida de react-dom 19 y el runtime de App Router). TBT móvil 4x sin terceros 60–69 → 4 ms (legal) y 55 → 4 ms (home); con terceros home 376 → 358. **LCP de laboratorio por confirmar** (salió más alto con el equipo cargado) | 2026-12-06 | candidato |
| C20 | **En App Router el piso es el framework, no la página:** una página de solo texto carga ~380 kB sin comprimir de react-dom 19 + runtime, más que Pages Router (React 18), aunque nuestro JS baje; el HTML además lleva el contenido dos veces (HTML + datos RSC). Para páginas de solo texto con 0 JS, otra herramienta (Astro). Diagnosticar con `next analyze export` (Next ≥16.4) + perfil de CPU. | Legal: JS ejecutado ~325 → ~497 kB sin comprimir; HTML 15,6 → 37 kB (5,6 → 8,3 kB gzip) | 2026-12-06 | candidato |
| C21 | **CSS global sin usar: medir con la cobertura de Chromium** (`page.coverage.startCSSCoverage` de Playwright; `CSS.startRuleUsageTracking` solo devuelve reglas usadas y engaña). Con App Router se puede cargar CSS por página. | Legales de hy-pedigital: 77 kB de CSS, 9 % usado (Pages y App Router); pendiente B-53 | 2026-12-06 | candidato |

## Siguiente

- Medir el campo con `hype-psi` (requiere la clave del Llavero).
- Repetir `hype-perf-budget` tras B-31 (Cache-Control) con el mismo comando. B-39 quedó obsoleto (C16).
