# VOL-DESIGN-003 — Formas, gradientes, máscaras y SVG esencial

**Relacionado:** VOL-DESIGN-002, VOL-DESIGN-006 (medios)

---

## 1. Objetivo

Crear **siluetas, fondos y acentos** no rectangulares sin caer en imágenes PNG frágiles.

---

## 2. Gradientes (CSS)

### 2.1 Tipos

- **Lineal:** `linear-gradient(angle, stop1, stop2)` — fondos, overlays, “auroras” con 3+ stops.  
- **Radial:** `radial-gradient(circle at 30% 20%, …)` — focos de luz.  
- **Cónico:** `conic-gradient` — anillos de progreso, acentos “espectrales” suaves.

### 2.2 Técnicas útiles

- **Malla suave:** dos gradientes radiales en capas (`background` múltiple) + `blend-mode: multiply/screen` con moderación.  
- **Borde gradiente:** pseudo-elemento o `border-image`; alternativa robusta: `padding` + gradiente en fondo del padre y fondo sólido interno.  
- **Texto con gradiente:** `background-clip: text; color: transparent;` — comprobar **contraste** del texto “efectivo” sobre el fondo (a veces falla WCAG).

### 2.3 Tokens

Guarda stops recurrentes como variables CSS custom o tokens del design system.

---

## 3. `clip-path` y `border-radius` avanzado

- **`clip-path: polygon(...)`** — secciones diagonales, “slices”.  
- **`border-radius` elíptico** — `50% / 20%` para formas orgánicas suaves.  
- **Cuidado:** elementos recortados pueden recortar **sombra**; a veces conviene sombra en wrapper no recortado.

---

## 4. SVG mínimo imprescindible

| Necesidad | Enfoque |
|-----------|---------|
| Icono monocromo | SVG inline o sprite; `currentColor` para heredar color texto |
| Ilustración simple | SVG optimizado (SVGO); evita filtros pesados en docenas de copias |
| Curva de sección | path en SVG como `background-image` o inline arriba del `main` |
| Animación de trazo | `stroke-dasharray` / `stroke-dashoffset` (CSS o GSAP) |

**Regla:** si el mismo SVG se repite 100 veces, considera **sprite** o componente con props.

---

## 5. Máscaras

- **`mask-image`** con gradiente lineal: desvanecer imagen en un borde.  
- **Compatibilidad:** tener fallback (opacidad o borde sólido).

---

## 6. Checklist

- [ ] Contraste de texto sobre gradientes complejos.  
- [ ] No más de 2–3 blend modes superpuestos en zona grande con scroll.  
- [ ] SVG accesible: `title`/`desc` si aporta significado; `aria-hidden` si es puramente decorativo.

Siguiente: **VOL-DESIGN-004** (tipografía y composición editorial).
