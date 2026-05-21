# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\frontend-ui-motion-2026\reference.md

---

# Frontend / motion â€” referencia

## GSAP `context` (patrÃ³n recomendado)

```tsx
useLayoutEffect(() => {
  const ctx = gsap.context(() => {
    gsap.from(".hero-line", { y: 24, opacity: 0, stagger: 0.08, duration: 0.5, ease: "power2.out" });
  }, rootRef);
  return () => ctx.revert();
}, []);
```

## ScrollTrigger

- Registrar plugin una vez (mÃ³dulo cliente).
- Evitar `pin` en contenedores con `overflow: auto` anidado sin probar; suele causar saltos.
- Tras cambios de DOM que alteren altura: `ScrollTrigger.refresh()`.

## Framer Motion cuÃ¡ndo preferir

- Variantes declarativas `initial/animate/exit` en listas con `AnimatePresence`.
- Gestos drag con restricciones y spring suave.

## Anti-patrones motion

- Timelines globales sin scope entre vistas SPA.
- `useEffect` sin deps correctas recreando timeline en cada render.
- Listener de scroll sin passive cuando no hace falta bloquear (evaluar).

## Recursos de diseÃ±o en repo

`D:/repo de software/06-design/ux-ui/` y `03-web-development/` para alinearse a patrones ya documentados.

## Lista de verificaciÃ³n WCAG orientada a implementaciÃ³n

- Contraste: texto sobre gradientes o imÃ¡genes â€” aÃ±adir overlay o sombra de texto si hace falta.
- Focus visible: nunca `outline-none` sin sustituto de foco claro.
- `prefers-reduced-motion`: desactivar autoplay de carruseles o sustituir por controles manuales.

## Framer Motion â€” presencia en listas

```tsx
<AnimatePresence mode="popLayout">
  {items.map((item) => (
    <motion.li key={item.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
  ))}
</AnimatePresence>
```

`key` estable por `id`, no por Ã­ndice.

## GSAP ScrollTrigger â€” pin con header fijo

Medir altura del header sticky antes de `pin` o usar `pinSpacing` y refrescar en resize; probar en mÃ³vil.

## Rendimiento listas largas

- Virtualizar si > ~100 Ã­tems DOM visibles con comportamiento complejo.
- Evitar medir `getBoundingClientRect` en cada frame de scroll sin throttle/RAF.

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

