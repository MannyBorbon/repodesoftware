# Diseño web moderno y funcional — Investigación resumida y guía paso a paso

> **Objetivo**: Definir qué caracteriza el diseño web contemporáneo (2025–2026) y ofrecer un flujo **ordenado y verificable** para lograr interfaces modernas **sin sacrificar usabilidad, accesibilidad ni rendimiento**.  
> **Relacionado en este repo**: `06-design/design-volumes/README.md` (serie **VOL-DESIGN** — decomposición y patrones por familia), `06-design/design-volumes/REFERENCIAS-GALERIAS-EVIDENCIA-Y-USO.md` (Awwwards, Siteinspire, Godly, Lapa, One Page Love), `16-code-templates/11-galleries-inspired-ui-elements.md` (templates React+Tailwind), `03-web-development/15-ui-trends-2026.md`, `16-code-templates/04-ui-components.md`, `checklists/accessibility`, skill `frontend-ui-motion-2026`, skill `accessibility-wcag-engineering`.

---

## 1. Qué entendemos por “diseño web moderno” (síntesis)

| Dimensión | Qué busca el estándar actual |
|-----------|------------------------------|
| **Sistema** | Tokens de color, tipografía y espacio reutilizables (CSS variables / design tokens), no valores sueltos por pantalla. |
| **Semántica** | HTML con roles y landmarks correctos; la apariencia refuerza el significado, no lo oculta. |
| **Responsive real** | Mobile-first, contenedores fluidos, **container queries** donde aporten; breakpoints mínimos y coherentes. |
| **Rendimiento** | Menos JS crítico, imágenes y fuentes optimizadas, layout estable (CLS), interacción rápida (INP). |
| **Accesibilidad** | WCAG 2.x orientado a **AA** como piso: contraste, foco visible, teclado, formularios etiquetados, estados anunciados. |
| **Estados de UI** | Loading, vacío, error y éxito definidos; no solo el “happy path”. |
| **Motion con criterio** | Animaciones cortas, con propósito; respeto a `prefers-reduced-motion`. |
| **Contenido y jerarquía** | Una acción principal clara por vista cuando aplique; copy y estructura al servicio del objetivo del usuario. |

Inspiración en galerías profesionales (p. ej. [Awwwards](https://www.awwwards.com/)) es válida para **referencia y rúbrica**; el material de terceros no debe copiarse masivamente al repo: enlaces, notas propias y principios reutilizables.

---

## 2. Principios que no negociar (funcionalidad)

1. **Legible antes que espectacular** — La jerarquía tipográfica y el contraste priman sobre efectos.  
2. **Predecible** — Navegación, CTAs y patrones coherentes entre pantallas.  
3. **Perdonador** — Errores explícitos, deshacer cuando sea posible, sin dead-ends.  
4. **Rápido en lo percibido** — Skeleton/spinner acotado; contenido estable sin saltos de layout.  
5. **Inclusive** — Teclado, lector de pantalla y zoom no rompen el flujo.

---

## 3. Guía paso a paso (de cero a pantalla lista)

Sigue los pasos en orden; si el proyecto ya existe, **audita** lo hecho hasta el paso actual y continúa.

### Paso 1 — Alinear objetivo y restricciones

1.1. Documenta en una frase el **objetivo de la pantalla o del sitio** (qué debe lograr el usuario).  
1.2. Lista **restricciones**: marca (si existe), stack (p. ej. React + Tailwind), hosting (estático vs SSR), idiomas, obligaciones legales (cookies, avisos).  
1.3. Decide **público y dispositivos prioritarios** (móvil primero salvo producto B2B solo desktop).

**Criterio de hecho**: existe un mini-brief de 5–10 líneas aprobado o contigo mismo consensuado.

---

### Paso 2 — Arquitectura de información y contenido

2.1. Enumera **contenidos obligatorios** por vista (titular, prueba social, formulario, etc.).  
2.2. Ordena por **prioridad para el negocio y para el usuario** (no son siempre iguales; explícitalo).  
2.3. Boceto **flujo lineal** (wireframe bajo fidelidad o lista numerada de secciones).

**Criterio de hecho**: puedes recorrer el flujo en ≤ 2 minutos sin diseño visual.

---

### Paso 3 — Sistema visual mínimo (tokens)

3.1. Define **escala de espaciado** (p. ej. base 4 u 8 px) y aplícala en todo el layout.  
3.2. Define **paleta semántica**: fondo, superficie, texto primario/secundario, borde, primario, destructivo, éxito, advertencia.  
3.3. Prefiere **HSL/OKLCH** en variables CSS si el stack lo permite, para temas y contrastes más predecibles.  
3.4. Fija **radio de borde** y **elevación/sombras** en pocos niveles (2–3), no uno distinto por componente.  
3.5. Integra **modo oscuro** si aplica: mismos tokens con valores alternos (como en `15-ui-trends-2026.md`).

**Criterio de hecho**: cambiar `--primary` o el tema claro/oscuro actualiza la mayoría de la UI sin cazar estilos sueltos.

---

### Paso 4 — Tipografía y jerarquía

4.1. Máximo **2 familias** (o 1 variable con pesos); carga de fuentes con `font-display: swap` o estrategia equivalente.  
4.2. Define **escala tipográfica** (h1–h6, body, small, label) con tamaños fluidos donde tenga sentido (`clamp()`).  
4.3. **Longitud de línea** cómoda para lectura (aprox. 60–75 caracteres en cuerpo).  
4.4. Comprueba **contraste** texto/fondo en estados normal, hover y disabled.

**Criterio de hecho**: cualquier pantalla nueva usa solo clases/tokens de la escala, sin `font-size` arbitrarios.

---

### Paso 5 — Layout y grid

5.1. Contenedor principal con **ancho máximo** y márgenes laterales consistentes.  
5.2. Usa **CSS Grid/Flex** con gap del sistema de espaciado.  
5.3. Para componentes reutilizables, valora **container queries** antes de media queries finas.  
5.4. Reserva espacio para **imágenes y fuentes** (dimensiones o aspect-ratio) para evitar CLS.

**Criterio de hecho**: redimensionar el viewport no rompe alineaciones ni superposiciones críticas.

---

### Paso 6 — Componentes y patrones UI

6.1. Inventaria componentes: navegación, botones, inputs, cards, modales, tablas, feedback.  
6.2. Reutiliza plantillas del repo (`16-code-templates/04-ui-components.md`) o shadcn-style según stack.  
6.3. Unifica **estados**: default, hover, focus, active, disabled, loading.  
6.4. **Un CTA primario** visible por región hero o por modal salvo casos justificados.

**Criterio de hecho**: mismos nombres de variantes y mismos comportamientos en todo el proyecto.

---

### Paso 7 — Formularios y datos

7.1. Cada control con **`<label>`** asociado (visible o accesible).  
7.2. Errores: mensaje claro, asociado al campo (`aria-describedby` / equivalente), color **no** como única señal.  
7.3. **Validación**: timing acordado (on blur vs on submit); no castigar al usuario antes de tiempo.  
7.4. Botones de envío con estado **loading** y anti-doble-submit.

**Criterio de hecho**: formulario usable solo con teclado y con lector de pantalla en una pasada.

---

### Paso 8 — Navegación y orientación

8.1. **Header** coherente; en móvil, menú accesible (foco atrapado en modal si aplica).  
8.2. **Breadcrumbs** o título de página donde ayuden en jerarquías profundas.  
8.3. **Skip link** a contenido principal en sitios multi-sección.

**Criterio de hecho**: siempre sabes “dónde estás” y cómo volver atrás sin el botón del navegador.

---

### Paso 9 — Motion e interacción

9.1. Duraciones cortas (orientativo **150–300 ms** para UI; más largo solo con justificación).  
9.2. Curvas suaves pero no exageradas; evita motion que distraiga de la lectura.  
9.3. Implementa **`prefers-reduced-motion`**: reducir o desactivar animaciones no esenciales.  
9.4. Scroll-linked pesado: evalúa coste en **INP** y dispositivos medios.

**Criterio de hecho**: con “reducir movimiento” activado, la UI sigue siendo usable y clara.

---

### Paso 10 — Rendimiento (Core Web Vitals mindset)

10.1. Imágenes: formatos modernos, `sizes`/`srcset` donde corresponda, lazy-load fuera del above-the-fold.  
10.2. JS: diferir lo no crítico; evitar hidratar listas enormes sin virtualización.  
10.3. Terceros (analytics, widgets): carga diferida y evaluación de impacto en LCP/INP.  
10.4. Audita con Lighthouse/Web Vitals en **móvil** y red lenta simulada.

**Criterio de hecho**: no hay regresiones graves documentadas en LCP/CLS/INP respecto a la línea base del proyecto.

---

### Paso 11 — Accesibilidad (pasada sistemática)

11.1. Orden de foco lógico; **`focus-visible`** visible en todos los interactivos.  
11.2. Roles y nombres accesibles en icon-only buttons (`aria-label`).  
11.3. Modales: foco inicial, retorno de foco al cerrar, `aria-modal` según patrón.  
11.4. Contraste AA en textos y componentes interactivos.  
11.5. Revisa con checklist del repo (`checklists/accessibility`) y, si es posible, smoke test con lector de pantalla.

**Criterio de hecho**: checklist AA cubierto o issues abiertos como tickets explícitos.

---

### Paso 12 — Estados vacíos, error y permisos

12.1. **Empty state**: mensaje + acción siguiente clara.  
12.2. **Error** (red, 404, sin datos): humano, sin culpar al usuario; vía de salida.  
12.3. **Sin permiso**: qué falta para continuar (login, rol, pago).

**Criterio de hecho**: ningún camino deja pantalla en blanco sin explicación.

---

### Paso 13 — QA visual y entrega

13.1. Revisión en **3 anchos** (móvil, tablet, desktop) + un modo oscuro si existe.  
13.2. **Zoom 200%**: sin solapamiento que oculte CTAs críticos.  
13.3. Capturas o notas en PR con lo que cambió y por qué.  
13.4. Actualiza **README o guía del producto** si hay patrones nuevos reutilizables.

**Criterio de hecho**: otro miembro (o tú en otro día) puede reproducir el sistema sin preguntarte.

---

## 4. Checklist rápido pre-merge (diseño + UX)

- [ ] Objetivo de la pantalla claro arriba del fold (o en primer scroll en móvil).  
- [ ] CTA principal obvio; secundarios no compiten visualmente de forma confusa.  
- [ ] Tokens: color, tipo, espacio, radio — sin “números mágicos” sueltos.  
- [ ] Contraste AA en textos y estados de foco visibles.  
- [ ] Formularios etiquetados; errores comprensibles.  
- [ ] Loading / empty / error implementados o justificados como N/A.  
- [ ] Motion respetuosa con `prefers-reduced-motion`.  
- [ ] Sin regresión grave de CLS/LCP/INP en la página tocada.  
- [ ] Navegación y foco correctos en modales y menú móvil.

---

## 5. Rúbrica de autoevaluación (inspirada en criterios de galerías profesionales)

Úsala para **priorizar mejoras** sin tratarla como verdad absoluta de terceros.

| Eje | Preguntas guía |
|-----|----------------|
| **Diseño visual** | ¿Jerarquía clara? ¿Color con rol (marca vs acción vs neutro)? ¿Grid ordenado? |
| **Usabilidad** | ¿Tareas comunes en pocos pasos? ¿Errores recuperables? ¿Rendimiento percibido? |
| **Creatividad** | ¿El detalle distintivo aporta al mensaje o distrae? ¿Es mantenible? |
| **Contenido** | ¿Titulares útiles? ¿Microcopy coherente con la voz del producto? |

---

## 6. Qué evitar (anti-patrones frecuentes)

- Scroll-jacking agresivo sin beneficio claro.  
- Texto bajo imágenes sin contraste suficiente.  
- Animaciones en bucle en elementos grandes.  
- Modales de cookies o promos que roban foco antes de que el usuario oriente.  
- **Carrouseles** como única forma de información crítica.  
- Depender de hover para información esencial (móvil no tiene hover).  
- Cientos de pesos/tamaños de fuente “casi iguales”.

---

## 7. Próximos pasos en el repo

- Profundizar animación: `03-web-development/17-gsap-advanced-web-animation-systems.md`.  
- Implementación React + Tailwind: `03-web-development/16-react-vite-tailwind-implementation-guide.md`.  
- Seguridad y cabeceras cuando el diseño incluye embeds o iframes: `05-security/`.

---

*Documento vivo: ajustar ejemplos de stack (Next, Vite, etc.) según el proyecto activo. Fecha de referencia: abril 2026.*
