# Fuentes tipográficas

- **Autoaloja las fuentes** (woff2) en vez de pedirlas a Google Fonts u otro CDN: una conexión menos y sin bloqueo de renderizado. En Next, `next/font` las autoaloja en el build.
- **Riesgo real de `next/font/google`:** descarga las fuentes en el build. Si el build no tiene red o falla la descarga, el sitio puede salir con la fuente de respaldo (Arial) sin aviso. Alternativa: archivos locales (`next/font/local`) desde el repo; en Hype, las woff2 ya están en `hype-digital_web/brand/fonts` (backlog B-27/B-39 de esa web).
- **Subconjuntos:** solo los caracteres que usas (latin, latin-ext para el español).
- **`font-display: swap`** o `optional` según el caso; con `size-adjust` en la de respaldo para evitar CLS.
- **Pocas familias y pesos.** Cada peso es un archivo.
- **Medir con `document.fonts.ready`** antes de calcular anchos de texto (en hy-pedigital.com, el terminal se medía con la fuente de respaldo y cortaba líneas).
