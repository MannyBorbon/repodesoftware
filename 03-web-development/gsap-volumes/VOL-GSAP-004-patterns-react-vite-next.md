# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-004-patterns-react-vite-next.md

---

# VOL-GSAP-004 â€” Patrones GSAP para React / Vite / Next

**Skills:** `frontend-ui-motion-2026`, `fullstack-next-prisma`

## Objetivo

Aplicar patrones robustos por framework y evitar errores tÃ­picos de integraciÃ³n.

## PatrÃ³n A â€” React + Vite (componente aislado)

```tsx
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

export function FeatureIntro() {
  const ref = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".feature-item", {
        y: 20,
        opacity: 0,
        stagger: 0.06,
        duration: 0.4,
        ease: "power2.out",
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref}>
      <div className="feature-item">A</div>
      <div className="feature-item">B</div>
      <div className="feature-item">C</div>
    </div>
  );
}
```

## PatrÃ³n B â€” Next App Router (`use client`)

```tsx
"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

export default function ClientMotionBlock() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".block", { opacity: 0, y: 12, duration: 0.35 });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef}>
      <div className="block">Client-only motion</div>
    </section>
  );
}
```

Regla Next:
- Motion siempre en cliente.
- Datos sensibles y fetch privilegiado se mantienen en servidor/RSC.

## PatrÃ³n C â€” FLIP en grid filtrable

```ts
import gsap from "gsap";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Flip);

export function animateGridFlip(container: HTMLElement, applyFilter: () => void) {
  const state = Flip.getState(container.querySelectorAll(".card"));
  applyFilter(); // muta DOM/layout
  Flip.from(state, {
    duration: 0.45,
    ease: "power2.inOut",
    absolute: true,
    stagger: 0.01,
  });
}
```

## Casos y elecciÃ³n de patrÃ³n

| Caso | PatrÃ³n recomendado |
|------|--------------------|
| Landing con hero + sections | A + ScrollTrigger |
| Dashboard con widgets dinÃ¡micos | A + C (si hay reordenamiento) |
| Next App Router con SSR | B para motion, RSC para datos |

## Checklist por implementaciÃ³n

- [ ] Scope local (no selectores globales ambiguos)
- [ ] Cleanup garantizado
- [ ] `prefers-reduced-motion` aplicado
- [ ] Sin conflictos GSAP/Framer en el mismo nodo-propiedad

## Anti-patrones

- Mezclar React state updates masivos dentro de `onUpdate` de timeline.
- Hacer dependiente la funcionalidad de negocio de la animaciÃ³n.

