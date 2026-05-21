# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-006-timelines-modulares-enterprise.md

---

# VOL-GSAP-006 â€” Timelines modulares para secciones enterprise

**Skills:** `frontend-ui-motion-2026`, `software-architecture-rigor`  
**Objetivo:** escalar animaciones por mÃ³dulos sin acoplar lÃ³gica de negocio al motion.

## Arquitectura recomendada

1. Cada secciÃ³n define `createSectionTimeline(scope)`.
2. Un orquestador central decide orden y activaciÃ³n.
3. Cada mÃ³dulo expone `mount()` y `destroy()`.

## Contrato de mÃ³dulo motion

```ts
type MotionModule = {
  key: string;
  mount: (scope: HTMLElement) => void;
  destroy: () => void;
};
```

## Snippet largo â€” factory + orquestador

```ts
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function createHeroTimeline(scope: HTMLElement) {
  return gsap.timeline({ defaults: { ease: "power2.out", duration: 0.45 } })
    .from(scope.querySelectorAll(".hero-kicker, .hero-title"), { y: 24, opacity: 0, stagger: 0.08 })
    .from(scope.querySelectorAll(".hero-cta"), { y: 10, opacity: 0 }, "-=0.2");
}

export function createStatsTimeline(scope: HTMLElement) {
  return gsap.timeline({
    scrollTrigger: {
      trigger: scope,
      start: "top 75%",
      end: "bottom 35%",
      scrub: true,
    },
  }).from(scope.querySelectorAll(".stat-card"), {
    y: 18,
    opacity: 0,
    stagger: 0.06,
  });
}

export function mountEnterpriseMotion(root: HTMLElement) {
  const timelines: gsap.core.Timeline[] = [];

  const hero = root.querySelector<HTMLElement>("[data-motion='hero']");
  const stats = root.querySelector<HTMLElement>("[data-motion='stats']");

  if (hero) timelines.push(createHeroTimeline(hero));
  if (stats) timelines.push(createStatsTimeline(stats));

  return () => {
    timelines.forEach((tl) => tl.kill());
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  };
}
```

## Reglas enterprise

- Un mÃ³dulo = una responsabilidad visual.
- No disparar analytics dentro de `onUpdate` por frame.
- No mutar estado React crÃ­tico desde callbacks de alta frecuencia.

## Checklist

- [ ] MÃ³dulos desacoplados por secciÃ³n.
- [ ] `kill()` garantizado por mÃ³dulo.
- [ ] Orquestador central probado en navegaciÃ³n entre rutas.
- [ ] Sin dependencia circular entre mÃ³dulos motion.

