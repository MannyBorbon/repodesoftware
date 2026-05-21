# 13 — Design System Patterns and Handoff

## Objetivo

Convertir decisiones visuales en entregables implementables sin ambiguedad.

## Patrones base

- Layout: 4px grid, max-width por breakpoint y jerarquia clara.
- Tipografia: maximo 3 tamanos por pantalla.
- Color: paleta semantica (`primary`, `success`, `warning`, `error`).
- Estados obligatorios: loading, empty, error, success.
- Accesibilidad: foco visible, labels claros y contraste AA.

## Checklist de handoff ejecutable

- [x] Mapa de componentes por pantalla.
- [x] Tokens de color/spacing/typography definidos.
- [x] Estados y variantes de cada componente.
- [x] Criterios responsive mobile/tablet/desktop.
- [x] Reglas de accesibilidad y navegacion por teclado.

## Template snippet (copiar por feature)

```md
### UI Handoff Card
- Feature: <name>
- Pantallas: <list>
- Componentes: <list>
- Tokens usados: <token list>
- Estados: loading|empty|error|success
- A11y checks: focus, labels, contrast, keyboard
- QA visual owner: <name>
- Fecha UTC: <yyyy-mm-ddThh:mm:ssZ>
```

## Enlaces operativos

- Pipeline de diseno: [`05-design-mockup-pipeline.md`](./05-design-mockup-pipeline.md)
- Trazabilidad final: [`17-final-traceability-matrix.md`](./17-final-traceability-matrix.md)
