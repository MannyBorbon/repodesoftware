# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\frontend-ui-motion-2026\SKILL.md

---

---
name: frontend-ui-motion-2026
description: >-
  Implements polished, accessible UIs with Tailwind, shadcn-style primitives,
  responsive layouts, WCAG-oriented patterns, and motion via CSS, Framer Motion,
  or GSAP (ScrollTrigger, timelines) with cleanup and reduced-motion support.
  Use for frontend, UI, landing, dashboard, hero, micro-interactions, animation,
  scroll storytelling, component libraries, forms, modals, and visual polish.
---

# Frontend, UI y motion (2026) â€” proceso ejecutable

## CuÃ¡ndo aplicar

Cualquier tarea que toque JSX/TSX, estilos, layout, interacciÃ³n, animaciÃ³n, accesibilidad o componentes reutilizables en web. Incluye marketing + app shell.

## Orden de trabajo (no saltar pasos)

1. **Inventario**: localizar design tokens, `tailwind.config`, componentes base (`components/ui`), tipografÃ­as, breakpoints ya usados.
2. **JerarquÃ­a**: una acciÃ³n primaria por vista; secundarias como `variant="outline"` o equivalente.
3. **Layout**: grid/flex coherente con el proyecto; espaciaciÃ³n en mÃºltiplos de 4px salvo que el diseÃ±o existente rompa esa regla.
4. **Estados**: definir loading / empty / error / success **antes** de refinar animaciÃ³n.
5. **Motion**: solo despuÃ©s de que la UI sea usable sin animaciÃ³n.
6. **A11y**: contraste, foco, teclado, `aria-*`, textos alternativos.
7. **Rendimiento**: medir mentalmente CLS/LCP (imÃ¡genes con dimensiones, fuentes con estrategia clara).

## Reglas visuales y de UX

| Regla | CÃ³mo cumplirla |
|--------|----------------|
| Contraste cuerpo | â‰¥ 4.5:1 texto normal; â‰¥ 3:1 texto grande (verificar con herramienta si hay duda) |
| CTA Ãºnico | Un botÃ³n â€œsÃ³lidoâ€ principal; demÃ¡s secundarios |
| Hover no exclusivo | Todo lo revelado en hover debe tener alternativa en touch/teclado |
| Feedback | Toasts, inline errors, o estados deshabilitados con razÃ³n visible |

## Motion â€” Ã¡rbol de decisiÃ³n

1. Â¿Es transiciÃ³n simple (opacity/transform < 300ms)? â†’ **CSS** o utilidades Tailwind `transition-*`.
2. Â¿Es orchestration de lista stagger o spring fÃ­sico suave? â†’ **Framer Motion** si el proyecto ya lo tiene; si no, evaluar peso vs pedido del usuario.
3. Â¿Es timeline secuencial, scroll-scrub, o pin complejo? â†’ **GSAP + ScrollTrigger** (reglas abajo).

## GSAP en React (obligatorio si se usa GSAP)

- Importar solo mÃ³dulos necesarios; no duplicar plugins.
- Crear timeline en `useLayoutEffect` o ref callback cuando el DOM medido exista; medir con `refs`, no querySelector genÃ©rico salvo patrÃ³n ya usado.
- **Cleanup en unmount**: `ctx.revert()` (gsap.context) o `timeline.kill()` + `ScrollTrigger.getAll().forEach(t => t.kill())` acotado a la instancia creada.
- **Resize**: debounce o `ScrollTrigger.refresh()` cuando cambie layout relevante.
- **`prefers-reduced-motion`**: ofrecer versiÃ³n estÃ¡tica o duraciones ~0; no ignorar salvo contenido puramente decorativo y usuario lo pida explÃ­cito.

## QuÃ© animar primero

- Prioridad: `transform`, `opacity`, `clip-path` (con cuidado), filtros ligeros.
- Evitar animar `width`, `height`, `top`, `left` en listas largas (layout thrash).
- Blur fuerte y sombras grandes: evitar en scroll en mÃ³vil; degradar efecto.

## Componentes y forms

- Cada input: `label` asociado, `id` estable, mensaje de error vinculado con `aria-describedby`.
- Modales: foco atrapado, retorno de foco al disparador, cerrar con Escape.
- No usar `div` clickeable para acciones crÃ­ticas sin `role`, `tabIndex`, y tecla Enter/Space.

## Seguridad UI

- No interpolar HTML de usuario con `dangerouslySetInnerHTML`.
- URLs en `href` validadas si vienen de datos externos.

## Checklist final frontend

- [ ] Teclado: orden de tab lÃ³gico, sin trampas de foco.
- [ ] Contraste y tamaÃ±os tÃ¡ctiles en controles principales (mÃ­n. ~44px Ã¡rea tÃ¡ctil en mobile).
- [ ] Estados de datos cubiertos.
- [ ] Motion con cleanup y respeto a reduced-motion.
- [ ] Sin regresiÃ³n de CLS (reservar espacio medios/dinÃ¡micos).

## Tablas de decisiÃ³n adicionales

### Â¿Cliente o servidor para este componente?

| Necesidad | Lado |
|-----------|------|
| `useState`, `useEffect`, listeners de ventana, GSAP/ScrollTrigger | Cliente (`"use client"`) |
| Fetch inicial sin secretos, markdown estÃ¡tico | Servidor (RSC) por defecto |
| Combinar | Partir: shell RSC + islas cliente mÃ­nimas |

### IconografÃ­a e imÃ¡genes

- SVG inline para iconos pequeÃ±os con `aria-hidden` si decorativos; si son controles, `aria-label` en el botÃ³n padre.
- ImÃ¡genes externas: dimensiones explÃ­citas; `alt` descriptivo o vacÃ­o solo si puramente decorativo.

### Dark mode

- Seguir tokens del proyecto (`dark:`). No duplicar paleta incompatible con contraste.
- Motion en dark: reducir brillos que producen halation.

### InternacionalizaciÃ³n (si existe)

- No concatenar strings traducidos con orden fijo; usar placeholders ICU/plural rules del stack.
- Fechas/nÃºmeros con locale del usuario.

## DefiniciÃ³n de hecho (DoD) UI

- [ ] Lighthouse a11y sin errores crÃ­ticos nuevos (si el repo corre audit).
- [ ] Sin warnings nuevos graves de React (keys en listas, keys estables).
- [ ] Story o captura de estados clave si el equipo lo documenta asÃ­.

## No hacer

- Animar â€œpor bonitoâ€ sin funciÃ³n (orientaciÃ³n, feedback, continuidad).
- Sustituir toda la librerÃ­a de componentes sin aprobaciÃ³n implÃ­cita del usuario.
- Depender de `window` en RSC sin separar componente `"use client"`.

## Referencia extendida

Tabla GSAP vs Framer, snippet de `gsap.context`, patrones scroll: [reference.md](reference.md).

