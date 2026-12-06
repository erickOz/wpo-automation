# Presupuesto de rendimiento — https://hy-pedigital.com

- Fecha: 2026-12-06T09:49:03.633Z
- Producto: **landing** (el rendimiento es crítico)
- Corridas por caso: 3 (mediana) · CPU móvil 4x · TBT aproximado con long tasks (no es la ventana FCP→TTI de Lighthouse)

| Perfil | Ruta | Terceros | TBT ms (rango) | LCP ms | JS kB | Total kB | Heap MB | Canvas |
|---|---|---|---|---|---|---|---|---|
| desktop | / | con | 19 (18–81) | 507 | 575 | 795 | 18.4 | 2 |
| desktop | /politica-de-privacidad | con | 0 (0–2) | 494 | 548 | 748 | 12.1 | 0 |
| mobile4x | / | con | 741 (657–1029) | 812 | 575 | 796 | 17.4 | 2 |
| mobile4x | /politica-de-privacidad | con | 336 (327–338) | 564 | 548 | 746 | 12.1 | 0 |
| desktop | / | sin | 18 (17–19) | 520 | 130 | 345 | 9.5 | 2 |
| desktop | /politica-de-privacidad | sin | 0 (0–0) | 480 | 131 | 328 | 9.5 | 0 |
| mobile4x | / | sin | 395 (378–405) | 778 | 130 | 345 | 9.5 | 2 |
| mobile4x | /politica-de-privacidad | sin | 63 (60–73) | 560 | 131 | 326 | 9.5 | 0 |

**Veredicto: fuera del presupuesto (4).**
- mobile4x /: tbt_ms = 741 (máximo 300)
- mobile4x /: js_kb = 575 (máximo 450)
- mobile4x /politica-de-privacidad: tbt_ms = 336 (máximo 300)
- mobile4x /politica-de-privacidad: js_kb = 548 (máximo 450)

> Medición de laboratorio. FPS en navegador sin pantalla no representa la GPU de un móvil real. Para datos de campo, usa `hype-psi` (CrUX).
