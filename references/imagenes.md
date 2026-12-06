# Imágenes

## Criterios

- **Formato:** WebP por defecto; AVIF si el pipeline lo soporta y el ahorro compensa; JPEG o PNG solo con motivo.
- **Tamaño:** ancho real ≤ ancho mostrado × densidad de pantalla (en móvil, ×2 o ×3). Usa `srcset` y `sizes` (Astro `<Image>`, Next `next/image`).
- **Carga diferida:** `loading="lazy"` fuera de la primera pantalla. **Nunca en la imagen del LCP**; esa lleva `fetchpriority="high"` o `preload`.
- **Dimensiones explícitas** (`width` y `height` o `aspect-ratio`) para no generar CLS.
- **Hero 3D o animado:** un póster estático liviano como LCP (en hy-pedigital.com, 13 kB).
- **SVG** para logos e iconos; la flecha ↗ como SVG porque iOS la dibuja como emoji.

## Herramienta: imgs-optimizer

El compresor del propietario, en `~/Developer/imgs-optimizer` (Python, `uv`). Lee casi cualquier formato (incluido HEIC del iPhone), conserva el perfil de color y la orientación, y no pisa archivos.

```sh
uv run img_optimizer.py --input <carpeta> --output <carpeta> -f webp --quality 80 --max-width <ancho> --keep-smaller
uv run img_optimizer_gui.py   # interfaz gráfica
```

`--keep-smaller` evita empeorar una imagen ya optimizada. `--png-palette` reduce PNG con paleta, al estilo de TinyPNG.

## Caso

Perfil Module (2026-12): imágenes pesadísimas hacían que la web cargara muy lento; se comprimieron con imgs-optimizer y mejoró. Falta medir el antes y el después con el mismo método: `hype-image-audit` + `hype-perf-budget`.
