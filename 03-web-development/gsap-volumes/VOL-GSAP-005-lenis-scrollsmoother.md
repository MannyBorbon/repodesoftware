# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-005-lenis-scrollsmoother.md

---

# VOL-GSAP-005 â€” Lenis + ScrollSmoother (integraciÃ³n avanzada)

**Skills:** `frontend-ui-motion-2026`, `marketing-websites-performance`  
**Objetivo:** integrar smooth scrolling sin romper `ScrollTrigger`, accesibilidad ni rendimiento.

## CuÃ¡ndo usar cada uno

- **Lenis:** control fino de smooth scroll con loop RAF propio.
- **ScrollSmoother (GSAP):** integraciÃ³n nativa con ecosistema GSAP.
- **Regla:** usar **uno** como motor principal de scroll. No mezclar ambos en la misma pÃ¡gina salvo laboratorio controlado.

## Snippet largo â€” Lenis + ScrollTrigger en React

```tsx
import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";

gsap.registerPlugin(ScrollTrigger);

export function LenisStoryPage() {
  const scopeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    lenis.on("scroll", ScrollTrigger.update);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero-copy", {
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: "power2.out",
      });

      gsap.to(".panel-a", {
        yPercent: -15,
        scrollTrigger: {
          trigger: ".panel-a",
          start: "top 80%",
          end: "bottom 20%",
          scrub: true,
        },
      });
    }, scopeRef);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={scopeRef}>
      <section className="hero-copy">Smooth storytelling</section>
      <section className="panel-a h-[120vh]" />
    </main>
  );
}
```

## Snippet corto â€” ScrollSmoother base

```ts
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
ScrollSmoother.create({ wrapper: "#smooth-wrapper", content: "#smooth-content", smooth: 1.1 });
```

## Riesgos y mitigaciÃ³n

- **Jank por doble loop de scroll:** un solo motor de scroll.
- **Desfase en triggers:** `ScrollTrigger.refresh()` tras cambios de layout.
- **A11y motion:** desactivar smooth complejo con `prefers-reduced-motion`.

## Checklist

- [ ] Motor de scroll Ãºnico confirmado.
- [ ] `ScrollTrigger.update` sincronizado.
- [ ] Cleanup de RAF y listeners en unmount.
- [ ] Comportamiento aceptable en mobile low-end.

