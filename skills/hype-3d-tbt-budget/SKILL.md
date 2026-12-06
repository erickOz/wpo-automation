---
name: hype-3d-tbt-budget
description: "Mantiene dentro del presupuesto de bloqueo las escenas WebGL, three.js, 3D o con muchas partículas animadas: renderizado en un Web Worker con OffscreenCanvas y respaldo al hilo principal, póster para el LCP, animar solo en pantalla, respetar reducir movimiento, canvas en vez de cientos de elementos CSS 3D (iOS Safari). Úsala al construir o revisar un hero 3D, una escena con partículas o cualquier animación pesada."
license: Propietario (Hype Digital). Uso interno.
compatibility: Navegadores con OffscreenCanvas + WebGL en workers (Chrome 69, Firefox 105, Safari/iOS 17). Mide con hype-perf-budget.
metadata:
  repo: ~/Developer/wpo-automation
  evidencia: hype-digital_web T-29.1 (2026-12-04) y la segunda revisión del propietario (2026-12-05)
allowed-tools: Read, Bash
---

# Presupuesto de bloqueo para 3D y animación

## Lo que cuesta de verdad

El costo de un hero 3D no es el peso de la librería: es **compilar shaders, generar el entorno (PMREM) y el primer frame en el hilo principal**. En hy-pedigital.com, cinco escenas con vidrio sumaban **803 ms** de bloqueo en móvil 4x (laboratorio, sin GTM).

## El patrón que funcionó

1. **Render en un Web Worker con `OffscreenCanvas`**. Dentro del worker, un shim mínimo de `window`, `document`, `IntersectionObserver`, `ResizeObserver` y `matchMedia`. La página solo reenvía tamaño, visibilidad, movimiento reducido y puntero. Resultado: **803 → 0 ms** en móvil 4x y 318 → 0 ms en escritorio; JS del hilo principal 330 → 184 kB.
2. **Respaldo** al hilo principal si no hay OffscreenCanvas, y un interruptor (`?render=main`) para medir A/B.
3. **Póster estático** como LCP mientras la escena arranca. Si la escena aparece tarde, se percibe lentitud aunque el TBT sea 0.
4. **Solo anima en pantalla** y respeta `prefers-reduced-motion`.
5. **La escena espera a que su caja tenga tamaño** y se recompone si cambia de forma (en un iPhone, la escena arrancó antes de tener tamaño y eligió la composición de escritorio).

Gotchas: los observers del shim deben avisar en microtarea (si no, arrancan dos bucles de render); la función de montaje debe aceptar un canvas externo.

## iOS Safari y la memoria

**Decenas de elementos CSS 3D animados recargan la página en iOS** («Esta página ha tenido problemas»): 110 partículas con `preserve-3d` y una animación de `@property` cada una dieron unas 220 capas compuestas. Android lo aguantaba. Se resolvió con **un solo `<canvas>` 2D** que anima solo en pantalla. Regla candidata: más de unas 20 partículas animadas van en canvas. La emulación de Playwright no reproduce el límite de memoria: se confirma en un iPhone real.

## Otras trampas

- No animes `width` con `animation-timeline: view()`: hace saltar el layout. Usa `scaleX` en una capa de relleno.
- FPS en un navegador sin pantalla no representa la GPU de un móvil.

## Medir

`hype-perf-budget` con y sin `?render=main`, misma ruta, mismas corridas. El siguiente límite suele ser GTM: una página vacía con GTM bloquea ~450–480 ms en móvil 4x. Remite a `hype-third-party-floor`.

Referencia de código: `hype-digital_web` → `lib/workerShim.ts`, `lib/scene.worker.ts`, `components/GlassObject.tsx`, `components/AnalyticsSphere.tsx`.
