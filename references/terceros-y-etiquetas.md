# Terceros y etiquetas

Ver también `CRITERIOS-AUDITORIA.md` (raíz), sección «GTM y terceros», donde viven los criterios con su evidencia.

## Lo que se midió en hy-pedigital.com

- **Página vacía con terceros:** 448–480 ms de bloqueo en móvil 4x; sin terceros, 0 (T-29.1, 2026-12-04).
- **Inventario** (2026-12-05): 562 kB en 8 scripts de terceros: GTM, GA4, Amplitude ×2 (~125 kB), Turnstile 28 kB, hype-tracker 54 kB, Clarity 26 kB.
- **Optimización del contenedor de GTM** (opt-in de Google): antes `gtm.js` 131,9 kB + `gtag/js` GA4 197,4 kB = **329,3 kB en 2 peticiones**; después `gtm.js` 208,4 kB = **1 petición, −120,9 kB (−37 %)**. Medido sobre la misma home, 5 cargas sin caché por lado, sin despliegues entre medio (2026-12-06).
- **Primera medición del toolkit** (2026-12-06, `research/campo/hype-digital_web/mediciones/`): la home en móvil 4x bloquea 741 ms con terceros y 395 ms sin ellos; la página legal, 336 ms con terceros y 63 ms sin ellos.

## Criterios

1. **Optimiza el contenedor de GTM.** Si hay peticiones a `gtag/js?id=`, no está optimizado.
2. **Inventario por página:** ¿cada script hace falta en todas las páginas? (Turnstile, solo cuando el formulario entra en pantalla). ¿Puede disparar en «Window Loaded»?
3. **No quites eventos de medición:** aplaza el `dataLayer.push` tras el siguiente pintado (`requestAnimationFrame` + `setTimeout`, o `scheduler.yield()`).
4. **Diferir GTM entero tiene riesgos:**
   - Consent Mode necesita el `default` antes de cualquier medición.
   - El gclid y el primer clic (WhatsApp, formulario) no pueden perderse.
   - Criterio del propietario: perder datos de quien rebota en menos de 3 s es aceptable; perder conversiones, no.
5. **Google tag gateway y `gtm.js` desde tu dominio o sGTM cambian el origen, no la ejecución.** Mejoran la señal, no el TBT ni el LCP. No los vendas como velocidad.
6. **Píxel + API de conversiones** con el mismo `event_id` mejora los datos, no la velocidad.
7. **Los terceros también ensucian el SEO:** en hy-pedigital.com, el canonical y la description salían duplicados en el DOM solo cuando cargaban juntos Amplitude y Clarity (diagnóstico bloqueando hosts de a uno, 2026-12-06).
