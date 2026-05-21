---
id: FE-010
title: Foco visible y teclado en formularios (React)
tags:
  - stack:react
  - a11y:keyboard
  - pattern:form
related:
  - ../05-ui-components.md
  - ../schemas/CHAPTER-DOD-CHECKLIST.md
stack: React 18 + Tailwind (o CSS modular)
risk: none
verification: schemas/CHAPTER-DOD-CHECKLIST.md#dod-a11y
chapter_schema_version: 0.1.0
difficulty: low
time_to_apply_minutes: 45
---

# FE-010 — Foco visible y teclado en formularios

## Resumen ejecutable

Garantizar que controles de formulario tengan **estilos de foco** perceptibles (no solo `outline-none`) y orden de tabulación lógico, alineado a WCAG 2.2 como objetivo.

## Objetivo y alcance

- Inputs, botones y mensajes de error enlazados con `aria-*` mínimos.
- No sustituye auditoría completa de accesibilidad.

## Cuándo no usar este patrón

- Formularios nativos de plataforma (iOS/Android) fuera de React web.

## Precondiciones

- Design tokens o clases utilitarias disponibles para `:focus-visible`.

## Implementación

1. Reemplazar `outline-none` sin sustituto por `:focus-visible:ring-2` (Tailwind) o equivalente.
2. Agrupar campos con `fieldset`/`legend` cuando haya secciones.
3. Asociar errores con `aria-describedby` apuntando al `id` del texto de error.

## Postcondiciones

- Navegación solo teclado: todos los controles alcanzables sin trampa de foco.

## Validación, errores y logging

- Probar con Tab/Shift+Tab; verificar que el foco no desaparezca.
- Errores de validación: role="alert" o `aria-live="polite"` según severidad.

## Seguridad y cumplimiento

N/A — UI sin datos sensibles en ejemplos.

## Accesibilidad, i18n y motion

- Contraste foco vs fondo ≥ 3:1 recomendado.
- `prefers-reduced-motion`: evitar animaciones de shake agresivas en error.

## Rendimiento y CWV

N/A — impacto marginal.

## API: límites, idempotencia, versionado, paginación, caché

N/A.

## Datos, retención, multi-tenant

N/A.

## Transacciones, sagas, concurrencia

N/A.

## HTTP saliente y resiliencia

N/A.

## Observabilidad

N/A.

## Variables de entorno

N/A.

## Compatibilidad

- Chrome, Firefox, Safari recientes; verificar `:focus-visible`.

## Micro-detalle / tríadas

- `focus` vs `focus-visible`: preferir `focus-visible` para no mostrar anillo en click de ratón cuando no aporte.

## Fallos conocidos y límites

- Componentes de terceros opacos al DOM pueden requerir `forwardRef` o API del proveedor.

## Referencias cruzadas

- [`../05-ui-components.md`](../05-ui-components.md).
- DoD a11y: [`../schemas/CHAPTER-DOD-CHECKLIST.md#dod-a11y`](../schemas/CHAPTER-DOD-CHECKLIST.md#dod-a11y).

## Verificación reproducible

1. Desactivar ratón; recorrer formulario con teclado.
2. Activar “Show focus” en DevTools (si disponible) o inspeccionar clases `:focus-visible`.
3. Forzar error de validación y verificar anuncio a lector de pantalla (VoiceOver/NVDA breve).

## Apéndice verbatim / snippet

N/A.
