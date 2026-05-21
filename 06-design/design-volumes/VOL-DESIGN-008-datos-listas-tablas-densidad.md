# VOL-DESIGN-008 — Datos: listas, tablas y densidad

**Relacionado:** VOL-DESIGN-001, `../../03-web-development/19-enterprise-dashboards-advanced-manual.md` (si aplica), templates de tabla en `04-ui-components`

---

## 1. Objetivo

Presentar **muchas filas o celdas** sin fatiga visual y sin romper mobile.

---

## 2. Lista vs tabla

| Situación | Preferencia |
|-----------|----------------|
| ≤ 3–4 campos por ítem, acciones por fila | **Cards** o lista con layout grid |
| ordenar/filtrar/comparar columnas | **Tabla** semántica `<table>` |
| datos homogéneos en móvil | **Card apilada** generada desde mismos datos (responsive pattern) |

---

## 3. Tablas densas

- **`thead` sticky** con `position: sticky; top: var(--header)` para cabeceras.  
- **Zebra sutil** o líneas `border-b` consistentes.  
- **Números:** alineación a la derecha o tabular-nums (`font-variant-numeric: tabular-nums`).  
- **Overflow:** contenedor `overflow-x-auto` + **no** truncar la única columna identificadora sin tooltip accesible.

---

## 4. Estados de fila

- Selección: checkbox en primera columna + `aria-selected` en fila si aplica.  
- Hover vs seleccionado: diferencia clara.  
- Fila expandible: botón “ver detalle” con `aria-expanded` en la celda correcta.

---

## 5. Vacío y carga

- Tabla vacía: fila única con mensaje + CTA “importar” / “crear”.  
- Skeleton de filas con misma altura que fila real.

---

## 6. Checklist

- [ ] Cabeceras asociadas con `scope` o equivalente en componentes.  
- [ ] No solo color para fila de error.  
- [ ] Virtualización si > ~100 filas DOM visibles (delegar a librería del stack).

Siguiente: **VOL-DESIGN-009** (inmersión CSS + puente motion).
