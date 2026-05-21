# VOL-DESIGN-007 — Navegación, modales, drawers y pestañas

**Relacionado:** VOL-DESIGN-001, `../../16-code-templates/04-ui-components.md`, VOL-DESIGN-010

---

## 1. Objetivo

Patrones de **cambio de contexto** (ir a otra vista, abrir panel, elegir pestaña) sin perder usuario ni foco.

---

## 2. Header y navegación principal

- **Logo** enlaza inicio; `nav` con lista de enlaces.  
- **Móvil:** botón “menú” con `aria-expanded`, `aria-controls`; panel con **trampa de foco** o patrón dialog.  
- **Sticky:** altura del header como variable CSS para `scroll-padding-top` y `sticky` internos.

---

## 3. Modales (dialog)

- **Nativo:** `<dialog>` con `.showModal()` cuando el stack lo permita.  
- **Overlay:** clic fuera cierra solo si no hay riesgo de pérdida de datos; confirmación si hay formulario sucio.  
- **Foco:** al abrir, foco al primer control útil; al cerrar, **devolver foco** al disparador.  
- **Scroll:** bloquear scroll del `body` con cuidado en iOS (patrones documentados en tu stack).

---

## 4. Drawers / sheets

- Desde borde; gesto de arrastre opcional (complejidad alta en a11y).  
- **Anchura:** fija o `min(100%, 400px)`; en desktop a veces mejor “panel inline” que drawer.

---

## 5. Tabs

- **Roles:** `tablist`, `tab`, `tabpanel` o componente de librería que los implemente.  
- **Teclado:** flechas entre tabs, Tab entra al panel.  
- **Evitar:** tabs que son en realidad **navegación a otras URLs** (mejor enlaces).

---

## 6. Mega-menús

- **Hover + teclado:** debe abrirse con foco en primer ítem.  
- **Esc** cierra; no dejar foco atrapado dentro de un mega-menú oculto.

---

## 7. Checklist

- [ ] Cada overlay tiene título accesible.  
- [ ] `inert` o equivalente en el fondo cuando el modal está abierto (según soporte y polyfill).  
- [ ] Rutas: URL refleja vista si el usuario puede compartir o refrescar.

Siguiente: **VOL-DESIGN-008** (datos).
