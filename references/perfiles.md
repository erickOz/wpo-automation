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

La meta del propietario para la home de hy-pedigital.com (T-29, 2026-12-04): bloqueo del hilo principal **≤20 ms en escritorio y ≤300 ms en móvil con CPU 4x**. Es la base del perfil «landing».

## Cómo decidir en una línea

- ¿Un desconocido llega desde un anuncio o desde Google y se va si tarda? → crítico.
- ¿Lo usa gente que ya decidió usarlo (el equipo, un cliente logueado)? → moderado o mejora.
