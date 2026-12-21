---
name: hype-psi
description: "Consulta PageSpeed Insights para una o varias URLs: Lighthouse de laboratorio (mediana de varias corridas, con la versión de Lighthouse) y datos de campo de CrUX (p75 de la URL y del origen: LCP, INP, CLS, TTFB), más las auditorías que fallan (terceros, bloqueo de renderizado, imágenes, caché). Úsala en auditorías puntuales, antes y después de un arreglo, o en sitios que GrowthOps no monitorea."
license: Propietario (Hype Digital). Uso interno.
compatibility: Node 20+. Clave de la API de PageSpeed en PSI_KEY o en el Llavero de macOS.
metadata:
  repo: ~/Developer/wpo-automation
  origen: psi-fetcher.js (corregido según SKILLS-PROPIAS.md §2)
allowed-tools: Bash, Read
---

# PageSpeed Insights a pedido

GrowthOps **ya mide cada día** las landings principales de cada cliente con PageSpeed (`growthops landing-speed`, `docs/VELOCIDAD.md`). Esta skill es para lo puntual: una auditoría, el antes y el después de un arreglo o un sitio que GrowthOps no sigue.

## Cómo

```sh
node ~/Developer/wpo-automation/skills/hype-psi/scripts/psi.mjs \
  --urls https://ejemplo.com,https://ejemplo.com/contacto --strategy both --runs 3 --out <carpeta>/<fecha>-psi
```

**Clave:** `PSI_KEY` en el entorno, o el ítem del Llavero que ya usa GrowthOps (`security add-generic-password -U -s growthops-pagespeed -a api-key -w`). El script nunca la escribe en disco. Sin clave funciona con una cuota mucho menor.

## Qué corrige respecto a `psi-fetcher.js`

- Mediana, no media.
- CrUX p75 de la URL **y** del origen (si la URL no tiene datos, el origen sí suele tenerlos).
- Guarda la versión de Lighthouse (las cifras cambian entre versiones).
- Sin FID (retirado); con INP.
- Acepta los IDs de auditoría nuevos («insights» de Lighthouse 13) y los antiguos.
- URLs por parámetro, no fijas en el código.

## Si PageSpeed falla

PageSpeed devuelve 502 o tarda más de 4 minutos en algunas corridas de páginas pesadas (homes de e-commerce de 16 a 30 MB). El script:

1. **Reintenta cada corrida** hasta 5 veces (`--retries N`), esperando más entre intentos, y guarda las que salieron bien.
2. **Si una URL no obtiene ninguna corrida**, la mide con **Lighthouse local**, en la misma versión que usa PageSpeed (`LIGHTHOUSE_VERSION` en `psi-lib.mjs`), y la marca `source: "lighthouse-local"`. Se desactiva con `--no-fallback`.
3. Con `--local`, toda la serie se mide en local, para un antes y después cuando PageSpeed no responde para ese sitio.

**Nunca mezcles fuentes:** una cifra de PageSpeed no se compara con una local. Cada serie de antes y después usa una sola fuente. Lighthouse local no trae datos de campo (CrUX).

**Cómo no ensucia los datos del sitio:** las etiquetas cargan y se ejecutan, porque su costo es parte de lo que se mide. Solo se cortan los envíos (lista `BEACONS`: GA4, Ads, Floodlight, Meta, TikTok, Clarity, Bing, HubSpot, Yandex/Yango, New Relic, Adobe Commerce). `www.facebook.com` y `*.fls.doubleclick.net` se vuelven irresolubles, porque envían desde iframes que el bloqueo por URL no alcanza. No se usa `?gtm_debug`: activa el modo de depuración de GTM y las etiquetas no se disparan. Si un sitio usa otra herramienta de medición, agrégala a `BEACONS` y comprueba en la lista de solicitudes de una corrida que ningún envío reciba respuesta.

## Cómo leerlo

- **Campo manda sobre laboratorio** para decir «los usuarios viven esto». El laboratorio sirve para encontrar la causa.
- Un puntaje sin cifras no sirve para comparar: compara LCP, TBT e INP.

## Al terminar

Guarda en GrowthOps como dice el orquestador. Para la serie diaria de una URL arreglada: `landing-speed --force`. La importación de este JSON es la tarea T-202 de GrowthOps.

## Pruebas

`node --test skills/hype-psi/tests/*.mjs` (extracción, mediana y bloqueo de envíos del respaldo local).
