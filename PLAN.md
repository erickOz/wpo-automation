# Plan: toolkits de WPO, SEO y CRO

> Pedido del propietario (2026-12-06). **Prioridad 1 del ecosistema.** Se empieza en una sesión próxima; todavía no hay trabajo hecho.
> Contexto: `~/Developer/growthops/docs/ecosistema/PROCESOS.md` (catálogo de procesos, sección «Piezas por construir») y `~/Developer/growthops/docs/ecosistema/DECISION-webmaster-wpo-seo-cro-2026-12.md` (sección «ESTADO DE LA CONVERSACIÓN»).

## El modelo: igual que Web Design Intelligence

Cada toolkit tiene tres piezas:

1. **Un repo con el conocimiento:** reglas, patrones, criterios de auditoría con evidencia y fecha, y aprendizajes de campo por proyecto.
2. **Una skill pequeña, enlazada al repo** (un symlink en `~/.claude/skills`, como `adaptive-design-orchestrator`), que **se activa sola cuando aplica según el tipo de producto**. Por ejemplo, el WPO es crítico en una landing y menor en un sistema interno.
3. **Bitácoras de cada proyecto** que alimentan candidatos. Un candidato solo pasa a regla cuando el propietario lo aprueba.

Las cifras (rendimiento por página y día, posiciones e impresiones por página y keyword, experimentos de CRO) se guardan en **GrowthOps**. El toolkit da el criterio; GrowthOps, la memoria.

## Tareas

- [ ] T-01 **Toolkit de WPO** a partir de este repo. Material de partida: `CRITERIOS-AUDITORIA.md`, `SKILLS-PROPIAS.md`, `investigacion-skills-wpo-2026-12.md` y `psi-fetcher.js`.
  - Ordenar el conocimiento por perfil de producto (landing, e-commerce, corporativo, SaaS, interno), con lo que es crítico en cada uno.
  - Escribir la skill que se activa sola, con su criterio de cuándo aplica y cuándo no.
  - Conectar la medición con GrowthOps (que ya mide la velocidad de las landings con PageSpeed) en vez de duplicarla.
  - Incluir el uso de `imgs-optimizer` para comprimir imágenes (caso Perfil Module).
- [~] T-02 **Toolkit de SEO: repo creado, primera versión (2026-12-06)** → [`erickOz/seo-intelligence`](https://github.com/erickOz/seo-intelligence) (privado; nombre provisional), en `~/Developer/seo-intelligence`. Hecho: `seo-orchestrator`, `hype-seo-gate` (con pruebas y primera corrida en hy-pedigital.com), `hype-keyword-validate`, `hype-indexing-check` y 12 aprendizajes candidatos. Falta: revisión del propietario de los candidatos, probar keyword-validate de punta a punta, `hype-geo-monitor`. Alcance original:
  - `hype-keyword-validate`: Keyword Planner del gads-mcp + Search Console + variantes del español por país.
  - `hype-seo-gate`: un chequeo antes de publicar que falla si hay dos canonical, si `/en` aparece con y sin barra, o si el mismo contenido es indexable en dos lugares. Los tres casos ocurrieron en hy-pedigital.com el 2026-12-05/06.
  - SEO técnico (canonical, hreflang, sitemap, redirecciones) y de contenido.
  - Material: `~/Developer/growthops/docs/ecosistema/investigaciones/investigacion-seo-cro-skills-2026-12.md`.
- [~] T-03 **Toolkit de CRO: repo `cro-intelligence` creado, primera versión** (2026-12-06): https://github.com/erickOz/cro-intelligence. Referencias, orquestadora `cro-orchestrator` (symlink en `~/.claude/skills`), `hype-cro-audit`, `hype-low-traffic-tests` (calculadora con pruebas), `hype-form-analytics` y `hype-experiment-log`; los datos se guardan en GrowthOps (tarea T-203 en su plan). Falta el primer uso real (Perfil Module).
- [ ] T-04 Decidir cómo se distribuyen los toolkits, con el mismo criterio para los tres: por defecto, symlink de la skill como WDI; plugin si hace falta usarlo en otras cuentas o equipos.

## Reglas del propietario que aplican

- Siempre dentro de las reglas de cada plataforma (por ejemplo, nunca la Indexing API de Google para artículos).
- Publicar como código abierto solo piezas pequeñas y genéricas (skills sueltas); el resto es privado.
