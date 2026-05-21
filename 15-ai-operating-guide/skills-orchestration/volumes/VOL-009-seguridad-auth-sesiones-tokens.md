# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-009-seguridad-auth-sesiones-tokens.md

---

# VOL-009 â€” AutenticaciÃ³n: sesiones, JWT, refresh

**Skills:** `security-owasp-hardening`, `backend-api-solid`, `fullstack-next-prisma`

## Objetivo

Sesiones seguras y rotaciÃ³n sin bucles de refresh.

## SesiÃ³n server-side

- Invalidar en servidor al logout; no confiar solo en borrar cookie cliente.
- Fijar duraciÃ³n y rotaciÃ³n de sesiÃ³n segÃºn riesgo.

## JWT (si aplica)

- Access corto; refresh con rotaciÃ³n y detecciÃ³n de reuse.
- Algoritmo explÃ­cito; claves por kid si rotaciÃ³n.

## Rate limit

- Login, forgot password, verify 2FA: lÃ­mites estrictos + backoff.

## Checklist

- [ ] Cambio de contraseÃ±a invalida sesiones previas si polÃ­tica lo pide.
- [ ] No enumeraciÃ³n de usuarios en forgot-password (mismo mensaje genÃ©rico).

## Anti-patrones

- `password` en query string.
- Loguear contraseÃ±a en error de validaciÃ³n.

## Cruce

- Vol **025** (authz), **008** (cookies).

