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

## Siguiente

- Medir el campo con `hype-psi` (requiere la clave del Llavero).
- Repetir `hype-perf-budget` tras B-39 (quitar framer-motion) y B-31 (Cache-Control) con el mismo comando.
