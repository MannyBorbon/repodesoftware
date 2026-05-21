# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-002-scroll-storytelling.md

---

# VOL-GSAP-002 â€” Scroll storytelling avanzado

**Skills:** `frontend-ui-motion-2026`, `marketing-websites-performance`

## Objetivo

Crear narrativa por scroll (pin + scrub + escenas) sin romper UX ni performance.

## Snippet largo â€” timeline por escenas con pin/scrub

```tsx
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function StorySection() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".story-wrap",
          start: "top top",
          end: "+=2500",
          scrub: true,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.from(".scene-1", { opacity: 0, y: 40, duration: 0.8 })
        .to(".scene-1", { opacity: 0, y: -20, duration: 0.6 })
        .from(".scene-2", { opacity: 0, x: 80, duration: 0.8 })
        .to(".scene-2", { opacity: 0, x: -40, duration: 0.6 })
        .from(".scene-3", { opacity: 0, scale: 0.9, duration: 0.8 });
    }, rootRef);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
  }, []);

  return (
    <section ref={rootRef} className="story-wrap relative h-[100vh] overflow-hidden">
      <article className="scene-1 absolute inset-0 grid place-items-center">Scene 1</article>
      <article className="scene-2 absolute inset-0 grid place-items-center">Scene 2</article>
      <article className="scene-3 absolute inset-0 grid place-items-center">Scene 3</article>
    </section>
  );
}
```

## Casos reales y decisiÃ³n

| Caso | TÃ©cnica |
|------|---------|
| Landing narrativa 3â€“5 bloques | `pin + scrub` en una secciÃ³n principal |
| PÃ¡gina larga con cards | `ScrollTrigger.batch` por grupos |
| Mobile low-end | desactivar pin complejo, usar reveal simple |

## Checklist

- [ ] Historia entendible sin animaciÃ³n
- [ ] No bloquear scroll por errores de pin
- [ ] `ScrollTrigger.refresh()` tras cambios de layout

## Anti-patrones

- Pin anidado en contenedores con `overflow: auto` sin pruebas.
- Usar 10+ secciones pin en una sola pÃ¡gina mÃ³vil.

