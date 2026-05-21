# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\accessibility-wcag-engineering\reference.md

---

# A11y â€” referencia extendida

## Mapa rÃ¡pido: patrÃ³n â†’ elemento

| PatrÃ³n | Preferencia |
|--------|-------------|
| BotÃ³n | `<button type="button">` |
| Enlace navegaciÃ³n | `<a href>` |
| Toggle | `button` + `aria-pressed` o checkbox nativo |
| Solo icono | `aria-label` en control |

## Combobox (resumen)

- Lista con `role="listbox"` y opciones `role="option"` solo si no usas `<select>` nativo.
- Preferir librerÃ­a ya auditada (Radix, Headless UI) antes de custom completo.

## Landmarks duplicados

- Un solo `main`; `nav` mÃºltiple con `aria-label` distinto.

## Contraste estados

- Verificar `:disabled` y `placeholder` (placeholders no sustituyen labels).

## Anti-patrones

- `role="button"` en `div` sin key handlers completos.
- `tabindex` positivo para â€œarreglarâ€ orden (arreglar DOM en su lugar).

## Checklist axe-like (manual)

- [ ] ImÃ¡genes informativas con `alt` descriptivo
- [ ] Controles personalizados con nombre accesible
- [ ] TÃ­tulos de pÃ¡gina Ãºnicos por ruta

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

