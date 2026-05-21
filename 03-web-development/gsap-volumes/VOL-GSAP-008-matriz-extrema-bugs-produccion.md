# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-008-matriz-extrema-bugs-produccion.md

---

# VOL-GSAP-008 â€” Matriz extrema de bugs GSAP en producciÃ³n

**Skills:** `frontend-ui-motion-2026`, `errors-resilience-fullstack`, `observability-sre-production`  
**Objetivo:** diagnosticar rÃ¡pido errores reales de GSAP en producciÃ³n y aplicar fixes verificables.

## Protocolo rÃ¡pido (5 pasos)

1. Identificar scope (ruta, dispositivo, navegador).
2. Ver release/version desplegada.
3. Revisar consola + trazas Sentry/Datadog.
4. Aislar mÃ³dulo motion afectado.
5. Aplicar fix mÃ­nimo y medir regresiÃ³n.

## Matriz extrema

| SÃ­ntoma en producciÃ³n | Causa raÃ­z probable | Fix exacto | VerificaciÃ³n |
|----------------------|---------------------|------------|--------------|
| Animaciones duplicadas tras navegaciÃ³n | cleanup ausente de `ctx`/triggers | `return () => ctx.revert()` y `trigger.kill()` | navegar ida/vuelta 5 veces |
| ScrollTrigger desalineado en mobile | cambios de viewport/toolbar dinÃ¡mica | `invalidateOnRefresh: true` + `ScrollTrigger.refresh()` | rotar pantalla + scroll completo |
| FPS cae drÃ¡sticamente | animar `top/left/width` en masa | migrar a `transform/opacity` | performance panel <16ms/frame mayormente |
| Hero â€œsaltaâ€ al cargar | fuentes/medios cambian layout post init | iniciar triggers tras carga crÃ­tica + refresh | sin salto visible en cold load |
| Jank al usar smooth scroll | doble motor (Lenis + smoother) | dejar solo un motor activo | timeline estable sin drift |
| Error intermitente Safari | filtros/blur caros + layers excesivos | simplificar efectos y reducir blur | prueba en Safari real/dispositivo |
| SecciÃ³n pin bloquea UX | pin en contenedor incorrecto | ajustar `trigger/pinSpacing/end` | scroll libre y foco accesible |
| Bug solo en Next build | SSR/hidrataciÃ³n inconsistente | cliente-only + dinÃ¡mica `ssr:false` para paneles pesados | `next build` sin warnings crÃ­ticos |
| Eventos analytics saturados | tracking en `onUpdate` por frame | debounce o evento por hito de timeline | tasa de eventos normalizada |
| Memory leak tras 10 min uso | timelines huÃ©rfanos en cambios de estado | centralizar lifecycle y kill por mÃ³dulo | heap estable en pruebas largas |

## Snippet largo â€” guard de producciÃ³n para motion health

```ts
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function assertMotionHealth(context = "unknown-route") {
  const activeTriggers = ScrollTrigger.getAll().length;
  const activeTweens = gsap.globalTimeline.getChildren(true, true, false).length;

  // Umbrales orientativos; ajustar por pÃ¡gina.
  if (activeTriggers > 80 || activeTweens > 500) {
    console.warn("MOTION_HEALTH_DEGRADED", {
      context,
      activeTriggers,
      activeTweens,
      recommendation: "Revisar cleanup y cantidad de elementos animados",
    });
  }
}

export function killAllGsapForEmergency() {
  ScrollTrigger.getAll().forEach((t) => t.kill());
  gsap.globalTimeline.clear();
}
```

## Checklist de cierre de incidente

- [ ] Causa raÃ­z documentada (no solo sÃ­ntoma).
- [ ] Fix validado en entorno similar a producciÃ³n.
- [ ] MÃ©tricas post-fix comparadas.
- [ ] Entrada agregada al registro vivo de errores del repo.

