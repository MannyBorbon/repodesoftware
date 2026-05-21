# VOL-DESIGN-004 — Tipografía, ritmo vertical y composición editorial

**Relacionado:** VOL-DESIGN-001, playbook UX

---

## 1. Objetivo

Montar **bloques de lectura y marketing** (landings, artículos, casos de estudio) con jerarquía clara y ritmo predecible.

---

## 2. Escala tipográfica

- Define **roles**: display, h1–h3, lead, body, small, caption, label.  
- **Fluid type:** `clamp(min, preferred vw, max)` para títulos; evita saltos bruscos entre breakpoints.  
- **Máximo 2 familias** o una variable con pesos limitados (carga y coherencia).

---

## 3. Ritmo vertical (8pt / 4pt)

- Espacio **entre párrafos** = múltiplo de la unidad base (p. ej. `1em` o token `space-y-4`).  
- **Título → párrafo:** más aire que entre dos párrafos (jerarquía).  
- Listas: mismo `gap` que el stack del sistema.

---

## 4. Medida de línea (measure)

- Cuerpo: ~**60–75 caracteres** por línea (`max-w-prose` / `ch` units).  
- Display full-bleed: puede ser más ancho pero **subtítulos y body** siguen en columna estrecha.

---

## 5. Patrones editoriales

| Patrón | Implementación breve |
|--------|----------------------|
| **Lead** | párrafo intro con `font-size` mayor o peso distinto; un solo lead por sección |
| **Pull quote** | `blockquote` con borde lateral o tipografía display; `cite` si aplica |
| **Dos columnas texto** | solo en desktop; en móvil una columna (orden de lectura natural) |
| **Número grande + título** | grid `auto 1fr` o flex; alinear baseline del número con cap height del título |
| **Etiquetas / kicker** | small caps o `tracking-wide` + tamaño `small`; encima del `h2` |

---

## 6. Imagen + texto (storytelling estático)

- **Figcaption** para crédito o dato clave.  
- **Alternancia** izquierda/derecha: cuidado con orden DOM en móvil (imagen arriba vs texto primero según prioridad).

---

## 7. Checklist

- [ ] Un solo `h1` por vista lógica.  
- [ ] Headings no saltan niveles (`h2` → `h4` sin `h3`).  
- [ ] Contraste de todos los roles sobre fondos claros y oscuros.  
- [ ] `prefers-reduced-motion` no afecta legibilidad del tipo (solo animaciones).

Siguiente: **VOL-DESIGN-005** (interacción y estados).
