# VOL-DESIGN-006 — Medios: imagen, video, aspect-ratio y capas

**Relacionado:** VOL-DESIGN-001 (overlay), VOL-DESIGN-003 (máscaras), skill `marketing-websites-performance` (imágenes/LCP)

---

## 1. Objetivo

Colocar **imagen y video** como ciudadanos de primera clase: sin saltos de layout, con capas legibles y performance razonable.

---

## 2. Imagen responsive

- **`aspect-ratio`** + `width: 100%` + `object-fit: cover | contain`** según recorte deseado.  
- **`width` y `height` intrínsecos** o aspect-ratio para reservar espacio → **CLS** bajo.  
- **`loading="lazy"`** fuera del above-the-fold; hero en `eager` + `fetchpriority="high"` si es LCP.

---

## 3. Art direction

- **`<picture>`** con `source media` para recortes distintos móvil/desktop.  
- **Densidad:** `srcset` + `sizes` cuando el mismo layout sirve varios anchos.

---

## 4. Video

- **`muted` `playsinline`** para autoplay en móvil (políticas del navegador).  
- **Poster** definido; fallback texto o imagen si `prefers-reduced-motion` y se desactiva autoplay.  
- **Capas:** mismo patrón overlay que imágenes; controles nativos o custom (custom → VOL-005 + 010).

---

## 5. Figura decorativa vs informativa

- **Informativa:** `alt` descriptivo o texto cercano equivalente.  
- **Decorativa:** `alt=""` y `role="presentation"` si aplica.

---

## 6. Filtros y blends

- `filter` en hover puede ser costoso en imágenes enormes; preferir **capa pequeña** o transform.  
- Comprobar contraste si se usa `brightness` sobre texto superpuesto.

---

## 7. Checklist

- [ ] LCP identificado y optimizado.  
- [ ] Nada crítico solo dentro de imagen bitmap (texto en imagen = mala accesibilidad y SEO).  
- [ ] Video no bloquea interacción sin `pointer-events` consciente.

Siguiente: **VOL-DESIGN-007** (navegación, modales, drawers).
