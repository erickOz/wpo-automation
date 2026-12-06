# Toolkit de WPO (wpo-automation)

Conocimiento, skills y scripts para el **rendimiento web** de los proyectos de Hype Digital Studio. Sigue el mismo modelo que Web Design Intelligence y el toolkit de SEO (`seo-intelligence`):

1. **Un repo con el conocimiento:** `references/` (perfiles, método, terceros, imágenes, fuentes, caché, 3D) y `CRITERIOS-AUDITORIA.md`.
2. **Una skill orquestadora que se activa sola cuando aplica:** `skills/wpo-orchestrator`. Ajusta cuánto pesa el WPO según el tipo de producto: crítico en una landing o un e-commerce, una mejora en un sistema interno.
3. **Bitácoras de cada proyecto** en `research/campo/<repo>/APRENDIZAJES.md`. Entran como candidatos; pasan a regla solo con la aprobación del propietario.

> El repo conserva el nombre `wpo-automation` para no romper enlaces. Si el propietario quiere coherencia con los otros toolkits, podría llamarse `wpo-intelligence`.

## Skills

| Skill | Qué hace | Estado |
|---|---|---|
| `wpo-orchestrator` | Clasifica el producto, mide antes de opinar, deriva, guarda en GrowthOps y registra candidatos | v0.1 |
| `hype-perf-budget` | Laboratorio con Playwright: bloqueo (TBT aprox.), LCP, JS kB, memoria, canvas; escritorio y móvil 4x; N corridas; con y sin terceros; presupuesto por producto | v0.1, con pruebas y primera medición real |
| `hype-third-party-floor` | Método del piso con y sin etiquetas (modo de `hype-perf-budget`) | v0.1 |
| `hype-psi` | PageSpeed Insights: Lighthouse (mediana) + CrUX p75 de URL y origen | v0.1, con pruebas (sin ejecutar contra la API: falta la clave en esta sesión) |
| `hype-image-audit` | Imágenes que pesan o sobran + comando de imgs-optimizer | v0.1, con pruebas |
| `hype-3d-tbt-budget` | Patrones para WebGL, 3D y partículas | v0.1 (documento) |

Las skills genéricas `core-web-vitals`, `performance` y `animation-performance` ya están instaladas en `~/.claude/skills`. El orquestador las usa; no las duplica.

## Instalar

Como Web Design Intelligence, con un enlace simbólico (la skill lee siempre la última versión del repo):

```sh
ln -s ~/Developer/wpo-automation/skills/wpo-orchestrator ~/.claude/skills/wpo-orchestrator
```

Las skills concretas se invocan desde el orquestador por su ruta en el repo; también se pueden enlazar igual si quieres llamarlas directo.

Para los scripts: Node 20+ y Playwright. Se ejecutan desde un proyecto que ya tenga Playwright (por ejemplo, el repo del sitio) o tras `npm i -D playwright` aquí.

## Relación con GrowthOps

- **GrowthOps guarda; el toolkit mide a pedido y da el criterio.** GrowthOps ya mide cada día la velocidad de las landings con PageSpeed (`landing-speed`, `docs/VELOCIDAD.md`).
- Cada auditoría termina con «guardar en GrowthOps»: `add_analysis` con el MCP `growthops` y los datos crudos en `growthops/data/runtime/private/reports/<cliente>/`. Tras un arreglo, `landing-speed --force` sobre la URL.
- Importar automáticamente el JSON de `hype-perf-budget` y de `hype-psi` es la tarea **T-202** de GrowthOps (registrada el 2026-12-06).

## Pruebas

```sh
node --test skills/*/tests/*.test.mjs
```

## Otros archivos

- `PLAN.md`: hoja de ruta de los tres toolkits (WPO, SEO, CRO).
- `handoff/`: plan y progreso de este repo para el relevo entre agentes.
- `SKILLS-PROPIAS.md` e `investigacion-skills-wpo-2026-12.md`: investigación y backlog de origen.
- `claude-project/`: material de WPO para WordPress (base de una futura `hype-wpo-wordpress`).
- `psi-fetcher.js`: versión anterior de `hype-psi`, conservada como referencia histórica.
