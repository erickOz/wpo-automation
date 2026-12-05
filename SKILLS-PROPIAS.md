# Skills, plugins y librerías propias de WPO — backlog y aprendizajes

> Criterio del propietario (2026-12-04): cada hueco se documenta y se construye primero para uso propio. **Se publica como código abierto solo lo pequeño y genérico que no cueste mucho** (una skill, una librería o un plugin sueltos). Los productos propios (hype-panel, social-research, social-media-generator, etc.) no se publican.
> Fuente de los huecos: `investigacion-skills-wpo-2026-12.md` §5. Aprendizajes prácticos: T-29.1 en `hype-digital_web` (handoff/PROGRESS.md, 2026-12-04).

## Ya instalado desde terceros (fijado a commit, ver PROVENANCE.txt en cada carpeta de ~/.claude/skills)

- `addyosmani/web-quality-skills` @ afa8da9 (MIT): `performance`, `core-web-vitals`, `web-quality-audit`, `accessibility`, `seo`, `best-practices`. Revisado: `scripts/analyze.sh` es de solo lectura.
- `vercel-labs/agent-skills` → `vercel-react-best-practices` @ 5a37a63 (MIT). Parte de las reglas son de App Router/RSC; no aplican a Pages Router.
- Ya estaba: `modern-web-guidance` (Google). Exportar `DISABLE_TELEMETRY=1`.

## Huecos → qué construir

| # | Nombre | Tipo | Estado | Prioridad |
|---|---|---|---|---|
| 1 | `hype-3d-tbt-budget` | skill + librería | **evidencia lista** (abajo) | 1 |
| 2 | `psi-fetcher` corregido → `hype-psi` | librería/CLI | por hacer (horas) | 1 |
| 3 | `hype-third-party-budget` | skill | por hacer; depende de la investigación GTM en curso en social-research | 2 |
| 4 | `hype-wpo-wordpress` | skill | migrar `claude-project/00–07` | 2 |
| 5 | `hype-perf-gate` | skill + script CI | semilla: `hype-digital_web/scripts/perf-budget.mjs` | 3 |

### 1. `hype-3d-tbt-budget` — lo aprendido en la práctica (T-29.1)

- **El costo de un hero 3D no es la librería, es la carga en el hilo principal**: compilar shaders, generar el entorno (PMREM) y el primer frame. Con vidrio `transmission`, 5 escenas sumaban 803 ms de bloqueo en móvil 4x.
- **Patrón que funcionó sin reescribir escenas**: renderizar en un Web Worker con `OffscreenCanvas` y un *shim* mínimo de `window`/`document`/`IntersectionObserver`/`ResizeObserver`/`matchMedia` dentro del worker. La página solo reenvía tamaño, visibilidad, movimiento reducido y puntero. Resultado: 803 → 0 ms en móvil, 318 → 0 ms en escritorio; JS del hilo principal 330 → 184 KB. Archivos de referencia: `lib/workerShim.ts`, `lib/scene.worker.ts`, `components/GlassObject.tsx`.
- Gotchas: los observers del shim deben avisar en microtarea (si no, arrancan dos bucles de render); `stage()` debe aceptar un canvas externo; mantener un fallback al hilo principal y un interruptor (`?render=main`) para medir A/B.
- **El siguiente límite son los terceros**: una página vacía con GTM bloquea ~450 ms en móvil 4x. La skill 1 tiene que remitir a la 3.
- Contenido de la skill: patrón worker + fallback, `compileAsync` como paso intermedio, arranque en idle, póster para LCP, niveles de calidad por dispositivo, checklist de `transmission`/PMREM, prueba que falle si el TBT supera el presupuesto.
- Candidato a librería npm independiente: el shim del worker (no depende de three.js; vale para cualquier código WebGL escrito para el DOM). Ninguna existe hoy fuera de R3F (`@react-three/offscreen`, sin mantenimiento desde 2025-01).

### 2. `psi-fetcher` → `hype-psi`

Fallos verificados (ver informe §2): IDs de audits eliminados en Lighthouse 13 (perder `third-parties-insight` es grave para GTM), sin CrUX de origen, FID retirado, sin p75, media en lugar de mediana, sin versión de Lighthouse, URLs fijas del cliente.

### 3. `hype-third-party-budget`

Flujo: `tac-gtm` (inventario) → traza → costo por tag → decisión (eliminar, tras consentimiento, carga diferida al primer gesto/idle, server-side). Incluir el criterio de negocio del propietario: perder datos de quien rebota en <3 s es aceptable; perder conversiones (formulario, compra, WhatsApp, lectura de contenido) no lo es. Aclarar que Google tag gateway y servir `gtm.js` desde sGTM **no** reducen la ejecución en el navegador; lo que sí la reduce es sacar píxeles del cliente.

### 4 y 5

Ver informe §5.
