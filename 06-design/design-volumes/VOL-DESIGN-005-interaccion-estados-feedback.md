# VOL-DESIGN-005 — Interacción, estados y feedback (sin motion pesada)

**Relacionado:** VOL-DESIGN-000, `../../16-code-templates/04-ui-components.md`

---

## 1. Objetivo

Que **cualquier control** sea predecible: el usuario sabe qué puede hacer y qué pasó después.

---

## 2. Matriz de estados mínima

Para cada elemento interactivo, marca cuáles aplican:

| Estado | Cuándo |
|--------|--------|
| default | reposo |
| hover | puntero (no confundir con foco en táctil) |
| focus-visible | teclado / lectores |
| active / pressed | mousedown/touch |
| disabled | no disponible |
| loading | espera async |
| error | validación o fallo |
| success | confirmación breve |

---

## 3. Feedback sin animación larga

- **Toasts / banners:** mensaje + acción (deshacer, ver detalle).  
- **Inline:** `aria-invalid` + texto bajo el campo.  
- **Skeleton:** misma geometría que el contenido final (reduce CLS).  
- **Optimistic UI:** solo si hay reversión clara ante fallo.

---

## 4. Micro-interacciones CSS

- `transition` en `transform`, `opacity`, `color`, `border-color` (evita `width`/`height` en listas largas).  
- **Duración:** 150–250 ms para UI; easing `cubic-bezier` suave.  
- **Reduced motion:** `transition: none` o duraciones casi cero en utilidades condicionadas.

---

## 5. Controles “custom” que parecen únicos

Descomposición (VOL-000):

1. **Semántica real:** `button`, `a`, `input` nativo oculto visualmente + estilos en `label` (mejor que `div` click).  
2. **Teclado:** Space/Enter en botón; flechas en tabs/slider según patrón ARIA.  
3. **Focus:** anillo visible en el control que recibe foco, no solo en wrapper bonito.

---

## 6. Checklist

- [ ] Hover no escondido detrás de “solo móvil” para acciones críticas.  
- [ ] Loading en submit deshabilita doble envío.  
- [ ] Errores no dependen solo del color.

Siguiente: **VOL-DESIGN-006** (medios).
