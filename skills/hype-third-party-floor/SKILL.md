---
name: hype-third-party-floor
description: "Mide cuánto bloquean las etiquetas y scripts de terceros (GTM, GA4, píxeles, chats, mapas de calor, captchas) comparando el piso de una página casi vacía del mismo sitio con y sin terceros, y la página real con y sin terceros. Úsala cuando una web está lenta y sospechas de GTM o de los píxeles, antes de optimizar un contenedor o de diferir etiquetas, o para separar el costo del diseño del costo del etiquetado."
license: Propietario (Hype Digital). Uso interno.
compatibility: Node 20+ y Playwright. Es un modo de hype-perf-budget.
metadata:
  repo: ~/Developer/wpo-automation
allowed-tools: Bash, Read
---

# El piso de terceros

Sin esta medición, se culpa al diseño de lo que es GTM.

## Método

1. Elige una **página casi vacía** del mismo sitio (legal, 404) y la **página real** (la home o la landing).
2. Mide las dos con y sin terceros, con el mismo comando:

```sh
node ~/Developer/wpo-automation/skills/hype-perf-budget/scripts/perf-budget.mjs \
  --base https://ejemplo.com --routes /,/politica-de-privacidad --runs 3 --third-parties both --product landing
```

3. Lee:
   - **Piso con terceros − piso sin terceros** = lo que cuestan las etiquetas por sí solas.
   - **Página sin terceros** = lo que cuesta el diseño y el código propio.
   - Si el piso con terceros ya supera el presupuesto, ningún rediseño lo arregla: el trabajo es el contenedor.

## Qué hacer con el resultado

Lee `references/terceros-y-etiquetas.md`. Resumen:
- Inventario de cada script: ¿se necesita en todas las páginas? ¿puede cargar en «Window Loaded» o al entrar en pantalla?
- **Optimización del contenedor de GTM** (Google, opt-in): sin peticiones a `gtag/js?id=`.
- Diferir etiquetas tiene riesgos (Consent Mode, gclid, primer clic). Perder datos de quien rebota en menos de 3 s es aceptable; perder conversiones, no (criterio del propietario).
- Google tag gateway y servir `gtm.js` desde tu dominio **cambian el origen, no la ejecución**: no son velocidad.

El patrón de hosts bloqueados está en `skills/hype-perf-budget/scripts/lib.mjs` (`THIRD_PARTY_PATTERN`). Si un sitio usa otro tercero, añádelo con `--block`.

## Al terminar

Guarda en GrowthOps como dice el orquestador.
