---
name: hype-image-audit
description: "Lista las imágenes que realmente carga una página (peso transferido, ancho real frente al ancho mostrado, formato, carga diferida, si están en la primera pantalla y cuál es la del LCP) y propone cómo comprimirlas con imgs-optimizer, el compresor del propietario. Úsala cuando una web carga lento, cuando las imágenes tardan en verse o pesan mucho, o antes de entregar un sitio."
license: Propietario (Hype Digital). Uso interno.
compatibility: Node 20+ y Playwright. Para comprimir, ~/Developer/imgs-optimizer (Python, uv).
metadata:
  repo: ~/Developer/wpo-automation
  caso: Perfil Module (imágenes pesadísimas que hacían lenta la web; 2026-12)
allowed-tools: Bash, Read
---

# Auditoría de imágenes

## 1. Encontrar las pesadas

```sh
node ~/Developer/wpo-automation/skills/hype-image-audit/scripts/image-audit.mjs --url https://ejemplo.com/ --mobile --out <carpeta>/<fecha>-imagenes
```

Recorre la página para que carguen las diferidas y marca cada imagen que:
- pese más de 200 kB;
- mida mucho más que su ancho mostrado (por la densidad de pantalla);
- esté en JPEG, PNG o GIF (probar WebP o AVIF);
- esté fuera de la primera pantalla sin `loading="lazy"`;
- sea la del LCP y tenga `loading="lazy"` (al revés: quitarlo y considerar `fetchpriority="high"`).

Los umbrales son candidatos (`scripts/image-lib.mjs`).

## 2. Comprimir con imgs-optimizer

Desde `~/Developer/imgs-optimizer`:

```sh
uv run img_optimizer.py --input <carpeta-original> --output <carpeta-salida> -f webp --quality 80 --max-width <ancho> --keep-smaller
```

- `--max-width`: el ancho que sugiere la auditoría (ancho mostrado × densidad).
- `--keep-smaller`: si el resultado pesa más, conserva el original.
- También hay interfaz gráfica: `uv run img_optimizer_gui.py`.

## 3. Aplicar y comprobar

- Reemplaza las imágenes en el repo del sitio, con `srcset`/`sizes` si el framework lo permite (Astro `<Image>`, Next `next/image`).
- Vuelve a medir con `hype-perf-budget` (mismo método) y con esta auditoría.
- Nada pasa a producción sin la revisión del propietario.

## Al terminar

Guarda en GrowthOps como dice el orquestador.

## Pruebas

`node --test skills/hype-image-audit/tests/`.
