# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-001-setup.md

---

# VOL-GSAP-001 â€” Setup profesional GSAP

**Skills:** `frontend-ui-motion-2026`  
**Relacionado:** `03-web-development/17-gsap-advanced-web-animation-systems.md`

## Objetivo

Configurar GSAP en React/Vite/Next de forma estable, limpia y sin fugas.

## InstalaciÃ³n mÃ­nima

```bash
npm install gsap
```

## Snippet largo â€” setup reusable en React

```tsx
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(ScrollTrigger, Flip);

type UseGsapOptions = {
  deps?: unknown[];
  reducedMotion?: boolean;
};

export function useGsapContext(
  setup: () => void,
  { deps = [], reducedMotion = false }: UseGsapOptions = {}
) {
  const scopeRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(setup, scopeRef);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return scopeRef;
}

export function HeroSetup() {
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const scopeRef = useGsapContext(
    () => {
      const tl = gsap.timeline({
        defaults: { duration: 0.45, ease: "power2.out" },
      });
      tl.from(".hero-title", { y: 24, opacity: 0 })
        .from(".hero-sub", { y: 16, opacity: 0 }, "-=0.2")
        .from(".hero-cta", { y: 10, opacity: 0 }, "-=0.15");
    },
    { deps: [], reducedMotion: prefersReduced }
  );

  return (
    <section ref={scopeRef}>
      <h1 className="hero-title">Advanced Motion</h1>
      <p className="hero-sub">Production-safe GSAP setup.</p>
      <button className="hero-cta">Start</button>
    </section>
  );
}
```

## Setup por framework

- **Vite/React:** directo, sin pasos extra.
- **Next App Router:** componentes GSAP en `"use client"`.
- **SSR:** no tocar `window` fuera de efectos cliente.

## Checklist

- [ ] Plugins registrados una vez
- [ ] Scope local con `gsap.context`
- [ ] Cleanup en unmount
- [ ] `prefers-reduced-motion` contemplado

## Anti-patrones

- Timeline global singleton mutando nodos de rutas distintas.
- Crear `ScrollTrigger` sin destruir al navegar.

