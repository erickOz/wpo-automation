# Perfiles por tipo de producto

El WPO se aplica según lo que se entrega. Los presupuestos numéricos están en `skills/hype-perf-budget/budgets.json` y son **candidatos**: se ajustan con evidencia y con la aprobación del propietario.

| Producto | Peso del WPO | Qué es crítico | Qué no obsesiona |
|---|---|---|---|
| **Landing** | Crítico | LCP del hero (póster o imagen optimizada), bloqueo móvil con las etiquetas cargadas, peso de imágenes, CLS del formulario | FPS de animaciones decorativas |
| **E-commerce** | Crítico | LCP de PDP y listados, INP de filtros, variantes y carrito, imágenes de producto, terceros de checkout | Animaciones del home |
| **Blog / contenido** | Crítico para SEO | LCP, CLS de imágenes y anuncios, caché del HTML en el CDN, fuentes | JS de interacción (debe ser mínimo) |
| **Corporativo** | Importante | LCP, peso total, fuentes, caché | Puntaje perfecto |
| **SaaS** | Moderado | INP de las interacciones frecuentes, JS por ruta, tiempo a interactivo tras el login | LCP de pantallas internas |
| **Sistema interno** | Mejora, no crítico | Solo lo que estorba el trabajo diario (una tabla que tarda, un filtro lento) | Core Web Vitals como objetivo |

## Meta de referencia

Meta de bloqueo del hilo principal en móvil con CPU 4x para perfiles públicos (landing, e-commerce, blog, corporativo): **≤200 ms**, la franja «buena» de Lighthouse en móvil (0–200 ms verde, 200–600 ms naranja, más de 600 ms rojo). En escritorio, Lighthouse da verde hasta 150 ms; la landing mantiene ≤20 ms. *Actualizada por el propietario el 2026-12-06* (antes ≤300 ms en móvil, T-29 del 2026-12-04).
- **Se lee en dos partes**, como sugerencia: el código propio (medido sin terceros) y el piso de las etiquetas (página casi vacía con terceros). En hy-pedigital.com el piso de las etiquetas ya superaba los 300 ms, así que ninguna página cumplía aunque su código fuera ligero.
- **La meta de fondo es INP ≤200 ms con usuarios reales** (Core Web Vitals). El TBT de laboratorio es su indicador anticipado. Fuentes: developer.chrome.com/docs/lighthouse/performance/lighthouse-total-blocking-time y web.dev/articles/tbt.

## Cómo decidir en una línea

- ¿Un desconocido llega desde un anuncio o desde Google y se va si tarda? → crítico.
- ¿Lo usa gente que ya decidió usarlo (el equipo, un cliente logueado)? → moderado o mejora.
