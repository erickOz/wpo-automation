# Checklist de Auditoría Técnica WPO — WordPress
**Hype Digital** · Documento de trabajo interno

> **Instrucción de uso**: Completar este checklist después de tener el brief del cliente.  
> Cada ítem debe tener un estado asignado y, si aplica, una nota técnica.  
> Estados: ✅ OK · ⚠️ Mejorable · ❌ Problema · — No aplica / Sin acceso

---

## Bloque A — Servidor e infraestructura

### A1. TTFB y respuesta del servidor
| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| A1.1 | TTFB < 800ms (medido con WebPageTest o PSI) | | |
| A1.2 | PHP 8.1+ activo | | |
| A1.3 | OPcache habilitado en el servidor | | |
| A1.4 | MySQL / MariaDB — versión actualizada | | |
| A1.5 | Servidor en región geográfica cercana al usuario objetivo | | |
| A1.6 | HTTP/2 o HTTP/3 habilitado | | |
| A1.7 | Compresión Gzip o Brotli activa | | |
| A1.8 | Keep-Alive habilitado | | |

### A2. Caché de servidor
| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| A2.1 | Caché de página activo (plugin o servidor) | | |
| A2.2 | Caché de objetos (Redis o Memcached) configurado | | |
| A2.3 | Caché de base de datos activo | | |
| A2.4 | Reglas de exclusión de caché correctas (cart, checkout, login, admin) | | |
| A2.5 | Headers de caché HTTP configurados correctamente (Cache-Control, Expires) | | |

### A3. CDN
| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| A3.1 | CDN activo para assets estáticos (JS, CSS, imágenes) | | |
| A3.2 | CDN configurado correctamente (zona geográfica, TTL) | | |
| A3.3 | Cloudflare — modo de caché configurado (si aplica) | | |
| A3.4 | Cloudflare — Minify activo (JS, CSS, HTML) desde dashboard | | |
| A3.5 | CDN excluye correctamente URLs dinámicas (admin, WooCommerce) | | |

---

## Bloque B — Frontend y recursos

### B1. CSS
| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| B1.1 | CSS minificado | | |
| B1.2 | No hay CSS render-blocking en el `<head>` crítico | | |
| B1.3 | CSS no utilizado (unused CSS) — porcentaje alto | | |
| B1.4 | Critical CSS inline implementado para above-the-fold | | |
| B1.5 | CSS de plugins desactivados en páginas donde no se usan | | |

### B2. JavaScript
| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| B2.1 | JS minificado | | |
| B2.2 | JS con defer o async correctamente aplicado | | |
| B2.3 | JS de plugins desactivados donde no se usan (per-page) | | |
| B2.4 | No hay scripts síncronos bloqueantes en `<head>` | | |
| B2.5 | Orden de carga de scripts optimizado | | |
| B2.6 | Bundle size de scripts third-party evaluado | | |

### B3. Fuentes
| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| B3.1 | Fuentes self-hosted (no carga desde Google Fonts CDN externo) | | |
| B3.2 | `font-display: swap` o `optional` aplicado | | |
| B3.3 | Preload de fuentes críticas implementado | | |
| B3.4 | Número de variantes/pesos de fuente minimizado | | |
| B3.5 | No hay FOUT / FOIT visible en el sitio | | |

### B4. HTML
| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| B4.1 | HTML minificado | | |
| B4.2 | Preconnect a dominios third-party críticos (Google Fonts, CDN) | | |
| B4.3 | DNS-prefetch a dominios third-party secundarios | | |
| B4.4 | No hay redirects en cadena (301 → 301 → destino) | | |

---

## Bloque C — Imágenes y media

| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| C1 | Imágenes en formato moderno (WebP o AVIF) | | |
| C2 | Lazy load activo para imágenes below-the-fold | | |
| C3 | LCP image — NO tiene lazy load (imagen principal carga inmediata) | | |
| C4 | LCP image — tiene `fetchpriority="high"` o preload en `<head>` | | |
| C5 | Imágenes con dimensiones `width` y `height` declaradas en HTML (previene CLS) | | |
| C6 | `srcset` y `sizes` configurados para imágenes responsivas | | |
| C7 | Imágenes correctamente dimensionadas (no se sirve imagen 2000px para slot de 400px) | | |
| C8 | Plugin de optimización de imágenes activo y configurado | | |
| C9 | No hay GIFs animados pesados (reemplazar con video/WebP animado) | | |
| C10 | Videos embebidos con `loading="lazy"` o fachada (facade) implementada | | |
| C11 | Thumbnails de WordPress generados en tamaños correctos | | |

---

## Bloque D — Core Web Vitals específicos

### D1. LCP (Largest Contentful Paint)
| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| D1.1 | Elemento LCP identificado (imagen hero, H1, banner) | | |
| D1.2 | Elemento LCP carga en < 2.5s | | |
| D1.3 | Si LCP es imagen — está preloadeada o con fetchpriority | | |
| D1.4 | Si LCP es imagen — formato optimizado (WebP/AVIF) | | |
| D1.5 | Si LCP es texto — fuente disponible rápido (self-hosted + swap) | | |
| D1.6 | TTFB del servidor no está bloqueando el LCP | | |

### D2. CLS (Cumulative Layout Shift)
| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| D2.1 | CLS < 0.1 | | |
| D2.2 | Imágenes tienen width/height declarados | | |
| D2.3 | Ads, embeds y iframes tienen espacio reservado | | |
| D2.4 | No hay elementos que se insertan dinámicamente sobre contenido existente | | |
| D2.5 | Fuentes web no provocan layout shift (font-display configurado) | | |
| D2.6 | Animaciones que causan layout shift identificadas y corregidas | | |

### D3. INP (Interaction to Next Paint)
| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| D3.1 | INP < 200ms (verificado en CrUX o user testing) | | |
| D3.2 | No hay long tasks bloqueando el main thread | | |
| D3.3 | Event handlers no ejecutan trabajo pesado síncronamente | | |
| D3.4 | Scripts de terceros (chat, analytics, ads) no bloquean interacciones | | |
| D3.5 | TBT (Total Blocking Time) < 200ms en Lighthouse | | |

---

## Bloque E — WordPress específico

### E1. Base de datos
| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| E1.1 | Tamaño de tabla `wp_options` revisado (autoload acumulado) | | |
| E1.2 | Revisiones de posts limitadas (10 o menos) | | |
| E1.3 | Post drafts y borradores antiguos limpiados | | |
| E1.4 | Transients caducados eliminados | | |
| E1.5 | Spam y comentarios en papelera eliminados | | |
| E1.6 | Tablas de base de datos optimizadas (no fragmentadas) | | |
| E1.7 | Queries lentas identificadas (si hay acceso a logs de servidor) | | |

### E2. Plugins
| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| E2.1 | Plugins desactivados eliminados del servidor | | |
| E2.2 | No hay plugins duplicados en funcionalidad (ej: dos plugins de caché) | | |
| E2.3 | Plugins actualizados a última versión estable | | |
| E2.4 | Plugins de seguridad no generan impacto en TTFB (WAF agresivo) | | |
| E2.5 | Número total de plugins activos revisado (>30 es señal de alerta) | | |
| E2.6 | Plugins que cargan scripts pesados identificados con Query Monitor | | |

### E3. Tema y builder
| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| E3.1 | Tema actualizado a última versión | | |
| E3.2 | No hay tema hijo innecesariamente pesado | | |
| E3.3 | Elementor — CSS global no está desactivado | | |
| E3.4 | Elementor — modo de carga de fuentes configurado (sistema o swap) | | |
| E3.5 | Elementor — Canvas o Hello Elementor como tema base (si aplica) | | |
| E3.6 | WPBakery / Divi — assets cargados solo donde se usan | | |
| E3.7 | No hay shortcodes de builders desactivados dejando markup residual | | |

### E4. WordPress core
| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| E4.1 | WordPress actualizado a última versión estable | | |
| E4.2 | `wp-cron` no ejecuta en cada request (reemplazado por cron real del servidor) | | |
| E4.3 | `DISABLE_WP_CRON` configurado en wp-config.php si aplica | | |
| E4.4 | Heartbeat API limitada o desactivada fuera del admin | | |
| E4.5 | Emojis de WordPress desactivados (carga de archivo JS adicional) | | |
| E4.6 | Embeds de oEmbed desactivados si no se usan | | |
| E4.7 | REST API restringida si no es necesaria públicamente | | |

---

## Bloque F — Scripts de terceros

| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| F1 | Google Tag Manager — carga asíncrona correcta | | |
| F2 | GTM — número de tags activos y su impacto en TBT evaluado | | |
| F3 | Meta Pixel — cargado vía GTM (no hardcoded) | | |
| F4 | Chat widgets (Tidio, Crisp, WhatsApp) — con carga retardada (delay) | | |
| F5 | Google Maps embebido — con facade (carga al click) | | |
| F6 | Videos YouTube/Vimeo — con facade implementada | | |
| F7 | Scripts de analytics cargando en paralelo, no bloqueando render | | |
| F8 | Número total de requests third-party al cargar la página | | |

---

## Bloque G — Medición y monitoreo

| # | Verificación | Estado | Nota / Valor |
|---|---|---|---|
| G1 | Google Search Console verificado y sin errores de CWV | | |
| G2 | Datos de CrUX disponibles (suficiente tráfico real) | | |
| G3 | PageSpeed Insights — datos de campo vs laboratorio comparados | | |
| G4 | Hay baseline documentado antes de implementar cambios | | |
| G5 | Plan de seguimiento post-optimización definido | | |

---

## Resumen de hallazgos

### Problemas críticos (prioridad alta — impacto directo en CWV)
1.
2.
3.

### Quick wins identificados (bajo esfuerzo, impacto inmediato)
1.
2.
3.

### Mejoras medias (requieren desarrollo o configuración)
1.
2.
3.

### Reestructuraciones necesarias (cambios de arquitectura o hosting)
1.
2.

---

## Score estimado de impacto

| Área | Estado general | Potencial de mejora |
|---|---|---|
| Servidor / hosting | | |
| Caché | | |
| Imágenes | | |
| JavaScript | | |
| CSS / Fuentes | | |
| WordPress core | | |
| Scripts third-party | | |

---

*Documento interno Hype Digital — no compartir con cliente en este formato*
