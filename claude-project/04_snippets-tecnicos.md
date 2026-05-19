# Snippets Técnicos — WPO WordPress
**Hype Digital** · Knowledge base del proyecto

> Fragmentos de código listos para usar. Siempre verificar compatibilidad con el entorno del cliente antes de aplicar. Hacer backup antes de modificar archivos de configuración del servidor.

---

## 1. `.htaccess` — Apache

### 1.1 Compresión Gzip
```apache
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/plain
  AddOutputFilterByType DEFLATE text/html
  AddOutputFilterByType DEFLATE text/xml
  AddOutputFilterByType DEFLATE text/css
  AddOutputFilterByType DEFLATE text/javascript
  AddOutputFilterByType DEFLATE application/xml
  AddOutputFilterByType DEFLATE application/xhtml+xml
  AddOutputFilterByType DEFLATE application/rss+xml
  AddOutputFilterByType DEFLATE application/javascript
  AddOutputFilterByType DEFLATE application/x-javascript
  AddOutputFilterByType DEFLATE application/json
  AddOutputFilterByType DEFLATE application/ld+json
  AddOutputFilterByType DEFLATE image/svg+xml
  AddOutputFilterByType DEFLATE font/ttf
  AddOutputFilterByType DEFLATE font/otf
  AddOutputFilterByType DEFLATE font/woff
  AddOutputFilterByType DEFLATE font/woff2
</IfModule>
```

### 1.2 Cache-Control headers (browser caching)
```apache
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/jpg "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/gif "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType image/webp "access plus 1 year"
  ExpiresByType image/avif "access plus 1 year"
  ExpiresByType image/svg+xml "access plus 1 year"
  ExpiresByType image/x-icon "access plus 1 year"
  ExpiresByType video/mp4 "access plus 1 year"
  ExpiresByType font/ttf "access plus 1 year"
  ExpiresByType font/otf "access plus 1 year"
  ExpiresByType font/woff "access plus 1 year"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType application/font-woff "access plus 1 year"
  ExpiresByType text/css "access plus 1 month"
  ExpiresByType text/javascript "access plus 1 month"
  ExpiresByType application/javascript "access plus 1 month"
  ExpiresByType text/html "access plus 0 seconds"
</IfModule>
```

### 1.3 Keep-Alive
```apache
<IfModule mod_headers.c>
  Header set Connection keep-alive
</IfModule>
```

### 1.4 Deshabilitar ETags (evitar revalidación innecesaria)
```apache
<IfModule mod_headers.c>
  Header unset ETag
</IfModule>
FileETag None
```

### 1.5 Forzar HTTPS y www (o no-www)
```apache
# Forzar HTTPS sin www
RewriteEngine On
RewriteCond %{HTTPS} off [OR]
RewriteCond %{HTTP_HOST} ^www\. [NC]
RewriteRule ^ https://dominio.com%{REQUEST_URI} [L,R=301]

# Forzar HTTPS con www
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
RewriteCond %{HTTP_HOST} !^www\. [NC]
RewriteRule ^ https://www.%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

> Elegir uno solo. No combinar ambos bloques. Ajustar `dominio.com` con la URL real del cliente.

---

## 2. `wp-config.php` — Optimizaciones WordPress

### 2.1 Limitar revisiones de posts
```php
// Máximo 5 revisiones por post (0 para desactivar)
define('WP_POST_REVISIONS', 5);
```

### 2.2 Desactivar wp-cron nativo (reemplazar con cron real del servidor)
```php
// En wp-config.php
define('DISABLE_WP_CRON', true);
```

Luego agregar en crontab del servidor:
```bash
# Cada 15 minutos
*/15 * * * * wget -q -O - https://dominio.com/wp-cron.php?doing_wp_cron >/dev/null 2>&1
# O con curl:
*/15 * * * * curl -s https://dominio.com/wp-cron.php?doing_wp_cron > /dev/null 2>&1
```

### 2.3 Aumentar memoria PHP desde wp-config
```php
define('WP_MEMORY_LIMIT', '256M');
define('WP_MAX_MEMORY_LIMIT', '512M');
```

### 2.4 Desactivar edición de archivos desde el admin
```php
define('DISALLOW_FILE_EDIT', true);
```

### 2.5 Configurar tabla de base de datos en Redis (si el hosting lo soporta)
```php
define('WP_CACHE_KEY_SALT', 'dominio_com_');
define('WP_REDIS_HOST', '127.0.0.1');
define('WP_REDIS_PORT', 6379);
```

> Requiere plugin Redis Object Cache y Redis habilitado en el servidor.

---

## 3. `functions.php` — Optimizaciones del tema

> Agregar en el `functions.php` del **tema hijo**, nunca en el tema padre.

### 3.1 Desactivar emojis de WordPress
```php
function hype_disable_emojis() {
    remove_action('wp_head', 'print_emoji_detection_script', 7);
    remove_action('admin_print_scripts', 'print_emoji_detection_script');
    remove_action('wp_print_styles', 'print_emoji_styles');
    remove_action('admin_print_styles', 'print_emoji_styles');
    remove_filter('the_content_feed', 'wp_staticize_emoji');
    remove_filter('comment_text_rss', 'wp_staticize_emoji');
    remove_filter('wp_mail', 'wp_staticize_emoji_for_email');
}
add_action('init', 'hype_disable_emojis');
```

### 3.2 Desactivar oEmbed (si no se usa)
```php
function hype_disable_oembed() {
    remove_action('wp_head', 'wp_oembed_add_discovery_links');
    remove_action('wp_head', 'wp_oembed_add_host_js');
    remove_filter('oembed_dataparse', 'wp_filter_oembed_result', 10);
}
add_action('init', 'hype_disable_oembed');
```

### 3.3 Limitar Heartbeat API (reduce carga en wp-admin y front)
```php
function hype_limit_heartbeat($settings) {
    $settings['interval'] = 60; // Cada 60 segundos en lugar de 15
    return $settings;
}
add_filter('heartbeat_settings', 'hype_limit_heartbeat');

// Desactivar Heartbeat completamente en el frontend
function hype_disable_heartbeat_frontend() {
    if (!is_admin()) {
        wp_deregister_script('heartbeat');
    }
}
add_action('init', 'hype_disable_heartbeat_frontend', 1);
```

### 3.4 Desactivar REST API para usuarios no autenticados
```php
function hype_restrict_rest_api($result) {
    if (!empty($result)) {
        return $result;
    }
    if (!is_user_logged_in()) {
        return new WP_Error(
            'rest_not_logged_in',
            __('Solo usuarios autenticados pueden acceder a la API REST.'),
            array('status' => 401)
        );
    }
    return $result;
}
add_filter('rest_authentication_errors', 'hype_restrict_rest_api');
```

> Cuidado: algunos plugins y themes dependen del REST API público. Verificar antes de aplicar.

### 3.5 Preload de fuentes críticas en el `<head>`
```php
function hype_preload_fonts() {
    ?>
    <link rel="preload" href="<?php echo get_template_directory_uri(); ?>/fonts/nombre-fuente.woff2" as="font" type="font/woff2" crossorigin>
    <?php
}
add_action('wp_head', 'hype_preload_fonts', 1);
```

### 3.6 Agregar `fetchpriority="high"` a la imagen LCP (hero)
```php
// Para imágenes gestionadas por WordPress (wp_get_attachment_image)
function hype_add_fetchpriority_to_lcp($attr, $attachment, $size) {
    // Cambiar el ID del attachment por el de la imagen hero real
    if ($attachment->ID === TU_ID_DE_IMAGEN_HERO) {
        $attr['fetchpriority'] = 'high';
        $attr['loading'] = 'eager';
    }
    return $attr;
}
add_filter('wp_get_attachment_image_attributes', 'hype_add_fetchpriority_to_lcp', 10, 3);
```

---

## 4. Nginx — Configuración de servidor

> Solo aplicable si el cliente tiene acceso a la configuración del servidor Nginx. En hosting compartido esto no es posible.

### 4.1 Compresión Gzip en Nginx
```nginx
gzip on;
gzip_vary on;
gzip_proxied any;
gzip_comp_level 6;
gzip_min_length 256;
gzip_types
    text/plain
    text/css
    text/xml
    text/javascript
    application/javascript
    application/json
    application/xml
    application/rss+xml
    image/svg+xml
    font/ttf
    font/otf
    font/woff
    font/woff2;
```

### 4.2 Cache-Control headers en Nginx
```nginx
location ~* \.(jpg|jpeg|png|gif|webp|avif|ico|svg|mp4|woff|woff2|ttf|otf)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
    access_log off;
}

location ~* \.(css|js)$ {
    expires 1M;
    add_header Cache-Control "public";
    access_log off;
}
```

### 4.3 Fastcgi cache (PHP-FPM) — caché a nivel de servidor
```nginx
fastcgi_cache_path /tmp/nginx_cache levels=1:2 keys_zone=WORDPRESS:100m inactive=60m;
fastcgi_cache_key "$scheme$request_method$host$request_uri";
fastcgi_cache_use_stale error timeout invalid_header http_500;
fastcgi_ignore_headers Cache-Control Expires Set-Cookie;
```

---

## 5. HTML — Optimizaciones en `<head>`

### 5.1 Preconnect a dominios críticos
```html
<!-- Google Fonts -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

<!-- Google Tag Manager -->
<link rel="preconnect" href="https://www.googletagmanager.com">

<!-- Meta / Facebook -->
<link rel="preconnect" href="https://connect.facebook.net">

<!-- CDN propio si aplica -->
<link rel="preconnect" href="https://cdn.dominio.com">
```

### 5.2 Preload de imagen LCP
```html
<!-- Imagen fija conocida -->
<link rel="preload" as="image" href="/wp-content/uploads/hero-image.webp" fetchpriority="high">

<!-- Imagen responsiva con srcset -->
<link rel="preload" as="image"
  imagesrcset="/wp-content/uploads/hero-400.webp 400w,
               /wp-content/uploads/hero-800.webp 800w,
               /wp-content/uploads/hero-1200.webp 1200w"
  imagesizes="100vw"
  fetchpriority="high">
```

### 5.3 Facade para YouTube (lazy load de iframe)
```html
<!-- Reemplaza el iframe de YouTube por una miniatura clicable -->
<div class="youtube-facade" data-video-id="VIDEO_ID_AQUI"
     style="background-image: url('https://i.ytimg.com/vi/VIDEO_ID_AQUI/hqdefault.jpg'); 
            cursor:pointer; width:100%; aspect-ratio:16/9; background-size:cover;">
  <button aria-label="Reproducir video" style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%);">▶</button>
</div>
<script>
document.querySelectorAll('.youtube-facade').forEach(el => {
  el.addEventListener('click', function() {
    const id = this.dataset.videoId;
    this.innerHTML = `<iframe width="100%" height="100%" 
      src="https://www.youtube.com/embed/${id}?autoplay=1" 
      frameborder="0" allowfullscreen allow="autoplay"></iframe>`;
  });
});
</script>
```

---

## 6. SQL — Limpieza de base de datos WordPress

> Ejecutar en phpMyAdmin o desde la terminal con acceso a MySQL. Hacer backup antes.

### 6.1 Ver qué está llenando wp_options (autoload)
```sql
SELECT option_name, LENGTH(option_value) AS size
FROM wp_options
WHERE autoload = 'yes'
ORDER BY size DESC
LIMIT 30;
```

### 6.2 Eliminar transients caducados
```sql
DELETE FROM wp_options
WHERE option_name LIKE '%_transient_%'
AND option_name NOT LIKE '%_site_transient_%';
```

### 6.3 Eliminar revisiones de posts
```sql
DELETE FROM wp_posts WHERE post_type = 'revision';
DELETE FROM wp_postmeta WHERE post_id NOT IN (SELECT id FROM wp_posts);
```

### 6.4 Ver plugins que dejan datos huérfanos en wp_options
```sql
SELECT SUBSTRING_INDEX(option_name, '_', 2) AS prefix, COUNT(*) AS total
FROM wp_options
WHERE autoload = 'yes'
GROUP BY prefix
ORDER BY total DESC
LIMIT 20;
```

---

## 7. Checklist de verificación post-implementación

Después de aplicar cualquier cambio de optimización, verificar:

- [ ] Sitio carga correctamente en desktop y mobile
- [ ] No hay pantalla en blanco o error 500
- [ ] Cart y checkout de WooCommerce funcionan (si aplica)
- [ ] Formularios envían correctamente
- [ ] Área de administración de WordPress accesible
- [ ] Caché limpiada después de los cambios
- [ ] Nueva medición en PageSpeed Insights comparada con baseline
- [ ] Core Web Vitals en Search Console no muestra nuevos errores (esperar 24-48h)
