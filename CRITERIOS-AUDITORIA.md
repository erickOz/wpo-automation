# Criterios de auditoría WPO — aprendidos en trabajos reales

> Cada criterio sale de algo comprobado en un sitio nuestro o de un cliente, con su evidencia. Alimenta las skills de `SKILLS-PROPIAS.md`. Añadir aquí cada hallazgo nuevo con fecha y fuente.

## Método de medición (base de todo)

- Medir el **piso**: una página casi vacía del mismo sitio (404, legal) con y sin terceros (bloqueando `googletagmanager|google-analytics|clarity|facebook|doubleclick`). Separa el costo del diseño del costo del etiquetado. Sin eso se culpa al diseño de lo que es GTM.
- Escritorio 1440×900 y móvil 390×844 con CPU 4x. TBT aproximado con long tasks. Script: `hype-digital_web/scripts/perf-budget.mjs`.
- FPS en navegador sin pantalla no representa la GPU de un móvil real: verificar 3D en un teléfono.
- Una sola medición de TTFB no sirve: repetir ≥5 y descartar la primera (hy-pedigital 2026-12-04: una muestra de 0,95 s, luego estable en ~0,29 s).

## Next.js

- **[2026-12-04, hy-pedigital.com] El HTML de páginas estáticas sale sin `Cache-Control`.** Next 14 (Pages Router, optimización estática automática, `next start`) no envía la cabecera; el CDN (hCDN de Hostinger: `x-hcdn-cache-status: DYNAMIC`) no lo guarda y cada visita va al servidor. Activar la caché del panel de Hostinger no lo arregla (probado y revertido). Comprobar: `curl -sI <url> | grep -iE 'cache-control|cache-status'`. Arreglo: `headers()` en `next.config.js` para el HTML (`public, s-maxage=600, stale-while-revalidate=86400`) o regla de caché en el CDN.
- Los chunks `/_next/static/*` sí llevan `public, max-age=31536000, immutable`.
- three.js u otras librerías pesadas importadas con `import()` no aparecen en «First Load JS» del build: medir en el navegador, no en la tabla del build.

## Escenas 3D / WebGL

- **[2026-12-04, hy-pedigital /hero-lab]** El costo es compilar shaders + generar entorno (PMREM) + primer frame en el hilo principal, no el peso de la librería. Patrón: render en Web Worker con `OffscreenCanvas`. Resultado: 803 → 0 ms de bloqueo en móvil 4x. Ver `SKILLS-PROPIAS.md` §1.
- Si la escena aparece tarde, el usuario lo percibe como lentitud aunque el TBT sea 0: mostrar un póster estático inmediato.

## GTM y terceros

- **Optimización del contenedor (Google, 12-oct-2026, opt-in).** Comprobar en Network si hay peticiones a `gtag/js?id=`: si las hay, el contenedor no está optimizado. Cifras de referencia (Pavel Šabatka, GA4 + Google Ads): transferencia de ~530 kB → ~231 kB (gtag.js GA4 181 kB y Ads 155 kB pasan a 0; `gtm.js` crece de ~195 a ~231 kB); sin comprimir 1.610 → 742 kB. Simo Ahava confirma el mecanismo, sin cifras. Medir siempre antes/después en el sitio propio.
  - hy-pedigital.com, línea base 2026-12-05: `gtm.js` 131,9 kB + `gtag/js` GA4 197,4 kB → **sin optimizar**.
- Inventario de terceros por página (hy-pedigital 2026-12-05: 562 kB en 8 scripts: GTM, GA4, Amplitude ×2 ~125 kB, Turnstile 28 kB, hype-tracker 54 kB, Clarity 26 kB). Preguntas por cada uno: ¿se necesita en todas las páginas? (p. ej. Turnstile solo cuando el formulario entra en pantalla), ¿se puede disparar en «Window Loaded»?
- Google tag gateway y servir `gtm.js` desde sGTM o dominio propio **cambian el origen, no la ejecución**: mejoran la señal (bloqueadores, cookies de primera parte), no TBT/LCP. No venderlos como velocidad.
- Píxeles de Meta/TikTok: configuración redundante (navegador + servidor) con el mismo `event_id`. Es la recomendada por Meta; mejora datos, no velocidad.
- `dataLayer.push` en clics: **no quitar el evento**; aplazarlo para después del siguiente pintado (`requestAnimationFrame` + `setTimeout`, o `scheduler.yield()`) para que la interfaz responda primero.
- Consent Mode: el `default` tiene que ir antes de cualquier medición; condiciona cualquier estrategia de carga diferida.
