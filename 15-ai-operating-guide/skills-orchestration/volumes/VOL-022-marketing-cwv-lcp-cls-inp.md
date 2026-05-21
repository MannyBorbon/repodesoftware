# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-022-marketing-cwv-lcp-cls-inp.md

---

# VOL-022 â€” Core Web Vitals

**Skills:** `marketing-websites-performance`, `frontend-ui-motion-2026`

## LCP

- Hero image optimizada, `fetchpriority`, no lazy en LCP.
- Evitar bloqueo por JS innecesario encima del fold.

## CLS

- Reservar espacio imÃ¡genes/embeds; fonts con mÃ©tricas o swap controlado.

## INP

- Partir JS; evitar handlers > 50ms en main thread en interacciones crÃ­ticas.

## Checklist

- [ ] Medir en throttling 4G en Lighthouse si el usuario lo pide.
- [ ] Registrar regresiÃ³n en PR si hay presupuesto CWV.

## Anti-patrones

- Carrusel autoplay que empuja LCP.

## Cruce

- Vol **019**, **021**.

