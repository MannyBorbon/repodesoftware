# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-012-seguridad-ssrf-open-redirect.md

---

# VOL-012 â€” SSRF y open redirect

**Skills:** `security-owasp-hardening`, `backend-api-solid`

## Objetivo

Evitar que el servidor sea proxy de ataques a red interna y evitar redirecciones a sitios maliciosos.

## SSRF â€” fetch a URL usuario

- Allowlist de esquemas (`https` only tÃ­pico).
- Resolver y bloquear IPs privadas, loopback, link-local, metadata cloud.
- Timeouts cortos; tamaÃ±o mÃ¡ximo de respuesta.

## Open redirect

- `returnUrl` solo paths relativos (`startsWith('/') && !startsWith('//')`) o allowlist de hosts.
- Nunca `redirect(req.query.next)` sin validaciÃ³n.

## Webhooks salientes vs entrantes

- Este vol es saliente **desde** tu servidor hacia URL configurada por admin: tratar como SSRF de alto riesgo.

## Checklist

- [ ] Tests con `http://169.254.169.254` y similares deben fallar.
- [ ] Redirect post-login con allowlist.

## Anti-patrones

- `new URL(userInput)` sin validaciÃ³n de host.
- Permitir `file://`.

## Cruce

- Vol **005** (fetch), **025** (auth redirects).

