# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-008-seguridad-headers-cookies-csrf.md

---

# VOL-008 â€” Headers, cookies, CSRF

**Skills:** `security-owasp-hardening`, `backend-api-solid`, `fullstack-next-prisma`

## Objetivo

Superficie web endurecida sin romper flujos legÃ­timos.

## Cookies de sesiÃ³n

- `HttpOnly`, `Secure` en prod, `SameSite=Lax` tÃ­pico web; evaluar `Strict` si no rompe flujos.
- `Path` y `Domain` explÃ­citos si hay subdominios.

## CSRF

- Framework debe validar token o double-submit segÃºn stack.
- APIs **solo JSON** con cookie de sesiÃ³n siguen siendo objetivo CSRF desde sitios maliciosos: protecciÃ³n obligatoria.

## Headers Ãºtiles

- `Strict-Transport-Security` en HTTPS pÃºblico.
- `X-Content-Type-Options: nosniff`.
- `Referrer-Policy` restrictivo segÃºn analytics.
- CSP: empezar report-only si hay inline legacy.

## Checklist

- [ ] Login/logout probados con cookies en subdominio correcto.
- [ ] No `SameSite=None` sin `Secure`.

## Anti-patrones

- JWT en `localStorage` para app web tÃ­pica sin amenaza documentada.
- Desactivar CSRF â€œporque rompe Postmanâ€ sin alternativa (token de desarrollo).

## Cruce

- Vol **009** (auth), **011** (XSS/CSP).

