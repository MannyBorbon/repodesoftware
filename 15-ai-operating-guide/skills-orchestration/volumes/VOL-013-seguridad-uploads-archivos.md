# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-013-seguridad-uploads-archivos.md

---

# VOL-013 â€” Uploads seguros

**Skills:** `security-owasp-hardening`, `backend-api-solid`

## Objetivo

Archivos como vector de malware, XSS (SVG), y exfiltraciÃ³n.

## ValidaciÃ³n

- TamaÃ±o mÃ¡ximo; MIME declarado + magic bytes; extensiÃ³n secundaria.
- Renombrar a id opaco; no servir desde mismo origin ejecutable.

## Almacenamiento

- Bucket privado + URLs firmadas o proxy por API.
- Cabeceras `Content-Disposition: attachment` si tipo riesgoso.

## Checklist

- [ ] SVG/HTML subidos no se sirven como `text/html`.
- [ ] Antivirus solo si requisito explÃ­cito del dominio.

## Anti-patrones

- Confiar en `Content-Type` del cliente solo.
- Guardar en `/public/uploads` ejecutable.

## Cruce

- Vol **011** (XSS), **005** (streams).

