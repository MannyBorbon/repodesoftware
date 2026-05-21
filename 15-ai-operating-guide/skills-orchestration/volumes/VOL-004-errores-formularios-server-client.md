# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-004-errores-formularios-server-client.md

---

# VOL-004 â€” Formularios: errores servidor y cliente

**Skills:** `errors-resilience-fullstack`, `frontend-ui-motion-2026`, `accessibility-wcag-engineering`

## Objetivo

Errores de campo **visibles**, **accesibles** y **recuperables** sin perder datos del usuario.

## Server Action â†’ cliente

- Retornar `{ fieldErrors: Record<string,string[]>, formErrors?: string[] }` o esquema del proyecto.
- No depender solo de toast para errores de campo.

## Cliente (React)

- Tras error: mantener valores controlados; limpiar solo campos sensibles si polÃ­tica lo exige.
- `aria-invalid` + `aria-describedby` apuntando al mensaje de error.

## Resumen arriba del form

- Lista de errores con anchor a primer campo (`#email`).
- `role="alert"` en resumen si aparece tras submit.

## Doble submit

- Deshabilitar submit mientras `pending`; re-habilitar en error.

## Checklist

- [ ] Primer error enfocable al enviar (focus management).
- [ ] Errores de servidor mapeados a nombres de campo correctos (`issues` Zod â†’ keys).

## Anti-patrones

- `alert()` nativo en producciÃ³n.
- Borrar todo el formulario en cualquier 500.

## Cruce

- Vol **016** (a11y formularios), **003** (Next).

