# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-010-data-viz-motion.md

---

# VOL-GSAP-010 â€” Motion para data-viz (charts y dashboards)

**Skills:** `frontend-ui-motion-2026`, `product-ux-design-critique`, `observability-sre-production`  
**Objetivo:** animar visualizaciones de datos sin distorsionar lectura ni confianza.

## Principios de motion en data-viz

- AnimaciÃ³n comunica cambio, no decora.
- No ocultar valores reales durante transiciÃ³n.
- Duraciones cortas y consistentes (250â€“500ms).
- Evitar easing exagerado en datos financieros/crÃ­ticos.

## PatrÃ³n recomendado

1. Render estÃ¡tico inicial legible.
2. TransiciÃ³n por entrada/salida de series.
3. Tooltip/hover sin layout thrash.

## Snippet largo â€” barras animadas con GSAP y actualizaciÃ³n

```tsx
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

type BarDatum = { label: string; value: number };

export function RevenueBars({ data }: { data: BarDatum[] }) {
  const scopeRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".rev-bar-fill",
        { scaleY: 0, transformOrigin: "bottom center" },
        {
          scaleY: 1,
          duration: 0.45,
          ease: "power2.out",
          stagger: 0.05,
        }
      );
      gsap.from(".rev-bar-label", {
        opacity: 0,
        y: 8,
        duration: 0.25,
        stagger: 0.03,
      });
    }, scopeRef);
    return () => ctx.revert();
  }, [data]);

  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div ref={scopeRef} className="grid grid-cols-6 gap-3">
      {data.map((d) => {
        const pct = (d.value / max) * 100;
        return (
          <div key={d.label} className="flex flex-col items-center">
            <div className="relative h-44 w-8 rounded bg-gray-100">
              <div className="rev-bar-fill absolute bottom-0 w-full rounded bg-blue-600" style={{ height: `${pct}%` }} />
            </div>
            <span className="rev-bar-label mt-2 text-xs text-gray-600">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}
```

## Anti-patrones

- Animar ejes y escala simultÃ¡neamente sin referencia.
- Reordenar barras en cada refresh automÃ¡tico.
- Efectos de rebote en KPIs de riesgo.

## Checklist

- [ ] Valores visibles durante/tras animaciÃ³n.
- [ ] Tooltip y focus keyboard funcionando.
- [ ] `prefers-reduced-motion` contempla transiciÃ³n mÃ­nima.

