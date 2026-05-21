# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-003-perf-debugging.md

---

# VOL-GSAP-003 â€” Performance y debugging GSAP

**Skills:** `frontend-ui-motion-2026`, `observability-sre-production`

## Objetivo

Detectar y corregir jank, fugas y degradaciÃ³n de UX por animaciones pesadas.

## Protocolo de diagnostico (orden)

1. Reproducir en hardware modesto / throttling.
2. Perf panel: frames drop + main thread.
3. Verificar `layout thrash` (lectura/escritura de layout por frame).
4. Confirmar cleanup de triggers al cambiar ruta.

## Snippet largo â€” helper de observabilidad ligera de motion

```ts
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type MotionHealth = {
  activeTriggers: number;
  activeTweens: number;
};

export function getMotionHealth(): MotionHealth {
  return {
    activeTriggers: ScrollTrigger.getAll().length,
    activeTweens: gsap.globalTimeline.getChildren(true, true, false).length,
  };
}

export function logMotionHealth(label = "motion-health") {
  const h = getMotionHealth();
  // Reemplazar por logger estructurado si el proyecto ya lo tiene
  console.info(label, h);
}

export function killAllMotionForRouteChange() {
  ScrollTrigger.getAll().forEach((t) => t.kill());
  gsap.killTweensOf("*");
}
```

## Matriz sÃ­ntoma -> causa raÃ­z -> fix exacto

| SÃ­ntoma | Causa raÃ­z | Fix exacto |
|--------|------------|------------|
| Scroll lag al entrar a secciÃ³n | blur/shadow costosos + pin grande | reemplazar blur por overlay plano + reducir elementos animados |
| AnimaciÃ³n duplicada al volver a ruta | cleanup ausente | `ctx.revert()` en unmount + kill triggers locales |
| Marcadores desalineados | refresh faltante tras media load | `ScrollTrigger.refresh()` on image/font load |
| Memoria crece tras navegaciÃ³n | timelines huÃ©rfanos | unificar hook de setup/cleanup por ruta |

## Checklist de performance

- [ ] Solo `transform/opacity` en animaciones crÃ­ticas
- [ ] Sin animaciÃ³n de `width/height` en listas largas
- [ ] Overscan razonable en listas virtualizadas
- [ ] Fallback simplificado en mobile

## Anti-patrones

- Activar `will-change` global permanente en muchos nodos.
- Ignorar `prefers-reduced-motion` por â€œbrandingâ€.

