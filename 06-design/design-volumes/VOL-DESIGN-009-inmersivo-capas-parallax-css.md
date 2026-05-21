# VOL-DESIGN-009 — Experiencias inmersivas: capas, parallax CSS y cuándo subir a GSAP/WebGL

**Relacionado:** VOL-DESIGN-001, `../../03-web-development/gsap-volumes/VOL-GSAP-002-scroll-storytelling.md`, `VOL-GSAP-005-lenis-scrollsmoother.md`, `VOL-GSAP-009-webgl-threejs-bridge.md`

---

## 1. Objetivo

Dar **profundidad y narrativa** sin quemar rendimiento ni accesibilidad: primero CSS; luego herramientas del repo para escenas largas.

---

## 2. Inmersión solo con CSS

### 2.1 Capas con velocidades distintas (parallax “suave”)

- Varios hijos con `transform: translateY()` enlazado a **scroll** vía `animation-timeline: scroll()` (scroll-driven animations) **si el soporte del proyecto lo permite**, o…  
- **Transform en hover** + profundidad con `perspective` en contenedor padre (interacción, no scroll).

### 2.2 `perspective` + `rotateX` leve

- Cartas 3D sutiles; **límite** de elementos animados simultáneos.

### 2.3 Video / imagen full-viewport

- `object-fit: cover` + overlay + tipografía (VOL-006 + 004).

---

## 3. Cuándo NO basta CSS

| Síntoma | Subir a |
|---------|---------|
| Pin largo de sección mientras la historia avanza | GSAP ScrollTrigger + timeline (`VOL-GSAP-002`) |
| Scroll suave global + scrub fino | Lenis / ScrollSmoother (`VOL-GSAP-005`) con cautela |
| Fluidos, partículas, cámara 3D | Three + bridge GSAP (`VOL-GSAP-009`) |
| Scroll “secuestrado” sin propósito claro | Replantear UX (anti-pattern en playbook) |

---

## 4. Accesibilidad en inmersivo

- **Reduced motion:** versión “estática” o transiciones mínimas.  
- **Contenido crítico** nunca solo en capa animada ilegible.  
- **Teclado:** si hay “escenas”, asegurar que los controles sigan alcanzables.

---

## 5. Checklist

- [ ] Medir INP/CLS tras añadir scroll effects.  
- [ ] Plan B si `prefers-reduced-motion: reduce`.  
- [ ] No depender de scroll infinito para información esencial.

Siguiente: **VOL-DESIGN-010** (a11y por familia).
