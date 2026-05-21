# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\security-owasp-hardening\reference.md

---

# Seguridad â€” referencia extendida

## CSP (enfoque incremental)

1. `default-src 'self'`
2. Permitir scripts solo nonces/hashes si el proyecto puede soportarlo.
3. `frame-ancestors` para clickjacking si hay embeds.

## Rate limiting â€” endpoints prioritarios

- login, forgot-password, 2fa verify, webhook replay abuse (combinar con idempotencia).

## File upload

- Magic bytes check ademÃ¡s de extensiÃ³n; tamaÃ±o mÃ¡ximo; almacenamiento fuera de webroot ejecutable; nombres opacos.

## Dependency audit

- `npm audit` / `pnpm audit` en CI con umbral acordado; PR que sube major debe revisar changelog de seguridad.

## Logging seguro

- Enmascarar emails/telÃ©fono en logs salvo Ãºltimos dÃ­gitos si negocio lo exige.
- Nunca loguear `Authorization` header.

## Pentest mental rÃ¡pido (15 min)

- Cambiar IDs en URL de otro usuario.
- Reenviar request mutando mÃ©todo HTTP.
- Reintentar webhook con mismo body y distinta firma.
- Subir SVG con script (debe fallar o sanitizarse).

## Compliance note

No afirmar â€œGDPR compliantâ€ sin revisiÃ³n legal; decir â€œprÃ¡cticas alineadas a minimizaciÃ³n/retenciÃ³n documentadasâ€ si aplica.

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

