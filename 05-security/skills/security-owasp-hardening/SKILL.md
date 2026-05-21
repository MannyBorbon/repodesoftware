# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\security-owasp-hardening\SKILL.md

---

---
name: security-owasp-hardening
description: >-
  Applies application security engineering: OWASP ASVS-oriented controls, threat
  modeling lite, secure headers, cookie flags, CSRF and XSS defenses, SSRF and
  open-redirect prevention, dependency and secret scanning, SSRF-safe outbound
  fetches, file upload hardening, and logging hygiene. Use when the user mentions
  security, OWASP, hardening, pentest, headers, CSP, CSRF, XSS, SSRF, secrets,
  vulnerability, auth bypass, or compliance-minded web/API work.
---

# Seguridad y endurecimiento OWASP-oriented

## CuÃ¡ndo aplicar

Siempre que haya: auth, cookies, HTML dinÃ¡mico, uploads, redirects, `fetch` a URLs usuario, administraciÃ³n, pagos, datos personales, o exposiciÃ³n a Internet.

## Modelo de amenazas (lite, obligatorio en features sensibles)

1. **Activos**: sesiones, tokens, PII, claves API, inventario, dinero.
2. **Actores**: anÃ³nimo, usuario autenticado, admin, insider, proveedor webhook.
3. **Superficies**: rutas HTTP, server actions, webhooks, jobs, WS si existe.
4. **Controles**: validaciÃ³n, authz, rate limit, auditorÃ­a, cifrado en trÃ¡nsito, mÃ­nimo privilegio en DB.

## OWASP Top 10 (2021) â€” acciones concretas por categorÃ­a

| Riesgo | AcciÃ³n mÃ­nima en cÃ³digo |
|--------|-------------------------|
| Broken Access Control | ownership checks; deny por defecto; tests de IDOR |
| Cryptographic Failures | TLS en prod; no almacenar secretos en repo; bcrypt/argon2 para passwords si aplica |
| Injection | ORM/parametrizaciÃ³n; nunca concatenar SQL |
| Insecure Design | threat lite + estados de recurso explÃ­citos |
| Security Misconfiguration | headers, flags cookies, debug off en prod |
| Vulnerable Components | lockfile + audit CI |
| Auth Failures | rate limit login; rotaciÃ³n refresh; sesiÃ³n invalidada server-side |
| Data Integrity Failures | firmas webhook; firmas de payloads internos si cruza servicios |
| Logging Failures | no PII/secrets en logs; correlation id |
| SSRF | allowlist hosts/schemes; bloquear IPs privadas en fetch usuario |

## Headers HTTP (orientaciÃ³n)

- `Content-Security-Policy` gradual (report-only primero si el proyecto lo necesita).
- `Strict-Transport-Security` en HTTPS pÃºblico.
- `X-Content-Type-Options: nosniff` salvo razÃ³n contraria documentada.
- Cookies: `Secure`, `HttpOnly`, `SameSite` acorde al flujo (Lax tÃ­pico web).

## CSRF

- Seguir patrÃ³n del framework para sesiones cookie-based.
- No confiar en CORS como authz.

## XSS

- Escapar por framework; prohibido `dangerouslySetInnerHTML` con input usuario.
- Sanitizar HTML solo con librerÃ­a ya auditada en el proyecto si rich text es requisito.

## SSRF

- Resolver DNS y rechazar rangos privados/link-local/metadata IPs si la URL es usuario.
- Timeouts cortos en outbound.

## Secretos

- `git grep` mental antes de PR: `BEGIN`, `api_key`, `sk_live`.
- RotaciÃ³n si leak sospechoso; nunca â€œsolo borrar commitâ€ sin rotar credencial.

## DefiniciÃ³n de hecho (DoD) seguridad

- [ ] Lista de datos sensibles tocados + cÃ³mo se protegen.
- [ ] Tests de authz negativos donde hubo riesgo IDOR.
- [ ] Sin headers que revelen stack/version innecesaria.

## Referencia

Tablas CSP, checklist pentest rÃ¡pido, uploads: [reference.md](reference.md).

