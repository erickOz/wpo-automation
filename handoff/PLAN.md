# PLAN.md — Toolkit de WPO

> Estados: `[ ]` pendiente · `[~]` en progreso · `[x]` terminada y verificada · `[!]` bloqueada.
> La hoja de ruta de los tres toolkits (WPO, SEO, CRO) está en `../PLAN.md`; este plan es el detalle del de WPO.

## Fase 1: primera versión (2026-12-06)

- [x] T-01.1 Referencias: perfiles, método, terceros, imágenes, fuentes, caché, 3D.
- [x] T-01.2 Orquestador `wpo-orchestrator` con activación por tipo de producto y paso «guardar en GrowthOps».
- [x] T-01.3 `hype-perf-budget` (script, presupuestos por producto, pruebas) y primera medición real de hy-pedigital.com.
- [x] T-01.4 `hype-third-party-floor`, `hype-psi` (con pruebas), `hype-image-audit` (con pruebas), `hype-3d-tbt-budget`.
- [x] T-01.5 Aprendizajes de campo de hype-digital_web (12 candidatos).
- [x] T-01.6 Tarea T-202 en GrowthOps para importar los resultados del toolkit.

## Siguiente

- [ ] T-01.7 Ejecutar `hype-psi` contra hy-pedigital.com con la clave del Llavero y añadir el campo (CrUX) a los aprendizajes.
- [ ] T-01.8 Revisión del propietario de los 12 candidatos; los aprobados pasan a `references/`.
- [ ] T-01.9 `hype-wpo-wordpress` a partir de `claude-project/00–07`.
- [ ] T-01.10 Medir Perfil Modul (antes/después de imágenes) con `hype-image-audit` + `hype-perf-budget`.
- [ ] T-01.11 Decidir si el repo pasa a llamarse `wpo-intelligence`.
- [ ] T-01.12 Publicar como código abierto las piezas pequeñas que el propietario elija (por ejemplo, el shim del worker 3D).

## Ecosistema

- [x] Nota del ecosistema v3 (pedido #1, 2026-12-08): `docs/ecosistema.md` (toolkit: qué hace, qué no hace y con quién habla, según el mapa v3 `growthops/docs/ecosistema/DIVISION-POR-REPO.md`) y sección «Ecosistema (Hype Stack)» en `AGENTS.md` con la línea de revisar el mapa §2-3 y abrir un `pedido` si el dueño es otro repositorio. Verificación: E0, coincide con la fila de wpo-automation en el mapa.
