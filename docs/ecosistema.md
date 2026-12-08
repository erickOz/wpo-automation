# wpo-automation (toolkit de WPO) dentro de Hype Stack

> Nota del ecosistema (pedido #1, 2026-12-08). **Fuente que manda:** `docs/ecosistema/DIVISION-POR-REPO.md` del repo
> hermano **growthops** (v3, §1-3). Si chocan, gana ese documento; si el código contradice a los dos, gana el código y
> se avisa a GrowthOps con un `pedido`.

**Hype Stack** es el ecosistema completo de Hype Digital: cuatro islas (negocio, atribución, operación y contenido),
los motores que leen o escriben en las plataformas y los toolkits de criterio.

## Qué es

Un **toolkit** de Hype Stack: el criterio de rendimiento web (WPO). Reglas y skills instaladas como enlaces en la carpeta de skills del usuario,
sin backend ni base de datos. Los toolkits son cuatro: cro-intelligence, seo-intelligence, web-design-intelligence y
wpo-automation.

## Qué hace

- Criterio de rendimiento web: Core Web Vitals, terceros y etiquetas, imágenes, fuentes, caché y escenas 3D.
- Mide a pedido con el mismo método antes y después: orquestadora `wpo-orchestrator` y skills `hype-perf-budget`, `hype-third-party-floor`, `hype-psi`, `hype-image-audit` y `hype-3d-tbt-budget`.

## Qué no hace

- Guardar datos de clientes ni la serie diaria de velocidad de las landings: es de GrowthOps (dueño de los resultados y la vigilancia).
- Desplegar o cambiar un sitio: lo hace el agente del repo del sitio o hype-webmaster si no hay git, con aprobación del propietario.
- Quitar un evento de medición para ganar velocidad.

## Con quién habla

| Con | Para qué |
|---|---|
| GrowthOps (isla de operación) | Guarda los resultados de cada uso: análisis, decisiones y datos crudos del cliente (MCP `growthops`, `add_analysis`) |
| GrowthOps, además | Mide cada día la velocidad de las landings (`landing-speed`); el toolkit da el criterio |
| web-design-intelligence, seo-intelligence, cro-intelligence | Diseño, SEO y conversión: cada uno su criterio |
| Los proyectos donde se usa | Devuelven lo aprendido como candidatos a `research/campo/` de este repositorio; solo el propietario los asciende a regla |

Si una tarea le toca a otro repositorio, no se editan sus archivos desde aquí: se abre un issue `pedido` en el repo dueño.
