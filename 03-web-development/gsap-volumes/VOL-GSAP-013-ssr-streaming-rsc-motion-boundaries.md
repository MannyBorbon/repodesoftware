# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-013-ssr-streaming-rsc-motion-boundaries.md

---

# VOL-GSAP-013 â€” SSR streaming + RSC motion boundaries

**Skills:** `fullstack-next-prisma`, `frontend-ui-motion-2026`  
**Objetivo:** definir fronteras limpias entre Server Components y motion client-side en Next App Router con streaming.

## Principios

- Datos y layout base en RSC (servidor).
- Motion avanzada en islas `"use client"`.
- No bloquear streaming por dependencias de animaciÃ³n.
- Fallback accesible y usable sin JS.

## PatrÃ³n recomendado

1. `page.tsx` (RSC): carga datos y estructura.
2. `MotionIsland.tsx` (Client): GSAP/ScrollTrigger.
3. `Suspense` para no frenar render inicial.

## Snippet largo â€” boundary SSR/RSC seguro

```tsx
// app/dashboard/page.tsx (Server Component)
import { Suspense } from "react";
import { getDashboardData } from "@/lib/data";
import MotionIsland from "./MotionIsland";

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <main>
      <section className="mx-auto max-w-6xl px-6 py-8">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-gray-600">SSR stream-first, motion opt-in</p>
      </section>

      <Suspense fallback={<div className="h-56 animate-pulse bg-gray-100" />}>
        <MotionIsland stats={data.stats} />
      </Suspense>
    </main>
  );
}
```

```tsx
// app/dashboard/MotionIsland.tsx (Client Component)
"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

type Props = { stats: Array<{ label: string; value: number }> };

export default function MotionIsland({ stats }: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.from(".stat-card", {
        y: 12,
        opacity: 0,
        duration: 0.4,
        stagger: 0.05,
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-6 md:grid-cols-3">
      {stats.map((s) => (
        <article key={s.label} className="stat-card rounded-xl border bg-white p-4 shadow-sm">
          <h2 className="text-sm text-gray-500">{s.label}</h2>
          <p className="mt-2 text-2xl font-semibold">{s.value}</p>
        </article>
      ))}
    </section>
  );
}
```

## Checklist

- [ ] Streaming SSR no bloqueado por motion.
- [ ] Sin acceso a `window/document` en RSC.
- [ ] Fallback visual presente.
- [ ] HidrataciÃ³n sin warnings.

