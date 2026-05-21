# VOL-DESIGN-000 — Método: de “cualquier idea” a elemento implementable

**Skills sugeridos:** `frontend-ui-motion-2026`, `product-ux-design-critique`, `accessibility-wcag-engineering`  
**Relacionado:** `../ux-ui/01-modern-web-design-functional-playbook.md`, `../../03-web-development/15-ui-trends-2026.md`, `../../16-code-templates/04-ui-components.md`

---

## 1. Objetivo

Darte un **proceso repetible** para que una idea vaga (“quiero algo como esto”) se convierta en:

1. Especificación clara (qué hace, qué muestra, qué estados tiene).  
2. Elección de **primitivas** (layout, superficie, forma, tipo, interacción).  
3. Implementación por capas sin reinventar en cada pantalla.

---

## 2. Regla de oro

> **Ningún elemento es “mágico”: es una pila de capas con responsabilidades distintas.**

Si no puedes nombrar las capas, aún no estás listo para codificar.

---

## 3. Pipeline de decomposición (7 capas)

Recorre **en orden**; puedes anotar una sola frase por capa.

| # | Capa | Pregunta clave | Salida esperada |
|---|------|----------------|-----------------|
| L0 | **Propósito** | ¿Para qué existe en la historia del usuario? | Verbo + resultado (“filtrar”, “destacar oferta”, “orientar”). |
| L1 | **Contenido** | ¿Qué datos o texto obligatorios lleva? | Lista de slots: título, meta, CTA, icono, etc. |
| L2 | **Jerarquía** | ¿Qué se lee primero, segundo, tercero? | Orden visual + importancia semántica (`h1`…`p`). |
| L3 | **Caja y flujo** | ¿Cómo se reparte el espacio? | Primitiva de layout (ver VOL-001): stack, grid, split, overlay. |
| L4 | **Superficie y estilo** | ¿Cómo se ve el bloque frente al fondo? | Tokens: color, radio, borde, sombra (VOL-002). |
| L5 | **Detalle gráfico** | ¿Hay forma especial, gradiente, icono custom? | SVG / `clip-path` / gradientes (VOL-003). |
| L6 | **Comportamiento** | ¿Reacciona a hover, foco, click, scroll, datos? | Máquina de estados + eventos (VOL-005); motion opcional → GSAP. |

**L7 — Transversal:** accesibilidad y responsive en cada capa donde aplique (VOL-010).

---

## 4. Taxonomía rápida: ¿qué clase de cosa es?

Usa **una** etiqueta principal; el resto son secundarias.

| Tipo | Señales | Volúmenes típicos |
|------|---------|-------------------|
| **Contenedor / sección** | Agrupa contenido, poca lógica propia | 001, 002 |
| **Superficie / carta** | Borde, fondo, elevación | 002, 003 |
| **Control** | Click, teclado, valor | 005, 007, 010 |
| **Navegación** | Cambia ruta o foco contextual | 007, 010 |
| **Dato denso** | Muchas celdas o filas | 008 |
| **Medio** | Imagen, video, ilustración | 006 |
| **Decoración con función** | Guía la mirada o marca ritmo | 003, 009 |
| **Inmersivo / escena** | Scroll o tiempo domina la narrativa | 009 → `gsap-volumes/VOL-GSAP-002` |

---

## 5. Árbol de decisión: tecnología mínima

| Si la idea implica… | Empieza por… | Evita hasta que falte… |
|---------------------|--------------|-------------------------|
| Texto y ritmo | Tipografía + grid editorial | Canvas para texto |
| Formas orgánicas 2D | SVG o `clip-path` | WebGL |
| Degradados complejos | Capas de gradientes + blend modes | Imagen gigante exportada |
| Profundidad suave | Sombras + transform `translateZ` leve | Motor 3D |
| Parallax fuerte o pin largo | GSAP ScrollTrigger | Solo CSS sticky si ya alcanza |
| Partículas / fluidos 3D | WebGL / Three (bridge GSAP) | CSS puro |
| Video full-bleed | `<video>` + object-fit + capas | GIF pesado |

WebGL: `../../03-web-development/gsap-volumes/VOL-GSAP-009-webgl-threejs-bridge.md`.

---

## 6. Plantilla de cinco líneas (antes de Figma o código)

Copia y rellena:

1. **Propósito:** El usuario usa esto para ___.  
2. **Contenido fijo:** Debe mostrar siempre ___.  
3. **Contenido variable:** Puede cambiar ___.  
4. **Estados:** default / hover / focus / active / disabled / loading / empty / error — marcar cuáles aplican.  
5. **Riesgo principal:** (legibilidad | rendimiento | a11y | mantenimiento) porque ___.

Si la línea 5 es “no lo sé”, haz un boceto de **estados** en papel o lista numerada.

---

## 7. De objeto mental a “piezas de construcción”

Ejemplo: *“botón que parece gel con brillo y texto que se desliza al hover”*.

- L3: `inline-flex` + `gap` + `padding` del sistema.  
- L4: fondo semitransparente + `backdrop-filter` (con fallback sin blur).  
- L5: pseudo-elemento `::before` con gradiente cónico suave + `mix-blend-mode` o highlight en SVG.  
- L6: `transform` + `transition` en texto; `@media (prefers-reduced-motion: reduce)` quita desliz.  
- L10: contraste del texto sobre el gel; foco visible no solo `outline: none`.

Cada pieza tiene un volumen dedicado.

---

## 8. Anti-patrones al idear “cualquier cosa”

- **Un solo `div` con 40 box-shadows** para todo el hero: imposible de mantener y malo para GPU.  
- **Posición absoluta** como primer recurso sin contenedor de referencia: rompe responsive y zoom.  
- **Animar** `width`/`height`/`top`/`left` masivamente: preferir `transform` y `opacity`.  
- **Icono sin nombre accesible** si no hay texto visible.  
- **Gradiente como única señal** de error/éxito (daltonismo).

---

## 9. Integración con el resto del repo

| Necesidad | Documento |
|-----------|-----------|
| Flujo de proyecto UI completo | `../ux-ui/01-modern-web-design-functional-playbook.md` |
| Tokens y shadcn | `../../03-web-development/15-ui-trends-2026.md` |
| Componentes React base | `../../16-code-templates/04-ui-components.md` |
| Scroll storytelling, Lenis, WebGL | `../../03-web-development/gsap-volumes/README.md` |
| Checklists | `../../checklists/` |

---

## 10. Criterio de “listo para implementar”

- [ ] Las 7 capas L0–L6 tienen una decisión explícita o “N/A”.  
- [ ] Estados listados; loading/error definidos si hay red o submit.  
- [ ] A11y: rol aproximado, teclado, foco, contraste pensados.  
- [ ] Responsive: qué pasa en ancho estrecho y en zoom 200%.  
- [ ] Performance: nada de blur/video pesado encima de todo sin medir.

Siguiente lectura obligatoria según tu tipo: **VOL-DESIGN-001** (layout).
