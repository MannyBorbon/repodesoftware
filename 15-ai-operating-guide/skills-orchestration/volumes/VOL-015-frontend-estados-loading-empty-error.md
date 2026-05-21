# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-015-frontend-estados-loading-empty-error.md

---

# VOL-015 â€” UI: loading, empty, error, success

**Skills:** `frontend-ui-motion-2026`, `errors-resilience-fullstack`

## Objetivo

Nunca pantalla en blanco; estados diseÃ±ados, no improvisados.

## Loading

- Skeleton con layout similar al contenido final (reduce CLS).
- Spinner solo si no hay estructura previa.

## Empty

- Explicar valor + CTA primaria + ayuda secundaria.

## Error

- Mensaje + acciÃ³n (reintentar, volver, soporte).
- Distinguir error de red vs error de negocio si el stack lo permite.

## Success

- ConfirmaciÃ³n breve; no bloquear siguiente tarea sin razÃ³n.

## Checklist

- [ ] Cada vista con datos async tiene los 4 estados pensados.
- [ ] No usar `null` como Ãºnico render intermedio.

## Anti-patrones

- `catch { return null }` sin UI de error.

## Cruce

- Vol **004** (forms), **003** (Next error).

