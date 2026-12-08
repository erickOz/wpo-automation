# PROGRESS.md — Registro de relevo

> Entradas nuevas al inicio. Quien retoma solo necesita las últimas 2-3.

---

## 2026-12-08 — Nota del ecosistema v3, pedido #1 (completa) — Claude Code / Opus 5.5

- **Hecho:** `docs/ecosistema.md` (toolkit: qué hace, qué no hace y con quién habla, según el mapa v3 `growthops/docs/ecosistema/DIVISION-POR-REPO.md`) y sección «Ecosistema (Hype Stack)» en `AGENTS.md` con la línea de revisar el mapa §2-3 y abrir un `pedido` si el dueño es otro repositorio.
- **Decisiones:** no había nota previa ni mención a «tres islas». Solo documentación, rama `docs/nota-ecosistema-v3` con pull request.
- **Verificación:** E0, la nota coincide con la fila de wpo-automation en el mapa v3 (§1, §2 y §3: criterio aquí, resultados y vigilancia en GrowthOps).

---

## 2026-12-06 — T-01 primera versión del toolkit de WPO (completa) — Claude Code / Opus 5.5

- **Hecho:** `references/` (8 archivos), `skills/wpo-orchestrator`, `skills/hype-perf-budget` (script generalizado desde `hype-digital_web/scripts/perf-budget.mjs`, `budgets.json` por producto, pruebas), `skills/hype-third-party-floor`, `skills/hype-psi` (corrige los fallos de `psi-fetcher.js`, pruebas), `skills/hype-image-audit` (pruebas; comando real de imgs-optimizer), `skills/hype-3d-tbt-budget`, `research/campo/hype-digital_web/APRENDIZAJES.md` (12 candidatos + primera medición), README, AGENTS, CLAUDE, `handoff/`. Symlink `~/.claude/skills/wpo-orchestrator`. Tarea T-202 en GrowthOps (PR #295) para importar los JSON del toolkit.
- **Pendiente:** ver `handoff/PLAN.md` «Siguiente» (campo con `hype-psi`, revisión de candidatos, `hype-wpo-wordpress`).
- **Decisiones:**
  - El repo conserva el nombre `wpo-automation`.
  - El toolkit mide a pedido y da criterio; GrowthOps guarda la serie diaria (no se duplica `landing-speed`).
  - Solo se juzgan contra el presupuesto las filas con terceros; las de sin terceros son diagnóstico.
  - Playwright se resuelve desde el directorio de trabajo para no instalar dependencias aquí.
- **Gotchas:**
  - El TBT del script es aproximado (long tasks hasta 3 s tras `load`), no el de Lighthouse.
  - `psi-results-*.json` antiguos contienen URLs de clientes y están ignorados; no los subas.
  - El agente del toolkit de SEO edita la línea T-02 de `PLAN.md` (raíz); este agente solo toca T-01.
- **Verificación:** `node --test skills/*/tests/*.test.mjs` → 12 pruebas OK. Medición real: `research/campo/hype-digital_web/mediciones/2026-12-06-perf-budget.md` (móvil 4x fuera de presupuesto: home 741 ms, legal 336 ms; escritorio dentro).
