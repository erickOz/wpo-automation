# Movimiento y 3D (la parte de rendimiento)

El criterio de diseño del movimiento (qué animar y por qué) vive en Web Design Intelligence. Aquí, lo que cuesta.

- **Anima de preferencia propiedades de composición** (`transform`, `opacity`).
- **Solo en pantalla:** pausa con `IntersectionObserver` y `visibilitychange`.
- **Reducir movimiento:** respeta `prefers-reduced-motion`.
- **Póster** para el LCP mientras la escena arranca.
- Las skills genéricas `animation-performance`, `core-web-vitals` y `performance` (ya instaladas) cubren lo demás.

## Pautas de campo

Sugerencias nacidas de la home de hy-pedigital.com (hero WebGL y partículas, revisada por el propietario en un Android y en un iPhone 13 mini). Sirven para decidir mejor; cada una dice cuándo puede no aplicar.

### C2 · 3D en un Web Worker con OffscreenCanvas, con respaldo y póster

- **Sugerencia:** evaluar renderizar la escena 3D en un Web Worker con OffscreenCanvas, con respaldo al hilo principal donde no haya soporte y un póster estático como LCP. Detalle en `skills/hype-3d-tbt-budget`.
- **Origen:** hy-pedigital.com, 2026-12-04. Bloqueo de 803 → 0 ms en móvil 4x y de 318 → 0 ms en escritorio; JS del hilo principal de 330 → 184 kB (laboratorio, sin GTM).
- **Puede no aplicar:** escenas que necesitan el DOM o eventos del hilo principal en cada cuadro, o escenas tan livianas que el worker no compensa su complejidad.
- Aprobada como pauta por el propietario, 2026-12-06.

### C3 · Muchas partículas animadas, mejor en un canvas

- **Sugerencia:** con más de unas 20 partículas animadas, conviene dibujarlas en un `<canvas>` en vez de animar un elemento CSS 3D por partícula.
- **Origen:** hy-pedigital.com, 2026-12-05. Unas 220 capas compuestas de CSS 3D recargaban Safari en iOS por memoria; un solo `<canvas>` 2D lo resolvió y el propietario lo confirmó en un iPhone real. Mismo caso que el candidato D1 de Web Design Intelligence.
- **Puede no aplicar:** pocas partículas, partículas que no se animan, o cuando cada elemento tiene que ser accesible o clicable por separado. El umbral de ~20 es orientativo: lo decide la prueba en un teléfono real.
- Aprobada como pauta por el propietario, 2026-12-06.

### C4 · La escena espera a que su caja tenga tamaño

- **Sugerencia:** arrancar la escena cuando su contenedor ya tiene tamaño (o mandar el tamaño en el mensaje de inicio al worker) y recomponerla si cambia de forma.
- **Origen:** hy-pedigital.com, 2026-12-06. En un iPhone real la escena arrancó sin tamaño y eligió la composición de escritorio.
- **Puede no aplicar:** escenas de tamaño fijo que no cambian de composición entre móvil y escritorio.
- Aprobada como pauta por el propietario, 2026-12-06.

### C5 · No animar `width` con `view()`

- **Sugerencia:** para una barra que crece con el scroll, animar `scaleX` en una capa interna y dejar fijo el tamaño del contenedor, en vez de animar `width` con `animation-timeline: view()`.
- **Origen:** hy-pedigital.com, 2026-12-05: saltos de layout en Safari. Mismo caso que el candidato D2 de Web Design Intelligence.
- **Puede no aplicar:** cuando el cambio de tamaño debe empujar el contenido a propósito y el salto se acepta.
- Aprobada como pauta por el propietario, 2026-12-06.
