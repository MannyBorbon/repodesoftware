# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-019-frontend-performance-listas-media.md

---

# VOL-019 â€” Listas, imÃ¡genes, media performance

**Skills:** `frontend-ui-motion-2026`, `marketing-websites-performance`

## Objetivo

Listas largas e imÃ¡genes sin jank ni CLS.

## Listas

- Virtualizar > ~100 filas complejas.
- Keys estables por `id`.

## ImÃ¡genes

- Dimensiones explÃ­citas; `priority` solo LCP; lazy below fold.
- Formatos modernos segÃºn pipeline.

## Video

- `poster`; no autoplay con sonido; `preload` acorde.

## Checklist

- [ ] `getBoundingClientRect` no en cada frame de scroll sin throttle.
- [ ] Evitar blur pesado en scroll mÃ³vil.

## Anti-patrones

- Renderizar miles de nodos â€œporque sÃ­â€.

## Cruce

- Vol **022** (CWV), **020** (RSC).

