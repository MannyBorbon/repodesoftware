# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-017-frontend-motion-css-transiciones.md

---

# VOL-017 â€” Motion con CSS y Tailwind

**Skills:** `frontend-ui-motion-2026`

## Objetivo

Animaciones baratas en GPU: `transform` y `opacity`.

## CuÃ¡ndo CSS

- Hover/focus < 200ms.
- Micro-interacciones de botÃ³n.

## Tailwind

- `transition-*`, `duration-*`, `ease-*` coherentes con design tokens.

## prefers-reduced-motion

- `@media (prefers-reduced-motion: reduce)` reduce duraciÃ³n o desactiva autoplay.

## Checklist

- [ ] No animar `width/height` en listas largas.
- [ ] CLS: no mover layout por animaciÃ³n de padding masivo.

## Anti-patrones

- `transition: all` en contenedores pesados.

## Cruce

- Vol **018** (GSAP), **019** (performance).

