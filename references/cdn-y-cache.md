# CDN y caché

## El caso hy-pedigital.com (B-31)

- Next 14 (Pages Router, páginas estáticas, `next start`) **no envía `Cache-Control` en el HTML**. El CDN de Hostinger (hCDN) responde `x-hcdn-cache-status: DYNAMIC`: cada visita va al servidor.
- Activar la caché del panel de Hostinger **no lo arregla** (probado y revertido, 2026-12-04).
- Arreglo: `headers()` en `next.config.js` para el HTML, por ejemplo `public, s-maxage=600, stale-while-revalidate=86400`, o una regla en el CDN (Cloudflare si se migra el DNS).
- Los chunks `/_next/static/*` sí llevan `public, max-age=31536000, immutable`.
- Importa más de lo que parece: si el servidor está lejos de los usuarios (por ejemplo, un servidor en Estados Unidos con visitantes en Perú), cada visita sin caché paga ese viaje.

## Comprobar

```sh
curl -sI https://ejemplo.com/ | grep -iE 'cache-control|cache-status|age'
```

Repite varias veces: la primera puede llenar la caché.

## Criterios

- HTML estático: caché corta en el CDN con `stale-while-revalidate`.
- Assets con hash: un año, `immutable`.
- Después de desplegar, purga o espera el `s-maxage`; no lo pongas tan largo que un arreglo tarde horas en verse.
