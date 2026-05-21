# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-007-ssr-hardening-next.md

---

# VOL-GSAP-007 â€” SSR hardening en Next para GSAP

**Skills:** `fullstack-next-prisma`, `frontend-ui-motion-2026`, `security-owasp-hardening`  
**Objetivo:** eliminar fallos SSR/hidrataciÃ³n y asegurar motion cliente-only en Next App Router.

## Reglas de hardening

- Componentes con GSAP siempre en `"use client"`.
- Nunca acceder `window/document` fuera de efectos cliente.
- Cargar librerÃ­as pesadas de motion bajo demanda cuando aplique.
- UI funcional aunque la animaciÃ³n no cargue.

## Snippet largo â€” patrÃ³n seguro para Next App Router

```tsx
"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const HeavyMotionPanel = dynamic(() => import("./HeavyMotionPanel"), {
  ssr: false,
  loading: () => <div className="h-40 animate-pulse rounded bg-gray-100" />,
});

export default function SafeMotionSection() {
  const scopeRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useLayoutEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.from(".safe-motion-title", { opacity: 0, y: 14, duration: 0.4 });
      gsap.from(".safe-motion-content", { opacity: 0, y: 18, duration: 0.5, delay: 0.08 });
    }, scopeRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={scopeRef} className="space-y-4">
      <h2 className="safe-motion-title text-2xl font-semibold">SSR-safe motion</h2>
      <p className="safe-motion-content text-gray-600">Animation runs client-side only.</p>
      {!reducedMotion ? <HeavyMotionPanel /> : null}
    </section>
  );
}
```

## Matriz de fallos SSR

| SÃ­ntoma | Causa raÃ­z | Fix |
|--------|------------|-----|
| `window is not defined` | acceso browser en servidor | mover a efecto cliente + `"use client"` |
| hydration mismatch | markup distinto entre SSR/cliente | mantener estructura estable pre-hidrataciÃ³n |
| animaciÃ³n no aparece en prod | trigger creado antes del layout final | usar `useLayoutEffect` + `ScrollTrigger.refresh()` |

## Checklist

- [ ] Sin APIs de browser en ejecuciÃ³n SSR.
- [ ] HidrataciÃ³n estable sin warnings.
- [ ] Fallback visual si JS/motion falla.
- [ ] `prefers-reduced-motion` respetado.

