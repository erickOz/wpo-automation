# Investigación: skills, plugins, MCPs y herramientas de WPO para agentes de código

**Fecha:** 4 de diciembre de 2026 · **Alcance:** servicio WPO de Hype Digital a clientes (a) y web propia de Hype (b): Next.js 14 Pages Router, three.js 0.170, GTM. Objetivo de (b): TBT ≤ 20 ms en escritorio y ≤ 300 ms en móvil (CPU 4x) sin perder las escenas 3D de vidrio.

**Método:** búsqueda web, lectura de READMEs, SKILL.md y metadatos de GitHub mediante `gh api` (solo lectura), y revisión de `/Users/erickoz/Developer/wpo-automation` y de partes de `hype-digital_web`. No se instaló nada, no se ejecutaron scripts de terceros ni se tocó ningún repo, salvo este archivo.

**Etiquetas usadas:**
- **[V]** verificado en la fuente primaria (repositorio, README, SKILL.md, documentación oficial o metadatos de GitHub consultados hoy).
- **[I]** inferido, o tomado de fuentes secundarias o de conocimiento general sin comprobar hoy.
- "Último push" es el `pushed_at` de GitHub al 2026-12-04: indica actividad del repositorio, no necesariamente una release.

---

## 1. Resumen ejecutivo: 5 recomendaciones principales

1. **Adoptar Chrome DevTools MCP como herramienta base de diagnóstico, para (a) y (b).** Es oficial de Google y usa Apache-2.0. Tuvo la release v1.15.0 el 2026-12-02 y ya incluye skills como `debug-optimize-lcp` y `memory-leak-debugging` [V]. Graba trazas reales y extrae *insights* (desglose del LCP, render-blocking, terceros). Con `emulate` aplica CPU 4x y red lenta, y además trae `lighthouse_audit` [V]. Es lo más cercano a darle al agente el panel Performance de DevTools. Conviene instalarlo como plugin de Claude Code (incluye las skills) con `--no-usage-statistics`, porque la telemetría viene **activada por defecto** [V]. Hoy no está instalado [V].

2. **Arreglar `psi-fetcher.js` antes de comprar o instalar cualquier otra cosa.** Tiene fallos concretos que afectan los diagnósticos actuales [V]:
   - Pide audits que Lighthouse 13 eliminó (`third-party-summary`, `largest-contentful-paint-element`, `layout-shift-elements`, `lcp-lazy-loaded`, `uses-long-cache-ttl`). Por eso los JSON de mayo no traen ningún dato de terceros ni el desglose del LCP.
   - No lee `originLoadingExperience`, y CrUX salió `null` en todas las URLs.
   - Sigue leyendo FID, una métrica retirada.
   - Guarda solo la categoría de CrUX, sin el valor p75.

   El MCP `pagespeed-insights-mcp` (ruslanlap, Apache-2.0, v2.5.0 del 2026-11-29) ya resuelve CrUX, histórico y *budgets* para CI [V]. Sin embargo, tiene un solo mantenedor (87★), así que conviene usarlo como referencia o fijarlo a una versión concreta después de auditarlo.

3. **Usar como base de conocimiento tres skills ya existentes.** Conviene fijarlas a un commit y revisarlas antes de usarlas:
   - `addyosmani/web-quality-skills` (MIT): `performance`, `core-web-vitals` y `web-quality-audit`.
   - `vercel-labs/agent-skills` → `react-best-practices` (MIT, 70 reglas, incluida `bundle-defer-third-party`).
   - `modern-web-guidance` de GoogleChrome, que **ya está instalada** en `~/.claude/skills` [V]. Su CLI envía telemetría anónima (consultas y agente) salvo que se defina `DISABLE_TELEMETRY=1` [V].

4. **Web de Hype: mover el render 3D fuera del hilo principal en lugar de quitar el 3D.** Hoy la escena se importa de forma dinámica en `useEffect`, justo después de la hidratación. Luego se ejecutan en el hilo principal, sin esperar a un momento ocioso, `PMREMGenerator.fromScene`, la compilación síncrona de shaders con *transmission* y el primer frame [V en código; el impacto en TBT es I y no se ha medido]. Orden sugerido:
   1. Pasar a `OffscreenCanvas` en un Web Worker, que es lo único que saca de verdad ese trabajo del cómputo de TBT.
   2. Como solución intermedia, usar `renderer.compileAsync()` (usa `KHR_parallel_shader_compile`) [V].
   3. Arrancar tras `requestIdleCallback` o `scheduler.yield`, con un póster estático como primer pintado.
   4. Definir niveles de calidad por dispositivo.

   GTM también compite con la hidratación, porque se inyecta en el `<head>` de `_document.js` [V].

5. **Crear dos skills propias de Hype para cubrir lo que el mercado no tiene.** Ver la sección 5:
   - `hype-wpo-wordpress`: convierte el `claude-project` actual en una skill para Claude Code y Codex que entiende Site Health, PSI con Lighthouse 13 y CrUX, y genera entregables en español.
   - `hype-3d-tbt-budget`: escenas WebGL/three.js dentro de un presupuesto de TBT, con medición incluida.

   Como complemento, añadir **Unlighthouse** (MIT, v0.20.0 del 2026-11-20) para escanear sitios completos de clientes, y **Lighthouse CI** como control de regresiones en la web de Hype [V].

---

## 2. Lo que ya tiene la agencia (`/Users/erickoz/Developer/wpo-automation`)

| Activo | Qué hace | Estado / huecos detectados |
|---|---|---|
| `psi-fetcher.js` | Llama a la PSI API v5 3 veces por URL y estrategia, promedia métricas y extrae oportunidades y diagnósticos a JSON "para pegar en Claude". | **[V] Problemas:** (1) Su lista `DIAGNOSTICS_ALWAYS` usa 5 IDs que Lighthouse 13 eliminó; los resultados de mayo de 2026 solo muestran `*-insight`, `bootup-time`, `long-tasks` y `mainthread-work-breakdown`, así que se pierde **third-parties-insight** (clave para GTM y píxeles), **lcp-breakdown**, **cls-culprits** y la latencia del documento. (2) CrUX solo usa `loadingExperience` (nivel URL) y no `originLoadingExperience`, con resultado `null` en todas las páginas. (3) Lee `FIRST_INPUT_DELAY_MS`, una métrica retirada. (4) Guarda solo la categoría de CrUX, sin p75. (5) Usa la media de 3 runs; con alta varianza, la mediana es más robusta [I]. (6) No guarda `lighthouseVersion` ni la configuración de throttling. (7) Las URLs están fijas en el código (cliente Uniflex). (8) Promedia el score, pero toma las oportunidades solo del último run. |
| `psi-results-*.json` (4) | Resultados de Uniflex (WordPress + Elementor): móvil con score 36–57 y TBT de 1,3–2,1 s. | Son útiles como caso real. Confirman que el TBT es el problema dominante en clientes WordPress. |
| `site_health.txt` | Volcado de Site Health de WP. | Formato de entrada ya definido en las instrucciones. |
| `claude-project/00…07` | Proyecto de Claude.ai: instrucciones, brief, checklist (A–F con INP, TBT y GTM), plugins de WP, snippets (.htaccess, Nginx, functions.php), plantillas de informe y propuesta. | **Buena base de conocimiento, pero no es una skill.** No sirve a Claude Code ni a Codex, no tiene herramientas (todo es copiar y pegar) y está centrado en WordPress. No cubre Next.js/React, hidratación, WebGL, Lighthouse 13 *insights* ni INP con LoAF. La tabla de umbrales no incluye TBT (Lighthouse: ≤200 ms) [V en el archivo]. |
| Git | Un único commit, `wpo automation init`. `.env` ignorado correctamente. | — |

**Ya disponible en el entorno de Erick [V]:** la skill `modern-web-guidance` (Google, con guías de rendimiento como `break-up-long-tasks`, `identify-heavy-scripts`, `identify-inp-causes`, `optimize-script-priority` y `defer-rendering-heavy-content`), `animation-performance` y el MCP `tac-gtm` (auditoría de GTM en solo lectura). Este último es valioso para la parte de terceros del servicio WPO. **No están instalados:** Chrome DevTools MCP ni ningún MCP de Lighthouse o PSI.

---

## 3. Tabla de hallazgos

Columna "Sirve para": **a** = servicio WPO a clientes · **b** = web de Hype.

### 3.1 MCPs y herramientas de medición

| Nombre | URL | Qué hace | Licencia | Mantenimiento | Sirve para | Riesgos (telemetría / permisos) |
|---|---|---|---|---|---|---|
| **Chrome DevTools MCP** (Google) | https://github.com/ChromeDevTools/chrome-devtools-mcp | Controla Chrome. Herramientas `performance_start_trace` y `performance_stop_trace` (motor de trazas de DevTools), `performance_analyze_insight`, `emulate` (`cpuThrottlingRate`, `networkConditions`), `lighthouse_audit`, red, consola, heap snapshots. Trae 8 skills: `debug-optimize-lcp`, `memory-leak-debugging`, `a11y-debugging`, `troubleshooting`, entre otras [V]. | Apache-2.0 [V] | Release v1.15.0, 2026-12-02; ~60,6k★ [V] | a, b | **Telemetría de uso activada por defecto** (se desactiva con `--no-usage-statistics` o con la variable `CHROME_DEVTOOLS_MCP_NO_USAGE_STATISTICS`). Envía las URLs trazadas a la API de CrUX (se desactiva con `--no-performance-crux`). Hace comprobación de actualizaciones. El agente controla un navegador con acceso a lo que haya en el perfil: conviene `--isolated` [V]. |
| **pagespeed-insights-mcp** (ruslanlap) | https://github.com/ruslanlap/pagespeed-insights-mcp | MCP de PSI + CrUX (página u origen, histórico) + Lighthouse local, comparación de páginas, comando `check` con presupuestos para CI, prompts `/performance-audit` [V]. | Apache-2.0 [V] | v2.5.0, 2026-11-29; 87★ [V] | a (b en CI) | Necesita `GOOGLE_API_KEY` (con las APIs de PSI y CrUX). Un solo mantenedor: riesgo de cadena de suministro en npm, conviene fijar la versión [I]. |
| **lighthouse-mcp-server** (danielsogl) | https://github.com/danielsogl/lighthouse-mcp-server | Auditorías de Lighthouse vía MCP, sin clave [I según el listado]. | MIT [V] | Release v2.0.1 del 2026-08-15, push el 2026-12-03; 77★ [V] | a, b | Lanza Chrome local. Mantenedor pequeño [I]. |
| **lighthouse-mcp** (priyankark) | https://github.com/priyankark/lighthouse-mcp | Lighthouse vía MCP para Cursor, Cline y Copilot [I]. | MIT [V] | v0.1.23, 2026-11-13; 220★ [V] | a | Igual que el anterior. |
| **DebugBear MCP** (alojado) | https://www.debugbear.com/docs/mcp | API de DebugBear: crear monitores sintéticos, tests rápidos, resultados, métricas de RUM y anotaciones [V]. | Propietario (SaaS de pago, con prueba) [V] | Activo [I] | a (monitorización mensual a clientes) | OAuth o **API key de admin** con acceso amplio. Los datos salen a un SaaS [V]. La documentación no describe el tratamiento de los datos [V]. |
| **Catchpoint MCP / WebPageTest** | https://docs.catchpoint.com/docs/mcp-server | MCP general de Catchpoint. No se encontró un MCP específico de WebPageTest; no está confirmado que exponga tests de WPT [V/I]. | Propietario; el código de WPT usa Polyform Shield [I] | — | a (si ya se paga Catchpoint) | Clave REST de Catchpoint. |
| **Unlighthouse** | https://github.com/harlan-zw/unlighthouse | Escanea con Lighthouse **todo un sitio** (descubre URLs) y genera un informe por ruta. Tiene modo CI [V/I]. | MIT [V] | v0.20.0, 2026-11-20; ~5k★ [V] | a (auditoría inicial de clientes), b | Ejecuta Chrome local contra el sitio. Sin telemetría documentada [I]. Solo da datos de laboratorio. |
| **Lighthouse CI** | https://github.com/GoogleChrome/lighthouse-ci | Aserciones de presupuesto (TBT, LCP…) en cada PR, servidor de históricos [I]. | Apache-2.0 [V] | Push el 2026-11-17 [V] | b (y clientes con CI) | Ninguno relevante. |
| **Lighthouse 13** | https://github.com/GoogleChrome/lighthouse | Motor base. La v13 sustituye los audits antiguos por *insights*, que es lo que rompe `psi-fetcher` [V]. Requiere Node 22.19+ [I según una fuente secundaria]. | Apache-2.0 [V] | Activo (push hoy) [V] | a, b | — |
| **web-vitals** (lib JS) | https://github.com/GoogleChrome/web-vitals | Mide LCP, INP y CLS en campo, con atribución (incluye LoAF para INP) [I]. | Apache-2.0 [V] | Push el 2026-11-12 [V] | a, b (RUM vía GTM → GA4) | Lo que envíe depende de la implementación. |
| **sitespeed.io** | https://github.com/sitespeedio/sitespeed.io | Suite de código abierto: navegador real, vídeo, presupuestos, Grafana [I]. | MIT [V] | Push el 2026-12-04 [V] | a (laboratorio propio y alternativa a WPT) | Autoalojado. |

### 3.2 Agent Skills de rendimiento web (Claude Code / Codex / Cursor)

| Nombre | URL | Qué hace | Licencia | Mantenimiento | Sirve para | Riesgos |
|---|---|---|---|---|---|---|
| **modern-web-guidance** (GoogleChrome; con Edge, Mozilla y MDN) | https://github.com/GoogleChrome/modern-web-guidance | SKILL.md + CLI `npx modern-web-guidance`. Más de 100 guías: rendimiento (long tasks, INP, prioridad de scripts e imágenes, scripts pesados), CSS, a11y… Plugin para Claude Code y Codex [V]. | Apache-2.0 [V] | Push el 2026-12-02; ~29k★ [V]. **Ya instalada** [V] | a, b | **Telemetría anónima activada por defecto** (agente, IDs de guías, consultas generadas; dice no enviar los prompts). Se desactiva con `DISABLE_TELEMETRY=1` [V]. Ejecuta `npx …@latest` en cada uso: dependencia de red y de npm [V]. |
| **web-quality-skills** (Addy Osmani) | https://github.com/addyosmani/web-quality-skills | 6 skills: `performance` (v2.0, "evidence-led": RUM para priorizar y trazas para diagnosticar), `core-web-vitals`, `web-quality-audit`, `accessibility`, `seo`, `best-practices` [V]. | MIT [V] | Push el 2026-08-24; ~3,2k★ [V] | a, b | Solo texto, sin scripts [I]. Lleva más de 3 meses sin cambios: revisar si menciona Lighthouse 13. |
| **react-best-practices** (Vercel) | https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices | 70 reglas en 8 categorías por impacto: waterfalls, bundle (`bundle-dynamic-imports`, `bundle-defer-third-party`), re-render… [V]. | MIT (en SKILL.md y README; el repo no declara SPDX) [V] | Push el 2026-11-20; ~35k★ [V] | b (y clientes con React/Next) | Solo texto. Parte está orientada a App Router / RSC y no aplica al Pages Router [I]. |
| **vercel-optimize** (Vercel) | mismo repositorio, `skills/vercel-optimize` | Auditoría de coste y rendimiento basada en métricas de Vercel (CLI v53+, Observability Plus) [V]. | MIT [I] | v1.2.0 [V] | b (si la web está en Vercel) | Requiere sesión de la CLI de Vercel. Ejecuta scripts de recolección [V]. |
| **tech-leads-club/agent-skills** | https://github.com/tech-leads-club/agent-skills | Skills `core-web-vitals`, `perf-lighthouse`, `perf-web-optimization`, `perf-astro` [V]. | MIT (archivo LICENSE) [V] | Push el 2026-12-01; ~7,2k★ [V] | a | Comunitario: hay que revisar el contenido antes de usarlo. |
| **web-perf** (Warp oz-skills, mksglu, otros) | https://github.com/warpdotdev/oz-skills | Auditoría guiada que **usa Chrome DevTools MCP** (exige `performance_start_trace`) [I según el listado]. | MIT (Warp) [V] | Warp: push el 2026-08-15. mksglu: febrero de 2026, 2★ [V] | a | Copias derivadas de calidad variable. |
| **Skills de Chrome DevTools MCP** | `skills/` del repo de DevTools MCP | `debug-optimize-lcp`, `memory-leak-debugging`, `chrome-devtools`, `troubleshooting`, etc. [V]. No hay una skill específica de INP o TBT [V]. | Apache-2.0 [V] | v1.15.0 [V] | a, b | Las de la sección 3.1. |
| **anthropics/skills** | https://github.com/anthropics/skills | No tiene ninguna skill de rendimiento web. Solo `webapp-testing` (Playwright) [V]. | (sin SPDX) | Activo [V] | — | — |
| **openai/skills** (Codex) | https://github.com/openai/skills | Solo `playwright` y `playwright-interactive`. Ninguna de rendimiento [V]. | (sin SPDX) | Push el 2026-10-28 [V] | — | — |

**Observación [V]:** los directorios (skills.sh, tessl, claudeskills.info, claudepluginhub) están llenos de **copias** de las mismas skills. Conviene instalar siempre desde el repositorio original y fijar un commit.

### 3.3 Skills y librerías de three.js / WebGL

| Nombre | URL | Qué hace | Licencia | Mantenimiento | Sirve para | Riesgos / notas |
|---|---|---|---|---|---|---|
| **CloudAI-X/threejs-skills** | https://github.com/CloudAI-X/threejs-skills | 13 skills; `threejs-performance` apunta a r186: draw calls, instancing y BatchedMesh, KTX2, fill rate, `compileAsync`, WebGPU/TSL [V]. | MIT [V] | Push el 2026-10-19; ~4,8k★ [V] | b | **No cubre** OffscreenCanvas, workers, carga diferida ni TBT de carga [V, por grep]. Escrito para r186; Hype usa r170 (0.170) [V]. |
| **emalorenzo/three-agent-skills** | https://github.com/emalorenzo/three-agent-skills | `three-best-practices` (más de 120 reglas) + R3F [V/I]. | **Sin licencia declarada** [V] | Push el 2026-01-28; 81★ [V] | b (solo lectura) | Sin licencia, no se puede redistribuir. Lleva 10 meses sin actividad. Tampoco cubre workers ni TBT [V]. |
| **@react-three/offscreen** (pmndrs) | https://github.com/pmndrs/react-three-offscreen | R3F en worker con fallback al hilo principal [V/I]. | MIT [V] | **Último push: 2025-01-30** [V] | b (referencia) | Hype no usa R3F. Sirve como patrón, no como dependencia. |
| **three.js** (WebGLRenderer) | https://threejs.org/docs/pages/WebGLRenderer.html | `compileAsync()` usa `KHR_parallel_shader_compile`; `initTexture()` precarga texturas [V]. | MIT | Activo [V] | b | — |
| **OGL** | https://github.com/oframe/ogl | WebGL mínimo, API parecida a three.js [I]. | Unlicense (en package.json) [V] | **Último push: 2025-04-13** [V] | b (alternativa ligera) | Poco mantenimiento. Habría que reescribir PBR y *transmission* [I]. |
| **TWGL** | https://github.com/greggman/twgl.js | Utilidades WebGL de bajo nivel [I]. | MIT [V] | Push el 2026-12-01 [V] | b | Todo el sombreado es manual. |
| **regl** | https://github.com/regl-project/regl | WebGL funcional y declarativo [I]. | MIT [V] | Push el 2026-12-01 [V] | b | Ídem. |
| **curtains.js / gpu-curtains** | https://github.com/martinlaxenaire/gpu-curtains | Planos WebGL/WebGPU sincronizados con el DOM (efectos de imagen) [I]. | MIT [V] | curtains: 2025-04 · gpu-curtains: 2026-11-24 [V] | b (efectos 2.5D, no vidrio 3D) | — |
| **glTF-Transform** | https://github.com/donmccurdy/glTF-Transform | Optimiza assets (Draco/Meshopt, KTX2) [I]. | MIT [V] | Push el 2026-11-30 [V] | b (si se usan modelos) | Hype genera la geometría en código, así que su utilidad es limitada [V]. |
| **stats-gl / r3f-perf** | https://github.com/RenaudRohlinger/stats-gl | Medición de CPU/GPU por frame [I]. | MIT (package.json) [V] | stats-gl: 2026-07; r3f-perf: 2024-12 [V] | b (desarrollo) | — |

### 3.4 Terceros y GTM

| Nombre | URL | Qué hace | Licencia | Mantenimiento | Sirve para | Riesgos |
|---|---|---|---|---|---|---|
| **`next/script` `strategy="worker"`** (Partytown) | https://nextjs.org/docs/pages/api-reference/components/script | Ejecuta scripts de terceros en un worker. **Experimental y solo para `pages/`** (encaja con Hype) [V]. | MIT | Partytown v1.0.6, 2026-12-01 [V] | b, a (Next) | No garantiza compatibilidad con todos los terceros [V]. GTM, Consent Mode y píxeles en Partytown suelen fallar o perder eventos [I]: requiere QA del etiquetado. |
| **`lazyOnload` / `afterInteractive`** | misma URL | `lazyOnload` carga en tiempo ocioso tras cargar todos los recursos [V]. | — | — | b | Retrasar GTM puede perder *pageviews* o atribución en rebotes rápidos [I]. Es una decisión de negocio. |
| **Google tag gateway / server-side GTM** | https://developers.google.com/tag-platform/tag-manager/server-side/dependency-serving | Sirve los scripts de Google desde un dominio propio. sGTM traslada la ejecución al servidor [V/I]. | Servicio de Google | — | a (servicio adicional vendible), b | Gateway **no** reduce la ejecución en el navegador; sGTM sí, porque elimina tags del cliente [I según fuentes secundarias]. |
| **tac-gtm MCP** (ya instalado) | local | Auditoría de contenedores GTM en solo lectura [V]. | interno | — | a, b | Solo lectura [V]. Combinado con `third-parties-insight`, da el coste de cada tag. |

---

## 4. Técnicas para 3D rápido (aplicadas a la web de Hype)

**Diagnóstico del código actual (lectura de `hype-digital_web`) [V]:**
- three.js 0.170. El renderer se crea en `lib/sceneKit.ts` con `antialias:true` y `powerPreference:'high-performance'`, con DPR limitado a 2 y bucle pausado fuera del viewport o con la pestaña oculta. Esto último ya está bien hecho.
- La escena se carga con `import('@/lib/scenes')` dentro de `useEffect`, así que se ejecuta **justo después de hidratar**, dentro de la ventana que mide TBT.
- Al montar se ejecutan de forma síncrona `PMREMGenerator.fromScene(studio())`, materiales `MeshPhysicalMaterial` con `transmission` (render de una pasada extra y shaders pesados) y un primer frame forzado. No hay `compileAsync`, `requestIdleCallback` ni OffscreenCanvas.
- GTM se inyecta como snippet inline en el `<head>` de `pages/_document.js`.
- **Inferencia [I], pendiente de medir con traza:** la mayor parte del TBT de la home probablemente viene de la hidratación, la evaluación de three.js, el PMREM y la compilación de shaders, y de gtm.js con sus tags.

**Técnicas, por impacto esperado en TBT:**

1. **OffscreenCanvas + Web Worker (la única que saca el trabajo del cómputo de TBT).** El canvas se transfiere con `transferControlToOffscreen()` y el worker hace todo el three.js: escena, PMREM, compilación y bucle [V: manual de three.js]. TBT solo cuenta tareas largas del **hilo principal** [I: definición de web.dev], así que el trabajo en el worker no suma.
   - Coste: no hay DOM en el worker. Hay que reenviar por `postMessage` el tamaño, el puntero o arrastre, `prefers-reduced-motion`, la visibilidad (IntersectionObserver en el hilo principal) y las lecturas (`Readout`).
   - Algunos loaders no funcionan en workers [V]. Hype genera la geometría en código, así que el impacto es bajo [I].
   - `CanvasTexture` sobre `document.createElement('canvas')` (en `floorGlow`) debe pasar a `OffscreenCanvas` [V en código].
   - Soporte: Chrome, Edge, Firefox y Safari 17+ [I]. Se mantiene un fallback al hilo principal.
   - El hilo principal solo paga el bundle de un worker pequeño. Conviene cargar three.js **dentro** del worker, no en el bundle de la página.
   - Patrón de referencia: `@react-three/offscreen`, aunque esté poco mantenido.

2. **`renderer.compileAsync(scene, camera)` antes del primer `render()`.** Usa `KHR_parallel_shader_compile` y resuelve cuando la escena puede renderizar sin bloquearse por la compilación [V: documentación de three.js].
   - Sirve como solución intermedia si no se migra al worker.
   - Reduce el bloqueo, pero la creación de programas, el PMREM y la subida de texturas siguen en el hilo principal [I].
   - Complementar con `initTexture()` [V].

3. **Arranque diferido y por trozos.**
   - Montar la escena tras `requestIdleCallback` (con `timeout`) o la primera interacción, partiendo la inicialización con `scheduler.yield()` o `setTimeout(0)` entre fases: renderer, entorno, compilación y primer frame. La guía `break-up-long-tasks` de modern-web-guidance cubre `scheduler.yield` [V].
   - Generar el entorno PMREM con menos resolución, precalcularlo como textura HDR/KTX2 o sustituirlo por un `RoomEnvironment` más barato [I].
   - **Aviso:** Lighthouse sigue trazando hasta que la CPU y la red quedan inactivas, así que diferir unos cientos de ms sin trocear puede seguir contando [I]. No vale "esconder" el 3D a Lighthouse por user-agent: es una práctica engañosa y mide mal la experiencia real.

4. **Póster estático como primer pintado.** El `<canvas>` WebGL no es candidato a LCP [I]. Una imagen AVIF/WebP del render (con `fetchpriority="high"` si está sobre el pliegue) da un LCP inmediato, y el canvas aparece encima con un fundido cuando esté listo. Así el 3D deja de condicionar LCP y CLS.

5. **Niveles de calidad por dispositivo.**
   - En móvil o con `navigator.hardwareConcurrency` bajo: `antialias:false` (o FXAA en postprocesado), DPR de 1–1,5, menor `thickness` o `samples` de *transmission*, o sustituir *transmission* por un falso refractado con un env map. Para dispositivos débiles, un vídeo o una imagen en bucle [I].
   - `powerPreference:'high-performance'` puede activar la GPU discreta y retrasar la creación del contexto en portátiles. Probar `'default'` [I].

6. **Tamaño del bundle.** `import * as THREE from 'three'` limita el tree-shaking [I]. Con el worker deja de importar para TBT. Si no se migra, conviene importar por módulos y comprobarlo con `@next/bundle-analyzer`.

7. **WebGPU (`three/webgpu` + TSL).** El soporte ya es amplio en escritorio (Chrome/Edge 113+, Safari 26, Firefox 141+ en Windows), pero en Android es parcial (Android 12+ con GPU Qualcomm/ARM) [I: web.dev, noviembre de 2025]. Tiene compilación asíncrona de pipelines [I]. **No es la palanca para el TBT**: migrar implica reescribir materiales en TSL y mantener un fallback a WebGL2. Es mejor posponerlo y aplicar primero los puntos 1–4.

8. **Alternativas ligeras (OGL, TWGL, regl, curtains) o CSS/SVG 3D.** Reducen los KB de JS [I], pero el coste dominante (shaders de vidrio, PMREM) se reescribiría a mano y se perdería el PBR de three.js. Solo compensan para efectos 2.5D sencillos. Para el "vidrio de impacto" conviene quedarse con three.js en un worker [I].

9. **Medir con rigor.** Usar Chrome DevTools MCP (`emulate cpuThrottlingRate:4` + traza) y Lighthouse CI con una aserción `total-blocking-time` ≤ 20 ms (escritorio) y ≤ 300 ms (móvil), más `renderer.info` y `stats-gl` en desarrollo. Hay que leer siempre la traza: el TBT de Lighthouse varía entre runs [I].

---

## 5. Huecos donde vale la pena una skill propia de Hype

| # | Skill propuesta | Por qué no existe hoy | Contenido mínimo |
|---|---|---|---|
| 1 | **`hype-wpo-wordpress`** (servicio a clientes, Claude Code + Codex) | Las skills públicas son genéricas o de frameworks JS. Ninguna es para **WordPress + Elementor + hosting habitual en LATAM** ni produce entregables comerciales en español [V, por revisión de catálogos]. | Migrar `claude-project/00–07` a `SKILL.md` + `references/`. Script propio de PSI/CrUX corregido (IDs de Lighthouse 13 `*-insight`, `originLoadingExperience`, p75 de LCP, INP y CLS, mediana, versión de Lighthouse). Lectura de Site Health. Uso opcional de Chrome DevTools MCP y `tac-gtm`. Plantillas de informe y propuesta. Regla de "no estimar sin datos". |
| 2 | **`hype-3d-tbt-budget`** (web de Hype y clientes con 3D) | Las skills de three.js tratan los FPS y la memoria, no el **coste de carga en el hilo principal (TBT/INP)**. Ninguna menciona OffscreenCanvas ni workers [V, por grep en CloudAI-X y emalorenzo]. | Patrón worker + fallback, `compileAsync`, arranque troceado e idle, póster para LCP, niveles de calidad, checklist de *transmission* y PMREM, y una prueba de Playwright + Lighthouse que falle si el TBT supera el presupuesto. |
| 3 | **`hype-third-party-budget`** (GTM, píxeles, chat) | Ninguna skill combina la **auditoría del contenedor GTM** con el coste medido de cada tag (`third-parties-insight`, *bootup-time* por origen) ni plantea las decisiones de negocio (retrasar o perder atribución, Partytown, sGTM). | Flujo: `tac-gtm` → inventario de tags → traza → coste por tag → recomendación (eliminar, disparar tras consentimiento, `lazyOnload`, sGTM). Vendible como servicio adicional. |
| 4 | **`hype-perf-gate`** (CI) | Existen las piezas (Lighthouse CI, `check` de pagespeed-insights-mcp, Unlighthouse), pero no una receta para el stack de Hype (Next 14 Pages Router + Playwright ya configurado) [V: `playwright.config.js` existe]. | Presupuestos por ruta, ejecución con CPU 4x, comparación con línea base e informe en el PR. |

**Orden sugerido:**
1. Corregir `psi-fetcher` (horas).
2. Instalar Chrome DevTools MCP sin telemetría y usarlo para trazar la home de Hype (1 sesión).
3. Crear la skill 2 aplicándola a la web de Hype.
4. Crear la skill 1 para el servicio.
5. Crear las skills 3 y 4.

---

## 6. Advertencias y límites de esta investigación

- No se ejecutó ninguna herramienta de terceros, así que **no hay mediciones nuevas**. Las afirmaciones sobre el origen del TBT de la web de Hype son inferencias a partir del código.
- Las fechas de mantenimiento son el `pushed_at` de GitHub. Un push reciente no garantiza que la skill esté al día (por ejemplo, con Lighthouse 13).
- El soporte de WebGPU y OffscreenCanvas se basa en fuentes de finales de 2025 o en conocimiento general. Conviene comprobarlo en caniuse antes de decidir.
- En los resultados reales de PSI el ID observado es `cache-insight`, mientras que el blog de Lighthouse 13 lo llama `use-cache-insight` [V en ambos]. Hay que validar los IDs contra una respuesta real de la API al corregir el script.

## Fuentes principales

- Chrome DevTools MCP: README y `docs/tool-reference.md` (GitHub), https://developer.chrome.com/blog/chrome-devtools-mcp
- Lighthouse 13: https://developer.chrome.com/blog/lighthouse-13-0
- Modern Web Guidance: https://developer.chrome.com/docs/modern-web-guidance/get-started · README (telemetría)
- Next.js Script (Pages Router): https://nextjs.org/docs/pages/api-reference/components/script
- three.js WebGLRenderer: https://threejs.org/docs/pages/WebGLRenderer.html · OffscreenCanvas: https://threejs.org/manual/en/offscreencanvas
- Vercel react-best-practices: https://vercel.com/blog/introducing-react-best-practices
- DebugBear MCP: https://www.debugbear.com/docs/mcp
- WebGPU: https://web.dev/blog/webgpu-supported-major-browsers
- Google tag gateway: https://developers.google.com/tag-platform/tag-manager/server-side/dependency-serving
- Metadatos de GitHub (licencia, push, estrellas, releases) consultados con `gh api` el 2026-12-04.
