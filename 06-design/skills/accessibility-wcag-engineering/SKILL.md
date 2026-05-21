# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\accessibility-wcag-engineering\SKILL.md

---

---
name: accessibility-wcag-engineering
description: >-
  Engineers WCAG 2.2-oriented accessibility: semantics, keyboard-only flows, focus
  management, ARIA only when necessary, roles and labels, live regions, forms and
  errors, color contrast, motion preferences, tables and dialogs, and screen
  reader testing guidance. Use when the user mentions a11y, WCAG, ARIA, keyboard,
  screen reader, focus trap, audit accessibilidad, or inclusive design beyond
  generic UI polish.
---

# Accesibilidad (WCAG) â€” ingenierÃ­a exhaustiva

## CuÃ¡ndo aplicar

AdemÃ¡s de `frontend-ui-motion-2026` cuando la tarea sea: auditorÃ­a a11y, componente complejo (datepicker, combobox, data grid), cumplimiento, fixes P0 legales.

## Principios WCAG (recordatorio operativo)

- **Perceptible**: alternativas textuales; contraste; no solo color.
- **Operable**: teclado; tiempo suficiente; no contenido que provoque convulsiones (flash).
- **Comprensible**: idioma; etiquetas consistentes; errores claros.
- **Robusto**: HTML vÃ¡lido razonable; roles correctos.

## Teclado â€” obligaciones

- Orden de tab lÃ³gico; sin trampas salvo modales con escape documentado.
- `focus-visible` estilos nunca eliminados sin reemplazo.
- Atajos personalizados: evitar conflicto con SO o documentar desactivaciÃ³n.

## ARIA â€” regla de oro

**No aÃ±adir ARIA si el HTML nativo basta** (`button`, `nav`, `label for`).

Cuando ARIA sea necesario:

- `aria-expanded`, `aria-controls` en acordeÃ³n/disclosure.
- `aria-live="polite"` en toasts no intrusivos; `assertive` solo para errores crÃ­ticos inmediatos.

## Formularios

- Errores: texto visible + `aria-invalid` + descripciÃ³n `aria-describedby`.
- Agrupar con `fieldset`/`legend` cuando haya secciones lÃ³gicas.

## Modales y diÃ¡logos

- Foco inicial en primer control Ãºtil o tÃ­tulo enfocable.
- Retorno de foco al cierre.
- `role="dialog"` + `aria-modal="true"` cuando patrÃ³n lo requiera.

## Tablas de datos

- `th` con `scope` o `headers`/`id` en tablas complejas.

## Motion

- Respetar `prefers-reduced-motion` para autoplay y parallax.

## Testing

- NavegaciÃ³n completa sin ratÃ³n.
- VoiceOver/NVDA smoke en flujo crÃ­tico si el usuario lo pide explÃ­citamente.

## DefiniciÃ³n de hecho (DoD) a11y

- [ ] Contraste verificado en estados hover/disabled.
- [ ] Sin pÃ©rdida de informaciÃ³n solo por color.
- [ ] Listas de errores resumidas con enlace a campo.

## Referencia

Matriz rol/elemento, patrones combobox, checklists: [reference.md](reference.md).

