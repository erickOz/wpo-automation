---
name: wpo-orchestrator
description: "Orquesta el rendimiento web (WPO) de cualquier proyecto según el tipo de producto: landing, e-commerce, blog, sitio corporativo, SaaS o sistema interno. Úsala cuando el trabajo toque velocidad o rendimiento aunque no se diga la palabra: una página lenta o pesada, imágenes que tardan, etiquetas o GTM, Core Web Vitals (LCP, INP, CLS), bloqueo del hilo principal, caché o CDN, fuentes, animaciones o escenas 3D, una auditoría de una landing o antes y después de publicar un cambio. Decide cuánto pesa el WPO (crítico en una landing, menor en un sistema interno), qué medir, a qué skill derivar (hype-perf-budget, hype-third-party-floor, hype-psi, hype-image-audit, hype-3d-tbt-budget), guarda el resultado en GrowthOps y registra lo aprendido como candidatos."
license: Propietario (Hype Digital). Uso interno.
compatibility: Claude Code y agentes que lean SKILL.md. Las mediciones necesitan Node 20+ y Playwright con Chromium.
metadata:
  repo: ~/Developer/wpo-automation
  version: 0.1.0
  fecha: 2026-12-06
allowed-tools: Read, Bash, Glob, Grep
---

# Orquestador de WPO

El rendimiento no pesa igual en todos los productos. En una landing, cada 100 ms cuestan conversiones. En un sistema interno que usa el propietario, es una mejora, no una urgencia. Esta skill decide cuánto aplicar y llama a las piezas justas.

El conocimiento vive en el repo `~/Developer/wpo-automation` (esta skill está enlazada desde `~/.claude/skills/wpo-orchestrator`). Rutas relativas a la raíz del repo, dos carpetas por encima de esta skill.

## 1. Clasifica el producto

Lee `references/perfiles.md`. Si el tipo es evidente (por ejemplo, una landing en Astro con un formulario), dilo en una línea y sigue. Si no lo es y cambia la respuesta, pregunta solo eso.

| Producto | WPO | Qué es crítico |
|---|---|---|
| Landing | **Crítico** | LCP del hero, bloqueo móvil con etiquetas, peso de imágenes |
| E-commerce | **Crítico** | LCP de PDP y listados, INP en filtros y carrito, imágenes |
| Blog / contenido | **Crítico** para SEO | LCP, CLS de anuncios e imágenes, caché del HTML |
| Corporativo | Importante | LCP, peso total, fuentes |
| SaaS | Moderado | INP en interacciones, peso de JS por ruta |
| Sistema interno | **Mejora, no crítico** | Solo lo que estorba el trabajo diario |

Los presupuestos de cada perfil están en `skills/hype-perf-budget/budgets.json` (son candidatos).

## 2. Mide antes de opinar

Lee `references/metodo-de-medicion.md`. Reglas que no se negocian:

- **El mismo método antes y después.** Si cambias de método, la comparación no vale.
- **Laboratorio no es campo.** El laboratorio (Playwright, Lighthouse) dice qué falla; el campo (CrUX, p75) dice qué viven los usuarios.
- **Mide con y sin terceros.** Separa el costo del diseño del costo de las etiquetas.
- **Mediana de varias corridas**, móvil con CPU 4x.

## 3. Deriva a la skill justa

| Si… | Usa |
|---|---|
| Hay que medir una página o un cambio | `hype-perf-budget` |
| Sospechas de GTM, píxeles o widgets | `hype-third-party-floor` (es un modo de `hype-perf-budget`) |
| Necesitas datos de campo o Lighthouse oficial | `hype-psi` |
| Las imágenes tardan o pesan | `hype-image-audit` (+ imgs-optimizer) |
| Hay WebGL, 3D o muchas partículas animadas | `hype-3d-tbt-budget` |
| Diagnóstico general de Core Web Vitals | Las skills genéricas ya instaladas: `core-web-vitals` y `performance`. No las dupliques: complétalas con estas |

## Skills y herramientas de terceros (instaladas en este equipo)

Úsalas en vez de rehacer su trabajo. El orquestador decide; ellas ejecutan.

| Tarea | Usar | Nota |
|---|---|---|
| Ver qué bloquea, con trazas reales del navegador | **Chrome DevTools MCP** (`performance_start_trace` / `performance_stop_trace`, `performance_analyze_insight`, `emulate`, `lighthouse_audit`) | Configurado sin telemetría, sin CrUX y con perfil aislado |
| Core Web Vitals (LCP, INP, CLS): diagnóstico y arreglos | `core-web-vitals` (Addy Osmani) | |
| Rendimiento general basado en evidencia | `performance` (Addy Osmani) | |
| Long tasks, prioridad de scripts e imágenes, APIs modernas | `modern-web-guidance` (Google Chrome) | Tiene telemetría anónima: `DISABLE_TELEMETRY=1` |
| Sitio en **Astro** | `perf-astro` (tech-leads-club, vendorizada) | No instales sus dependencias sin aprobación del propietario |
| Sitio en **React o Next.js** | `vercel-react-best-practices` | Parte es para App Router; revisa si aplica al Pages Router |
| Animaciones que pierden frames | `animation-performance` | |
| Auditar un sitio entero de un cliente nuevo | Unlighthouse con `npx unlighthouse --site <url>` | Solo laboratorio; no requiere instalación |
| Auditoría de calidad web completa (rendimiento + a11y + SEO + buenas prácticas) | `web-quality-audit` | Paraguas para auditorías conjuntas |
| Peso de etiquetas y terceros | `hype-third-party-floor` + `tac-gtm` (inventario del contenedor) | Cambios en GTM, solo por `tac plan`/`apply` con aprobación |
| Datos de campo diarios | GrowthOps (PageSpeed ya se mide ahí) | No dupliques el monitoreo |

## 4. Aplica con criterio

- Lee el `references/` del tema: `terceros-y-etiquetas.md`, `imagenes.md`, `fuentes.md`, `cdn-y-cache.md`, `movimiento-y-3d.md`.
- **Nunca quites un evento de medición** para ganar velocidad. Aplázalo o muévelo, pero no lo borres.
- **Nada pasa a producción sin la aprobación del propietario.** Él revisa en local antes y en producción después.
- Siempre dentro de las reglas de cada plataforma (Consent Mode, términos de Google y Meta).

## 5. Guarda en GrowthOps

GrowthOps es la memoria. Al terminar una auditoría o una medición antes y después:

1. **Registra el análisis** con el MCP `growthops`, `add_analysis`: qué se midió, periodo, fuentes (`hype-perf-budget`, `hype-psi`…), conclusión y por qué, y a quién se comunicó. Antes, revisa `list_analyses` para no repetir lo hecho.
2. **Guarda los datos crudos** (los `.json` y `.md` del script) en la carpeta privada del cliente: `~/Developer/growthops/data/runtime/private/reports/<cliente>/`. Nunca en el scratchpad ni en este repo si son de un cliente.
3. **La cifra diaria de PageSpeed** la lleva GrowthOps con `landing-speed`. Tras un arreglo, vuelve a medir la URL con `landing-speed --force` (ver `growthops/docs/VELOCIDAD.md`); no inventes otra vía.
4. Importar el JSON de `hype-perf-budget` y de `hype-psi` en GrowthOps todavía no existe: es la tarea **T-202** de GrowthOps. Hasta entonces, basta con los pasos 1 y 2.

## 6. Registra lo aprendido (candidatos)

Si descubres algo que podría repetirse en otros proyectos, anótalo como **candidato** en `research/campo/<repo>/APRENDIZAJES.md`, con fecha, evidencia y origen. Un candidato **no es una regla**: pasa a `references/` solo cuando el propietario lo aprueba. Si aparece en dos o más repos, súbele la prioridad.

## Cierre

Di qué mediste, con qué método, qué cambió y qué no pudiste comprobar (por ejemplo, un teléfono real o datos de campo). No declares «más rápido» sin la medición de después.
