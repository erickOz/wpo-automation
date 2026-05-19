# Plugins Recomendados — WPO WordPress
**Hype Digital** · Knowledge base del proyecto

> Referencia de selección de plugins por caso de uso. Siempre verificar compatibilidad con el stack del cliente antes de recomendar.

---

## Criterios de selección

Antes de recomendar un plugin, evaluar:
1. **Compatibilidad** con el tema y page builder activo del cliente
2. **Conflictos conocidos** con plugins ya instalados (especialmente caché + caché)
3. **Tipo de hosting** — LiteSpeed Cache solo tiene sentido en servidores LiteSpeed
4. **Presupuesto** — distinguir opciones free vs premium
5. **Nivel técnico** del cliente si va a administrarlo él mismo

**Regla de oro**: nunca instalar dos plugins que hagan lo mismo. Un sitio con WP Rocket + W3 Total Cache + LiteSpeed Cache activos simultáneamente es un problema garantizado.

---

## 1. Caché de página

| Plugin | Licencia | Ideal para | Notas |
|---|---|---|---|
| **WP Rocket** | Premium (~$59/año) | Cualquier hosting compartido o VPS | El más completo y fácil de configurar. Incluye caché, lazy load, optimización JS/CSS, preload. Primera opción recomendada si el cliente puede invertir. |
| **LiteSpeed Cache** | Gratuito | Hosting con servidor LiteSpeed (RunCloud, Cloudways LiteSpeed, LiteSpeed nativo) | Muy potente cuando el servidor es LiteSpeed. Gratuito. Incluye CDN propio (QUIC.cloud). Inútil en Apache/Nginx. |
| **W3 Total Cache** | Free / Premium | VPS o dedicado con acceso a configuración avanzada | Potente pero complejo. No recomendado para clientes sin soporte técnico. |
| **WP Super Cache** | Gratuito | Hosting compartido básico sin presupuesto | Opción mínima. Solo caché de página estática. Sin optimización de assets. |
| **WP Fastest Cache** | Free / Premium | Hosting compartido básico | Más simple que W3TC. Buena opción económica si WP Rocket no es viable. |

**Recomendación por defecto Hype Digital**: WP Rocket en la mayoría de casos. LiteSpeed Cache si el hosting lo soporta.

---

## 2. Optimización de imágenes

| Plugin | Licencia | Ideal para | Notas |
|---|---|---|---|
| **ShortPixel** | Free (100 img/mes) / Pay-as-you-go | Sitios con galería grande o muchos productos | Compresión lossy/lossless + WebP/AVIF. Muy buena relación calidad/peso. Compatible con WP Rocket. |
| **Imagify** | Free (25MB/mes) / Premium | Clientes ya con WP Rocket (mismo fabricante) | Integración nativa con WP Rocket. Interfaz simple. |
| **Smush** | Free / Pro | Sitios con presupuesto cero | La versión free no incluye WebP ni CDN. Pro es necesario para optimización completa. |
| **EWWW Image Optimizer** | Free / Premium | Optimización local sin API externa | Procesa las imágenes en el propio servidor. No depende de créditos ni API. Útil si el cliente tiene restricciones de privacidad de datos. |

**Recomendación por defecto**: ShortPixel (créditos de por vida, no suscripción obligatoria).

---

## 3. CDN

| Plugin / Servicio | Licencia | Ideal para | Notas |
|---|---|---|---|
| **Cloudflare** (Free) | Gratuito | Cualquier sitio como primera capa | DNS proxy + CDN básico + SSL + DDoS. Suficiente para la mayoría de clientes peruanos con tráfico local/regional. |
| **Cloudflare Pro** | ~$20/mes | Sitios con tráfico significativo o que necesitan Polish (optimización automática de imágenes) | Agrega optimización automática de imágenes y reglas de caché avanzadas. |
| **BunnyCDN** | Pago por uso (~$1/100GB) | Clientes que necesitan CDN económico con buena cobertura en Latinoamérica | Muy económico. Buena cobertura en LATAM. Integra bien con WP Rocket y LiteSpeed Cache. |
| **QUIC.cloud** | Free / Premium | Solo si el hosting es LiteSpeed | CDN propio de LiteSpeed Cache. Gratuito con límite mensual. |
| **RocketCDN** | ~$7.99/mes | Clientes ya con WP Rocket | CDN integrado con WP Rocket. Fácil de activar desde el dashboard del plugin. |

**Recomendación por defecto**: Cloudflare Free como mínimo en todo cliente. BunnyCDN como complemento si necesitan CDN dedicado para assets.

---

## 4. Optimización de base de datos

| Plugin | Licencia | Ideal para | Notas |
|---|---|---|---|
| **WP-Optimize** | Free / Premium | Limpieza periódica de base de datos | Elimina revisiones, transients, spam, tablas huérfanas. Incluye también caché (no activar si ya hay otro plugin de caché). |
| **Advanced Database Cleaner** | Free / Premium | Auditoría detallada de tablas y autoload | Mejor para diagnóstico. Permite ver qué está llenando wp_options. |
| **WP Rocket** (módulo DB) | Incluido en WP Rocket | Clientes ya con WP Rocket | Si el cliente ya tiene WP Rocket, usar su módulo de limpieza de DB. No instalar WP-Optimize adicionalmente. |

---

## 5. Diagnóstico y análisis (uso interno / no dejar en producción)

| Plugin | Licencia | Uso | Notas |
|---|---|---|---|
| **Query Monitor** | Gratuito | Identificar queries lentas, plugins que cargan scripts pesados, hooks problemáticos | Solo instalar durante la auditoría. Desactivar y eliminar en producción. |
| **Plugin Performance Profile** | Gratuito | Medir el impacto en tiempo de carga de cada plugin activo | Muy útil para justificar la desactivación de plugins ante el cliente. |
| **Health Check & Troubleshooting** | Gratuito | Detectar conflictos de plugins en modo seguro sin afectar usuarios | Permite activar modo de troubleshooting solo para el admin. |

---

## 6. Lazy load (si no está incluido en plugin de caché)

| Plugin | Licencia | Notas |
|---|---|---|
| **a3 Lazy Load** | Gratuito | Solo si el plugin de caché no incluye lazy load nativo |
| **Lazy Load by WP Rocket** | Gratuito | Versión standalone del módulo de WP Rocket. Compatible con otros plugins de caché. |

> WP Rocket, LiteSpeed Cache y Smush Pro incluyen lazy load nativo. No instalar plugin adicional si ya está cubierto.

---

## 7. Fonts y recursos externos

| Plugin | Licencia | Notas |
|---|---|---|
| **OMGF (Optimize My Google Fonts)** | Free / Pro | Self-hostea fuentes de Google Fonts automáticamente. Agrega font-display: swap. Ideal cuando el tema carga Google Fonts hardcodeado. |
| **Perfmatters** | ~$24.95/año | Deshabilitar funciones innecesarias de WordPress (emojis, embeds, REST API, Heartbeat). Complemento a WP Rocket, no reemplaza caché. |

---

## 8. Seguridad (con impacto en rendimiento — considerar)

| Plugin | Notas de rendimiento |
|---|---|
| **Wordfence** | El firewall en modo Learning puede aumentar TTFB significativamente. Configurar en modo protección estándar. El escaneo programado consumir recursos del servidor — programar en horas de bajo tráfico. |
| **iThemes Security / Solid Security** | Menos impacto en rendimiento que Wordfence en la mayoría de configuraciones. |
| **Cloudflare WAF** | Si el cliente tiene Cloudflare Pro/Business, preferir WAF en Cloudflare sobre plugin de seguridad en WordPress para no impactar TTFB. |

---

## Matriz de compatibilidad conocida

| Combinación | Estado | Nota |
|---|---|---|
| WP Rocket + Imagify | ✅ Compatible | Mismo fabricante (WP Media) |
| WP Rocket + ShortPixel | ✅ Compatible | Integración nativa para WebP |
| WP Rocket + Cloudflare | ✅ Compatible | Requiere plugin Cloudflare para limpiar caché en sincronía |
| WP Rocket + LiteSpeed Cache | ❌ Conflicto | Nunca activar ambos simultáneamente |
| WP Rocket + Elementor | ✅ Compatible | Activar opción de compatibilidad en WP Rocket |
| LiteSpeed Cache + Elementor | ✅ Compatible | |
| WP Rocket + WooCommerce | ✅ Compatible | Configurar exclusiones de caché para cart/checkout/account |
| W3 Total Cache + Elementor | ⚠️ Puede conflictuar | Verificar con cada versión |
| Wordfence + WP Rocket | ⚠️ Monitorear | Firewall de Wordfence puede interferir con caché en algunos hosting |
