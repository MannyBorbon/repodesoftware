# VOL-DESIGN-001 — Primitivas de layout y contenedores

**Relacionado:** VOL-DESIGN-000, `../../03-web-development/15-ui-trends-2026.md` (Tailwind/grid)

---

## 1. Objetivo

Elegir **una primitiva de layout** antes de estilos finos. Casi todo UI es combinación de pocas estructuras.

---

## 2. Primitivas base

### 2.1 Stack vertical (`flex-col` / `grid` una columna)

- **Uso:** formularios, artículos, listas de cards apiladas.  
- **Reglas:** `gap` del sistema; no márgenes sueltos entre cada hijo si `gap` basta.  
- **Truco:** `min-height: 0` en hijos flex cuando hay scroll interno.

### 2.2 Stack horizontal (`flex-row`, `inline-flex`)

- **Uso:** toolbar, chips, acciones en línea.  
- **Reglas:** `flex-wrap` explícito; en móvil suele pasarse a columna con breakpoint.

### 2.3 Split (dos regiones)

- **Uso:** hero imagen + copy; login ilustración + form.  
- **Implementación:** `grid-template-columns: 1fr 1fr` o `1fr min(40ch, 50%)`.  
- **Cuidado:** orden de lectura DOM = orden visual en móvil (o `order` con criterio a11y).

### 2.4 Grid de tarjetas

- **Uso:** catálogo, galería, features.  
- **Patrón:** `repeat(auto-fill, minmax(min(100%, 280px), 1fr))` (ajusta 280px al diseño).  
- **Container queries:** estilos por ancho del **componente**, no solo del viewport (`@container`).

### 2.5 Overlay (capas superpuestas)

- **Uso:** imagen + gradiente + texto; video + CTA.  
- **Patrón:** contenedor `position: relative`; capas `absolute inset-0`; contenido en capa superior con `z-index` y `pointer-events` donde haga falta.  
- **Cuidado:** no tapar controles; foco debe alcanzarse.

### 2.6 Centrado en viewport

- **Uso:** modales, empty states hero.  
- **Patrón:** `min-h-[dvh]` + `flex items-center justify-center` o grid centrado.  
- **Cuidado:** `100vh` vs `100dvh` en móvil con barra de URL.

### 2.7 Sticky / pinned “ligero”

- **Uso:** subnav bajo header, columna lateral.  
- **CSS:** `position: sticky; top: var(--header-height)`.  
- **Si la escena es larga y narrativa:** GSAP pin (`VOL-GSAP-002`).

---

## 3. Composiciones frecuentes (recetas)

| Patrón | Estructura |
|--------|------------|
| **Header fijo + contenido** | sticky header + `main` con `padding-top` compensado o scroll-margin en anclas |
| **Sidebar + contenido** | grid `240px 1fr` o `auto 1fr`; colapsar sidebar a drawer en móvil (VOL-007) |
| **Bento** | `grid` irregular con `span` en celdas; mismos gaps que el resto del sistema |
| **Masonry “visual”** | columnas CSS o grid con filas variables; cuidado con orden de tabulación |

---

## 4. Checklist rápido

- [ ] Un solo mecanismo principal (flex **o** grid) por región; evita anidar 5 flex sin razón.  
- [ ] Gaps del sistema, no sumas de `margin` impredecibles.  
- [ ] Overflow: `overflow-x-auto` solo cuando el patrón lo requiere (tablas); evita scroll horizontal accidental en página.  
- [ ] Contenedor con `max-width` y padding lateral consistente.

Siguiente: **VOL-DESIGN-002** (superficies).
