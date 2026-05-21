# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-016-frontend-formularios-accesibles.md

---

# VOL-016 â€” Formularios accesibles

**Skills:** `accessibility-wcag-engineering`, `frontend-ui-motion-2026`

## Objetivo

Cumplir WCAG en flujos de entrada de datos.

## Labels

- Cada input con `<label htmlFor>` o `aria-label` justificado.
- `placeholder` no sustituye label.

## Errores

- `aria-invalid="true"` en error.
- `aria-describedby` al nodo de mensaje.
- Resumen `role="alert"` coherente con Vol **004**.

## Teclado

- Orden de tab natural; no `tabIndex` positivo para â€œarreglarâ€.

## Checklist

- [ ] Submit con Enter donde aplique.
- [ ] AgrupaciÃ³n `fieldset/legend` en secciones largas.

## Anti-patrones

- Solo color rojo sin texto.
- Icono de error sin texto accesible.

## Cruce

- Vol **004**, **011**.

