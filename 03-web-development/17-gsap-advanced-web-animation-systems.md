# GSAP Advanced Web Animation Systems

> Guia integral para construir websites con animaciones avanzadas en produccion.
> Pensada para trabajar con React/Vite/Next y ejecutarse correctamente incluso en dispositivos modestos.

---

## 1) Objetivo y alcance

Esta guia cubre:
- GSAP base (timeline, tweens, easing, staggers)
- ScrollTrigger avanzado (pin, scrub, batch, matchMedia, refresh)
- Integracion con React, Vite y Next.js
- Accesibilidad y `prefers-reduced-motion`
- Performance (GPU, layout thrash, memoria, battery impact)
- Arquitectura de animaciones escalable
- Manejo de errores y degradacion elegante
- Debugging sistematico y matriz de troubleshooting
- Testing y QA para motion
- Flujo para usar esta guia con cualquier modelo de IA

No cubre:
- Motion graphics cinematica compleja tipo After Effects frame-by-frame
- WebGL full custom engine (aunque incluye integracion de alto nivel)

---

## 2) Requisitos tecnicos minimos

### Entorno
- Node.js LTS
- npm/pnpm/yarn
- Proyecto web (React + Vite o Next.js recomendado)
- GSAP instalado

### Instalacion base

```bash
npm install gsap
```

Plugins comunes:
- `ScrollTrigger`
- `Flip`
- `TextPlugin` (si aplica)
- `Observer`
- `ScrollToPlugin`

> Regla: registra solo plugins que realmente uses.

---

## 3) Principios de arquitectura de animacion

### 3.1 Motion como sistema, no como efecto aislado

Define antes de codificar:
1. Proposito de cada animacion (orientar, feedback, jerarquia, delight)
2. Duraciones y easings estandar del proyecto
3. Eventos de inicio/parada
4. Fallback si motion falla o se desactiva

### 3.2 Niveles de animacion

- Nivel 1: microinteracciones (hover/focus/press)
- Nivel 2: transiciones de componente (mount/unmount/state change)
- Nivel 3: narrativa scroll (secciones, pin, scrub)
- Nivel 4: transiciones de layout complejas (FLIP)

### 3.3 Convenciones recomendadas

- Un modulo de motion por feature: `features/<x>/motion.ts`
- Tokens de motion centralizados: `lib/motion-tokens.ts`
- No instanciar timelines globales sin scope

---

## 4) Tokens de motion y consistencia visual

Ejemplo de tokens:

```ts
export const motion = {
  duration: {
    quick: 0.18,
    base: 0.32,
    slow: 0.6,
    storytelling: 1.2,
  },
  ease: {
    inOut: "power2.inOut",
    out: "power3.out",
    emphasized: "expo.out",
  },
  stagger: {
    tight: 0.04,
    base: 0.08,
    loose: 0.14,
  },
};
```

Regla:
- No hardcodear 40 duraciones distintas en 20 archivos.

---

## 5) Integracion con React (patron recomendado)

### 5.1 Scope y cleanup obligatorio

```tsx
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

export function HeroMotion() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero-line", {
        y: 24,
        opacity: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: "power2.out",
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return <section ref={rootRef}>{/* ... */}</section>;
}
```

Checklist React + GSAP:
- [ ] usar `useLayoutEffect` para medir/animar DOM
- [ ] scope con `gsap.context`
- [ ] cleanup en retorno del effect
- [ ] evitar recrear timeline en cada render

---

## 6) ScrollTrigger avanzado

### 6.1 Registro y uso base

```ts
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
```

### 6.2 Casos principales

1. **Reveal on scroll** (sin scrub)
2. **Scrub timeline** (progreso ligado al scroll)
3. **Pin sections** (storytelling)
4. **Batch** para listas grandes
5. **matchMedia** por breakpoints

### 6.3 Regla de refresh

Tras cambios de layout (fonts async, accordions, lazy media):

```ts
ScrollTrigger.refresh();
```

---

## 7) FLIP (transiciones de layout complejas)

Usa FLIP cuando:
- reordenas grids/cards
- mueves elementos entre contenedores
- cambias layout responsive con continuidad visual

Patron:
1. captura estado inicial
2. aplica cambio de layout
3. anima delta con `Flip.from(...)`

---

## 8) Performance de alto nivel (produccion)

### 8.1 Regla de oro

Anima primero:
- `transform`
- `opacity`

Evita animar en loops grandes:
- `top/left`
- `width/height`
- sombras/blur muy pesados en scroll

### 8.2 Riesgos frecuentes

- Layout thrashing por medir y escribir estilo en el mismo frame
- Exceso de triggers en listas largas
- Timelines huérfanos por falta de cleanup
- Fugas de memoria en navegación SPA

### 8.3 Estrategias

- agrupar updates
- usar `batch`
- throttling/debounce donde aplique
- desactivar efectos pesados en mobile low-end

---

## 9) Accesibilidad y motion responsable

### 9.1 `prefers-reduced-motion`

Siempre contemplar:
- reducir duraciones o desactivar autoplay
- evitar parallax agresivo para usuarios sensibles

### 9.2 No romper UX base

- La interfaz debe ser usable sin animacion
- Focus visible no debe perderse durante transiciones
- No esconder informacion critica solo en animacion

---

## 10) Manejo de errores y resiliencia

### 10.1 Fallos comunes

- Plugin no registrado
- Selector inexistente
- Trigger mal calculado por altura dinamica
- Animaciones corriendo en componente desmontado

### 10.2 Patrón de proteccion

- validar refs antes de animar
- encapsular setup de motion por bloque
- fallback visual estatico si falla motion

### 10.3 Contrato de error interno (recomendado)

Ejemplos de codigos:
- `MOTION_PLUGIN_MISSING`
- `MOTION_TARGET_NOT_FOUND`
- `MOTION_TRIGGER_INVALID`

---

## 11) Debugging sistematico

### 11.1 Checklist rapido

- [ ] plugin registrado
- [ ] selector/ref correcto
- [ ] effect corre una sola vez cuando debe
- [ ] cleanup ejecuta en unmount
- [ ] `ScrollTrigger.refresh()` tras cambios de layout

### 11.2 Herramientas

- `markers: true` en ScrollTrigger (solo desarrollo)
- performance panel (frames, main thread)
- React Profiler para rerenders no deseados

---

## 12) Matriz de troubleshooting (que hacer en cada caso)

| Sintoma | Causa probable | Accion inmediata | Fix estructural |
|--------|-----------------|------------------|-----------------|
| Animacion no corre | selector/ref incorrecto | validar nodo en console | usar refs tipadas y scope |
| ScrollTrigger desfasado | layout cambio despues de init | `ScrollTrigger.refresh()` | hook central de refresh post-layout |
| Jank en scroll | efectos caros (blur/shadow) | reducir efectos | perfilado + version ligera mobile |
| Doble animacion | effect se ejecuta de mas | revisar deps | encapsular timeline y destruir en cleanup |
| Memoria crece al navegar | triggers huérfanos | kill/revert en unmount | estandarizar wrapper motion |

---

## 13) Casos practicos completos

### Caso A — Hero premium

Objetivo:
- entrada de titulares + CTA + background sutil

Patron:
- timeline inicial en mount
- stagger para titulares
- CTA con delay corto
- sin bloquear interaccion

### Caso B — Seccion storytelling con pin

Objetivo:
- narrativa por secciones durante scroll

Patron:
- `pin: true`
- `scrub: true`
- chunks de timeline por escena
- fallback mobile simplificado

### Caso C — Grid filtrable con FLIP

Objetivo:
- reordenar tarjetas manteniendo continuidad visual

Patron:
- capturar estado
- aplicar filtro
- `Flip.from`

### Caso D — Dashboard con microinteracciones

Objetivo:
- feedback inmediato en botones, paneles y modales

Patron:
- tokens de duracion/ease
- animaciones cortas y consistentes
- prioridad a claridad, no espectáculo

---

## 14) Integracion con herramientas avanzadas

### GSAP + Framer Motion

Regla:
- no mezclar ambas en el mismo nodo para la misma propiedad.
- usar Framer para UI declarativa y GSAP para timelines complejas.

### GSAP + Lenis/smooth-scroll

- sincronizar scroll source
- revisar integración oficial de trigger proxy cuando aplique

### GSAP + Three.js/WebGL

- usar GSAP para orquestar progreso y estados
- render loop separado del timeline
- limitar costo GPU en equipos modestos

---

## 15) QA de animacion antes de release

Checklist:
- [ ] desktop + mobile real o emulacion robusta
- [ ] `prefers-reduced-motion` verificado
- [ ] no hay saltos de layout en cargas lentas
- [ ] no hay fuga de triggers al navegar rutas
- [ ] interaccion sigue usable durante animaciones

---

## 16) Guion para trabajar con cualquier modelo de IA

Prompt base recomendado:

```txt
Usa la guia 03-web-development/17-gsap-advanced-web-animation-systems.md.
Objetivo: [describe objetivo visual y negocio].
Stack: React + Vite + Tailwind.
Requisitos:
1) usa gsap.context + cleanup,
2) incluye fallback prefers-reduced-motion,
3) optimiza para mobile,
4) agrega matriz de errores potenciales y validacion final.
No inventes APIs no confirmadas.
```

Si la tarea es grande, pedir por fases:
1. arquitectura motion
2. implementación base
3. casos edge y errores
4. QA + performance pass

---

## 17) Definition of Done (DoD) para motion avanzada

- [ ] objetivo de cada animacion documentado
- [ ] arquitectura de motion modular
- [ ] accesibilidad (`prefers-reduced-motion`) implementada
- [ ] performance validada (sin jank visible)
- [ ] errores y fallbacks definidos
- [ ] checklist QA completada

---

## 18) Referencias internas recomendadas

- `03-web-development/05-tailwind.md`
- `03-web-development/07-react.md`
- `03-web-development/04-performance.md`
- `05-security/README.md`
- `07-testing/README.md`
- `18-operational-runbooks/01-api-500-spike.md`

