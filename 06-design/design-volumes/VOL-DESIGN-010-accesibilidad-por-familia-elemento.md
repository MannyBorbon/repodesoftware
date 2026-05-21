# VOL-DESIGN-010 — Accesibilidad por familia de elemento

**Relacionado:** `../../checklists/accessibility`, skill `accessibility-wcag-engineering`, VOL-DESIGN-005 y 007

---

## 1. Objetivo

Checklist **dirigida por tipo** de pieza, para no olvidar foco, nombre y contraste cuando creas “cualquier” UI.

---

## 2. Texto y jerarquía

- [ ] Un `h1` por página/vista principal.  
- [ ] Orden de headings lógico.  
- [ ] Contraste **AA** cuerpo; **AA** grande si aplica ratio relajado.  
- [ ] No texto esencial solo en imagen.

---

## 3. Botones y enlaces

- [ ] `button` para acciones en página; `a href` para navegación real.  
- [ ] Nombre accesible visible o `aria-label` si es icon-only.  
- [ ] `disabled` + explicación si el usuario debe “saber por qué” (texto cercano).

---

## 4. Formularios

- [ ] Cada input con label asociado (`htmlFor` / `id`).  
- [ ] Errores en texto + `aria-describedby` / `aria-invalid`.  
- [ ] Agrupación `fieldset`/`legend` cuando hay grupos lógicos.

---

## 5. Modales, drawers, menús

- [ ] Foco atrapado o manejado; Escape cierra.  
- [ ] Foco restaurado al cerrar.  
- [ ] Rol y etiqueta (`dialog`, `aria-modal` según patrón).

---

## 6. Listas, tabs, acordeones

- [ ] Teclado: flechas donde el patrón ARIA lo exige.  
- [ ] `aria-selected`, `aria-expanded` actualizados con el estado real.

---

## 7. Imagen y media

- [ ] `alt` correcto o decorativo vacío.  
- [ ] Video: subtítulos si hay audio hablado; controles accesibles.

---

## 8. Motion

- [ ] `prefers-reduced-motion` respeta contenido y orientación.  
- [ ] Nada parpadea por encima de umbrales de epilepsia (evitar flashes 3+ Hz).

---

## 9. Tablas

- [ ] `th` con `scope="col"`/`row` o headers explícitos en tablas complejas.

---

Volver al método cuando la pieza es híbrida: **VOL-DESIGN-000**.
