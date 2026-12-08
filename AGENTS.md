# AGENTS.md — Toolkit de WPO

Doctrina para cualquier agente que trabaje en este repo o use sus skills.

## Qué es

El toolkit de rendimiento web de Hype Digital Studio: conocimiento (`references/`), skills (`skills/`) y aprendizajes de campo (`research/campo/`). Ver `README.md`.

## Ecosistema (Hype Stack)

Este repo es un **toolkit** de Hype Stack. Qué hace, qué no hace y con quién habla: [`docs/ecosistema.md`](docs/ecosistema.md).

Antes de crear una tarea, revisa `growthops/docs/ecosistema/DIVISION-POR-REPO.md` §2-3. Si el dueño es otro repositorio, abre un `pedido`.

## Reglas

1. **Mide antes de opinar y con el mismo método antes y después.** Guarda la versión del sitio (commit o fecha de despliegue) con cada medición.
2. **Laboratorio no es campo.** No digas «los usuarios lo viven más rápido» sin CrUX.
3. **Nunca quites un evento de medición** para ganar velocidad: aplázalo.
4. **Nada pasa a producción sin la aprobación del propietario.** Él revisa en local antes y en producción después. Este repo no despliega nada.
5. **Siempre dentro de las reglas de cada plataforma** (Consent Mode, términos de Google y Meta).
6. **Candidatos vs. reglas:** lo aprendido entra en `research/campo/<repo>/APRENDIZAJES.md` como candidato; pasa a `references/` solo cuando el propietario lo aprueba.
7. **Sin datos de clientes en el repo.** Los datos crudos de una auditoría de cliente van a `growthops/data/runtime/private/reports/<cliente>/`. Aquí solo mediciones de sitios propios o anonimizadas.
8. **Secretos, nunca en el repo.** La clave de PageSpeed vive en el Llavero (`growthops-pagespeed` / `api-key`) o en `PSI_KEY`. `.env` está ignorado.
9. **Guarda en GrowthOps** al cerrar cada auditoría (ver el orquestador).
10. Skills con solo los seis campos del estándar abierto (`name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`) y sin inyección dinámica.
11. Código abierto: solo piezas pequeñas y genéricas, cuando el propietario lo decida.

## Verificación

`node --test skills/*/tests/*.test.mjs` antes de cada commit con código.

## Relevo

Lee `handoff/PLAN.md` y las últimas entradas de `handoff/PROGRESS.md` al empezar; deja una entrada al terminar.

## Referencias

| Archivo | Para qué |
|---|---|
| `references/README.md` | Índice del conocimiento |
| `skills/wpo-orchestrator/SKILL.md` | Punto de entrada |
| `CRITERIOS-AUDITORIA.md` | Criterios con evidencia |
| `PLAN.md` | Hoja de ruta de los toolkits |
| `docs/ecosistema.md` | Papel de este repo en Hype Stack (mapa v3) |
