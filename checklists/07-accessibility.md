# Checklist: Accessibility / Accesibilidad (WCAG 2.1 AA)

> Usar para toda interfaz de usuario — web, móvil, o cualquier componente visual.
> WCAG AA es requisito legal en muchos países (EU, USA, UK). No es opcional.

---

## ✅ Contraste y Color

- [ ] Texto normal sobre fondo: ratio ≥ 4.5:1
- [ ] Texto grande (18px+) sobre fondo: ratio ≥ 3:1
- [ ] Componentes UI e iconos informativos: ratio ≥ 3:1
- [ ] La información no se comunica SOLO con color (ej: error con icono + texto, no solo borde rojo)
- [ ] Los links se distinguen del texto normal sin depender solo del color (subrayado, negrita, icono)
- [ ] Herramientas de verificación: [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/), axe DevTools

---

## ✅ Teclado y Navegación

- [ ] Toda la funcionalidad es accesible con teclado (sin mouse)
- [ ] El orden de foco (Tab) es lógico y sigue el orden visual
- [ ] El indicador de foco es claramente visible (no solo `outline: none`)
- [ ] Los modales/dialogs atrapan el foco dentro (focus trap) mientras están abiertos
- [ ] Al cerrar un modal, el foco vuelve al elemento que lo abrió
- [ ] Los menús dropdown son navegables con flechas + Escape para cerrar
- [ ] Los carousels/sliders son controlables con teclado

---

## ✅ HTML Semántico

- [ ] Hay solo un `<h1>` por página
- [ ] Los encabezados siguen jerarquía lógica (h1 → h2 → h3, sin saltarse niveles)
- [ ] Los botones que ejecutan acciones usan `<button>`, los links que navegan usan `<a href>`
- [ ] Los formularios tienen `<label>` asociado a cada input (no solo placeholder)
- [ ] Las tablas tienen `<caption>`, `<th scope>` y `<thead>`
- [ ] Las listas usan `<ul>`, `<ol>` o `<dl>` según corresponda
- [ ] Las regiones de la página tienen landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`, `<aside>`

---

## ✅ ARIA

- [ ] Los componentes custom (tab, accordion, dialog) tienen roles ARIA correctos
- [ ] Los estados dinámicos se comunican con ARIA: `aria-expanded`, `aria-selected`, `aria-checked`
- [ ] Los mensajes de estado se anuncian con `aria-live` o `role="status"/"alert"`
- [ ] Los íconos decorativos tienen `aria-hidden="true"`
- [ ] Los íconos informativos tienen `aria-label` o están acompañados de texto visible
- [ ] Las imágenes informativas tienen `alt` descriptivo; las decorativas tienen `alt=""`
- [ ] Los form fields con error tienen `aria-describedby` apuntando al mensaje de error

---

## ✅ Formularios

- [ ] Los errores se anuncian automáticamente al usuario (sin necesitar buscarlos)
- [ ] El mensaje de error identifica el campo específico y cómo corregirlo
- [ ] Los campos requeridos están marcados visualmente Y con `aria-required="true"`
- [ ] El autocomplete está habilitado para campos de datos personales
- [ ] Los inputs de contraseña tienen toggle visible/oculto accesible
- [ ] Los grupos de radio/checkbox usan `<fieldset>` y `<legend>`

---

## ✅ Contenido Multimedia

- [ ] Los videos tienen subtítulos/captions (no solo auto-generated de baja calidad)
- [ ] Los videos informativos tienen transcript de texto
- [ ] El audio que reproduce automáticamente puede detenerse
- [ ] No hay contenido que parpadee más de 3 veces por segundo (puede causar convulsiones)
- [ ] Las animaciones importantes respetan `prefers-reduced-motion`

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## ✅ Testing

- [ ] axe DevTools browser extension: zero violations de nivel AA
- [ ] Lighthouse Accessibility score ≥ 90
- [ ] Navegación completa con solo teclado (Tab, Shift+Tab, Enter, Space, Escape, flechas)
- [ ] Probado con screen reader: NVDA (Windows) o VoiceOver (macOS/iOS)
- [ ] Probado en mobile: VoiceOver (iOS), TalkBack (Android)
- [ ] Zoom al 200% en el browser: no hay pérdida de contenido ni funcionalidad

---

## ✅ Checklist Express (para PRs pequeños)

```
[ ] ¿Hay nuevos inputs? → Labels asociados
[ ] ¿Hay nuevas imágenes? → Alt text apropiado
[ ] ¿Hay nuevo color? → Contraste verificado
[ ] ¿Hay nueva UI interactiva? → Accesible por teclado
[ ] ¿Hay alertas/mensajes? → Anunciados con aria-live
[ ] ¿Hay modales nuevos? → Focus trap + return focus
```
