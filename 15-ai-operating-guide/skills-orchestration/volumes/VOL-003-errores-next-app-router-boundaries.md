# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-003-errores-next-app-router-boundaries.md

---

# VOL-003 â€” Next.js App Router: errores, boundaries, not-found

**Skills:** `errors-resilience-fullstack`, `fullstack-next-prisma`

## Objetivo

Distinguir **recurso ausente** vs **fallo inesperado** y no filtrar stack en UI.

## `notFound()` vs `error.tsx`

| Caso | Mecanismo |
|------|-----------|
| ID vÃ¡lido pero sin filas | `notFound()` â†’ `not-found.tsx` |
| ExcepciÃ³n en fetch/render | `error.tsx` del segmento |
| Layout raÃ­z catastrÃ³fico | `global-error.tsx` |

## Server Components

- No dejar `throw` de errores de Prisma sin envolver en error de negocio mapeado.
- Para errores esperados de negocio, preferir **retorno** `{ ok: false, error }` si el patrÃ³n del repo lo usa.

## Server Actions

- Si throw: asegurar que el **mensaje** no sea detalle de DB.
- Si Result: mismo JSON que `route.ts` para compartir parser cliente.

## `error.tsx` UX

- BotÃ³n â€œReintentarâ€ (`reset`).
- Enlace a inicio o soporte.
- Opcional: mostrar `requestId` si existe.

## Checklist

- [ ] Cada ruta dinÃ¡mica tiene `not-found` o manejo explÃ­cito.
- [ ] `error.tsx` no importa cÃ³digo enorme que falle en cascada.

## Anti-patrones

- `error.tsx` que solo hace `console.error` sin UI.
- Usar `notFound()` para â€œno autorizadoâ€ (confunde auditorÃ­a).

## Cruce

- Vol **001**, **004** (formularios).

