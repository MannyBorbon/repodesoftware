# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-010-seguridad-inyeccion-sql-nosql.md

---

# VOL-010 â€” InyecciÃ³n SQL y consultas seguras

**Skills:** `security-owasp-hardening`, `database-postgresql-design-ops`, `backend-api-solid`

## Objetivo

Cero concatenaciÃ³n de input usuario en SQL.

## Prisma

- Preferir API tipada; `$queryRaw` solo con template tagged con parÃ¡metros.
- Revisar `orderBy` dinÃ¡mico: allowlist de columnas.

## ORM raw en general

- Bind parameters siempre.
- Nunca `WHERE ${userColumn} = â€¦` con nombre de columna desde cliente sin allowlist.

## NoSQL (si aplica)

- Evitar `$where: JSON.parse(userInput)` sin validaciÃ³n.

## Checklist

- [ ] grep de concatenaciÃ³n en queries del PR.
- [ ] Tests con comilla simple en campos de texto.

## Anti-patrones

- `order by ${sort}` sin allowlist.
- Loguear query completa con datos clÃ­nicos en prod.

## Cruce

- Vol **027** (Ã­ndices), **029** (Prisma).

