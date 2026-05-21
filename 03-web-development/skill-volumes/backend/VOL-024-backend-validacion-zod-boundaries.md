# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-024-backend-validacion-zod-boundaries.md

---

# VOL-024 â€” ValidaciÃ³n Zod en boundaries

**Skills:** `backend-api-solid`, `fullstack-next-prisma`

## Objetivo

Misma verdad de validaciÃ³n en action, route, y tests.

## PatrÃ³n

- `schemas/foo.ts` exporta `FooBody`, `FooQuery`.
- `safeParse` â†’ 400 con `details` mapeados.

## CoerciÃ³n

- `z.coerce.number()` con cuidado en query strings.
- `trim()` en strings de usuario.

## Checklist

- [ ] `strict()` o `strip()` segÃºn polÃ­tica de campos desconocidos.
- [ ] LÃ­mites mÃ¡ximos de string/array.

## Anti-patrones

- Validar solo en cliente.
- `any` en resultado parseado.

## Cruce

- Vol **001** (400), **030** (tests).

