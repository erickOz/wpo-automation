# Movimiento y 3D (la parte de rendimiento)

El criterio de diseño del movimiento (qué animar y por qué) vive en Web Design Intelligence. Aquí, lo que cuesta.

- **3D en un Web Worker con OffscreenCanvas:** 803 → 0 ms de bloqueo en móvil 4x (laboratorio, sin GTM). Detalle en `skills/hype-3d-tbt-budget`.
- **Muchas partículas → un canvas.** Unas 220 capas compuestas de CSS 3D recargaban Safari en iOS por memoria; un solo `<canvas>` 2D lo resolvió (confirmado en un iPhone real, 2026-12-05).
- **Anima solo propiedades de composición** (`transform`, `opacity`). No animes `width` con `animation-timeline: view()`: hace saltar el layout. Usa `scaleX` en una capa interna.
- **Solo en pantalla:** pausa con `IntersectionObserver` y `visibilitychange`.
- **Reducir movimiento:** respeta `prefers-reduced-motion` siempre.
- **Póster** para el LCP mientras la escena arranca.
- Las skills genéricas `animation-performance`, `core-web-vitals` y `performance` (ya instaladas) cubren lo demás.
