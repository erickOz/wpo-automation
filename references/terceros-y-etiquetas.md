# Terceros y etiquetas

Ver también `CRITERIOS-AUDITORIA.md` (raíz), sección «GTM y terceros», donde viven los criterios con su evidencia.

## Lo que se midió en hy-pedigital.com

- **Página vacía con terceros:** 448–480 ms de bloqueo en móvil 4x; sin terceros, 0 (T-29.1, 2026-12-04).
- **Inventario** (2026-12-05): 562 kB en 8 scripts de terceros: GTM, GA4, Amplitude ×2 (~125 kB), Turnstile 28 kB, hype-tracker 54 kB, Clarity 26 kB.
- **Optimización del contenedor de GTM** (opt-in de Google): antes `gtm.js` 131,9 kB + `gtag/js` GA4 197,4 kB = **329,3 kB en 2 peticiones**; después `gtm.js` 208,4 kB = **1 petición, −120,9 kB (−37 %)**. Medido sobre la misma home, 5 cargas sin caché por lado, sin despliegues entre medio (2026-12-06).
- **Primera medición del toolkit** (2026-12-06, `research/campo/hype-digital_web/mediciones/`): la home en móvil 4x bloquea 741 ms con terceros y 395 ms sin ellos; la página legal, 336 ms con terceros y 63 ms sin ellos.

## Criterios

1. **Evaluar optimizar el contenedor de GTM.** Si hay peticiones a `gtag/js?id=`, no está optimizado. *Pauta aprobada por el propietario, 2026-12-06 (C6).*
   - **Qué se puede esperar:** quita peso y una petición, y algo de bloqueo; **no resuelve por sí solo el bloqueo en móvil**.
   - **De qué caso nació:** hy-pedigital.com, v8 frente a v9 con un entorno de GTM, 9 cargas alternadas por versión (`hype-digital_web/docs/perf/2026-12-06-gtm-ab-tbt-v8-vs-v9.json`). Escritorio: bloqueo 21 → 0 ms. Móvil con CPU 4x: 620 → 566 ms (−54 ms, −9 %). Peso de Google: 333 → 208 kB.
   - **Cuándo puede no aplicar:** contenedores con etiquetas que necesitan `gtag/js` aparte, o sitios donde el peso de Google es una parte menor del bloqueo.
2. **Inventario por página:** ¿cada script hace falta en todas las páginas? (Turnstile, solo cuando el formulario entra en pantalla). ¿Puede disparar en «Window Loaded»?
3. **No quites eventos de medición:** aplaza el `dataLayer.push` tras el siguiente pintado (`requestAnimationFrame` + `setTimeout`, o `scheduler.yield()`).
4. **Diferir GTM entero tiene riesgos:**
   - Consent Mode necesita el `default` antes de cualquier medición.
   - El gclid y el primer clic (WhatsApp, formulario) no pueden perderse.
   - Criterio del propietario: perder datos de quien rebota en menos de 3 s es aceptable; perder conversiones, no.
5. **Google tag gateway y `gtm.js` desde tu dominio o sGTM cambian el origen, no la ejecución.** Mejoran la señal, no el TBT ni el LCP. Ver la pauta de campo C12.
6. **Píxel + API de conversiones** con el mismo `event_id` mejora los datos, no la velocidad.
7. **Los terceros también pueden ensuciar el SEO** (candidato C11, unido a SEO C6): ver la pauta en `seo-intelligence/skills/seo-orchestrator/references/tecnico.md`, «Rendering e hidratación». La causa real fue la posición del JSON-LD en el `<head>` de Next, no Amplitude ni Clarity en sí (`hype-digital_web@b093586`).

## Pauta de campo C12 · Gateway y `gtm.js` propio no son velocidad

- **Sugerencia:** no presentar Google tag gateway, servir `gtm.js` desde el dominio propio ni sGTM como mejoras de velocidad. Cambian el origen de las peticiones, no la ejecución en el navegador; su valor es la calidad de la señal.
- **Origen:** hy-pedigital.com, 2026-12-05, al evaluar la pasarela de Google para la web y el blog; fuentes: documentación de Google y Analytics Mania.
- **Puede no aplicar:** si sGTM permite quitar etiquetas del navegador (mover un píxel al servidor), ahí sí puede bajar el bloqueo; lo que cuenta es la medición antes y después.
- Aprobada como pauta por el propietario, 2026-12-06.
