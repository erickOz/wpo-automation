---
name: hype-perf-budget
description: "Mide en laboratorio el rendimiento de una o varias rutas (bloqueo del hilo principal aproximado con long tasks, LCP, FPS, kB de JS, peso total, memoria y canvas) en escritorio y móvil con CPU 4x, con varias corridas y mediana, con y sin terceros, y lo compara con el presupuesto del tipo de producto. Úsala antes y después de un cambio, en una auditoría de rendimiento o para comprobar que una página cumple su presupuesto."
license: Propietario (Hype Digital). Uso interno.
compatibility: Node 20+ y Playwright con Chromium (se resuelve desde el directorio donde lo ejecutas).
metadata:
  repo: ~/Developer/wpo-automation
  origen: hype-digital_web/scripts/perf-budget.mjs (T-29, 2026-12-04)
allowed-tools: Bash, Read
---

# Presupuesto de rendimiento

## Cuándo

- Antes y después de cualquier cambio que pueda tocar el rendimiento (con el **mismo** comando las dos veces).
- En una auditoría, para tener cifras propias y no solo un puntaje.

## Cómo

Desde un proyecto que tenga Playwright instalado (por ejemplo, el repo del sitio):

```sh
node ~/Developer/wpo-automation/skills/hype-perf-budget/scripts/perf-budget.mjs \
  --base https://ejemplo.com --routes /,/contacto --runs 5 --product landing \
  --third-parties both --out <carpeta>/<fecha>-perf-budget
```

- `--product`: `landing`, `ecommerce`, `blog`, `corporativo`, `saas` o `interno` (presupuestos en `budgets.json`).
- `--third-parties`: `with` (lo que viven los usuarios), `without` (el piso sin etiquetas) o `both`.
- `--block 'regex'`: bloquea algo más (por ejemplo, un widget concreto).
- `--channel chrome`: usa el Chrome instalado en vez del Chromium de Playwright.
- Para el 3D en el hilo principal, añade `?render=main` a la ruta si el sitio lo soporta.

Sale un `.json` (filas por perfil y ruta, corridas crudas y veredicto) y un `.md` listo para pegar. El código de salida es 1 si algo queda fuera del presupuesto. Solo se juzgan las filas **con** terceros; las de sin terceros sirven para saber de dónde viene el costo.

## Cómo leerlo

- **TBT aproximado:** suma de long tasks (−50 ms) hasta 3 s después de `load`. No es la ventana FCP→TTI de Lighthouse: compara solo contra mediciones hechas con este mismo script.
- **FPS** en un navegador sin pantalla no representa la GPU de un móvil real: el 3D se confirma en un teléfono.
- **JS kB** son bytes transferidos (comprimidos).

## Al terminar

Sigue el paso «Guarda en GrowthOps» del orquestador: `add_analysis` con conclusión y fuentes, y los archivos en `growthops/data/runtime/private/reports/<cliente>/`. La importación automática del JSON es la tarea T-202 de GrowthOps.

## Pruebas

`node --test skills/hype-perf-budget/tests/` (funciones puras: mediana, agregado, veredicto, informe, patrón de terceros).
