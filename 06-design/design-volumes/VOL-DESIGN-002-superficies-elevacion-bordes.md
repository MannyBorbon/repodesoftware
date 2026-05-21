# VOL-DESIGN-002 — Superficies, elevación, bordes y “vidrio”

**Relacionado:** VOL-DESIGN-000–001, `../../03-web-development/15-ui-trends-2026.md` (variables tema)

---

## 1. Objetivo

Construir **cartas, paneles, chips y héroes** con profundidad legible y mantenible usando pocos niveles de elevación.

---

## 2. Sistema de elevación (recomendación)

Define **3 niveles** + base:

| Nivel | Uso típico | Implementación típica |
|-------|------------|------------------------|
| 0 — Base | fondo página | color `--background` |
| 1 — Superficie | cards, inputs | fondo `--card` o `--muted`, borde sutil |
| 2 — Elevado | dropdown, popover | sombra media + mismo fondo que card o blanco |
| 3 — Modal | diálogo | sombra fuerte + backdrop semitransparente |

Evita más de 4 sombras distintas en el producto.

---

## 3. Bordes y radios

- **Un radio base** (`--radius`) y variantes `sm` / `lg` como múltiplos o tokens nombrados.  
- **Consistencia:** mismo radio en inputs y botones del mismo tipo, salvo diseño expreso.  
- **Inner vs outer:** `ring` (Tailwind) o `box-shadow` para foco sin mover layout.

---

## 4. Glassmorphism (con criterio)

**Patrón:** fondo semitransparente + `backdrop-filter: blur()` + borde 1px claro.

**Riesgos:**

- Contraste del texto sobre fondo variable (usa overlay oscuro bajo el texto o `text-shadow` mínimo solo si no rompe a11y).  
- **Rendimiento:** blur grande en capas que se mueven con scroll → coste GPU.  
- **Fallback:** si `backdrop-filter` no aplica, mismo elemento con fondo sólido al ~90% opacidad.

---

## 5. Divisores y secciones

- Línea: `border-t` en `border-border` del tema.  
- “Aire” como divisor: `padding-block` grande a veces sustituye línea con más elegancia.  
- **Separación semántica:** `<section>` + heading; no solo líneas decorativas.

---

## 6. Estados de superficie

| Estado | Pista visual |
|--------|----------------|
| Hover | ligera elevación o cambio de borde (no solo color si el contraste es bajo) |
| Active/pressed | sombra hacia “dentro” o escala `0.98` muy sutil |
| Disabled | opacidad reducida **y** `pointer-events-none` solo si no oculta ayuda; mejor `aria-disabled` + estilo |

---

## 7. Checklist

- [ ] Tokens de color/borde/sombra, no hex sueltos.  
- [ ] Texto legible en **todos** los fondos reales (imagen + overlay).  
- [ ] Foco visible en controles sobre superficies oscuras.

Siguiente: **VOL-DESIGN-003** (formas, gradientes, máscaras).
