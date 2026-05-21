# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-011-seguridad-xss-dom-csp.md

---

# VOL-011 â€” XSS, DOM, CSP

**Skills:** `security-owasp-hardening`, `frontend-ui-motion-2026`

## Objetivo

Evitar ejecuciÃ³n de scripts de origen no confiable en el HTML de la app.

## React / JSX

- Por defecto escapado; prohibido `dangerouslySetInnerHTML` con contenido usuario sin sanitizar con librerÃ­a auditada del proyecto.

## URLs en `href`/`src`

- Validar `javascript:` y data URLs peligrosos si el href viene de datos externos.

## CSP

- `script-src` con nonces en app moderna.
- `object-src 'none'` tÃ­pico.
- Report-uri / report-to para iterar.

## Markdown / rich text

- Sanitizar allowlist de tags; no iframe arbitrario.

## Checklist

- [ ] BÃºsqueda de `dangerouslySetInnerHTML` en PR.
- [ ] CSP no rompe scripts inline necesarios (nonce aplicado).

## Anti-patrones

- `eval()` de datos usuario.
- `innerHTML += userComment`.

## Cruce

- Vol **008** (headers), **016** (forms).

