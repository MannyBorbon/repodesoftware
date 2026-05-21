# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-018-frontend-gsap-scrolltrigger-react.md

---

# VOL-018 â€” GSAP + ScrollTrigger en React

**Skills:** `frontend-ui-motion-2026`

## Objetivo

Timelines sin fugas de listeners ni ScrollTriggers huÃ©rfanos.

## gsap.context

- Envolver animaciones en `useLayoutEffect` con ref root; `return () => ctx.revert()`.

## ScrollTrigger

- `ScrollTrigger.refresh()` tras cambios de layout/import de fuentes.
- Pin: cuidado con header sticky y mÃ³vil.

## Client only

- Componente `"use client"`; no ejecutar en RSC.

## Checklist

- [ ] Cleanup en unmount.
- [ ] `matchMedia` para variantes mÃ³vil/desktop si ahorra trabajo.

## Anti-patrones

- Crear timeline en cada render sin deps correctas.
- ScrollTrigger global sin scope entre pÃ¡ginas.

## Cruce

- Vol **017**, **019**.

