# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-020-frontend-rsc-use-client-limites.md

---

# VOL-020 â€” RSC vs `"use client"` y lÃ­mites

**Skills:** `fullstack-next-prisma`, `frontend-ui-motion-2026`

## Objetivo

Islas cliente mÃ­nimas; datos sensibles solo servidor.

## Regla prÃ¡ctica

- Datos + secretos: RSC o route handler.
- Interactividad, hooks, GSAP: cliente.

## Frontera

- No pasar objetos no serializables grandes por props sin motivo.
- Serializar DTO explÃ­cito al cliente.

## Checklist

- [ ] `window`/`document` solo en cliente.
- [ ] Suspense boundaries donde fetch paralelo.

## Anti-patrones

- Marcar toda la app `"use client"` por comodidad.

## Cruce

- Vol **003** (errors Next).

