# CDN y caché

## Pauta de campo C8 · HTML de Next sin `Cache-Control` en hCDN

- **Sugerencia:** en sitios Next servidos por el CDN de Hostinger (hCDN), revisar si el HTML trae `Cache-Control`. Si no, hCDN responde `DYNAMIC` y cada visita va al servidor; conviene fijarlo con `headers()` en `next.config.js` o con una regla en el CDN. La caché del panel de Hostinger no lo resolvió.
- **Origen:** hy-pedigital.com, 2026-12-04 (B-31): `x-hcdn-cache-status: DYNAMIC`; la caché del panel se probó y se revirtió.
- **Puede no aplicar:** páginas con contenido por usuario o muy cambiante, que no deben cachearse en el CDN, u otros hostings o CDN que cachean el HTML con su propia regla.
- Aprobada como pauta por el propietario, 2026-12-06.

## El caso hy-pedigital.com (B-31), en detalle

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
