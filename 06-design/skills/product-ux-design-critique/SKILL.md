# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\product-ux-design-critique\SKILL.md

---

---
name: product-ux-design-critique
description: >-
  Applies expert product and UX methods: jobs-to-be-done, personas, journey
  mapping, IA, severity-ordered critique, microcopy, trust and conversion without
  dark patterns, accessibility, empty and error states, onboarding, checkout, and
  dashboards. Use for UX review, flows, wireframe-level guidance, professional
  polish, or when the user says make it feel premium or fix usability.
---

# Producto y UX (nivel experto) â€” mÃ©todo fijo

## CuÃ¡ndo aplicar

Flujos nuevos o existentes: registro, onboarding, checkout, settings, dashboards densos, landings de confianza, estados vacÃ­os, errores, â€œno se entiendeâ€, â€œse ve baratoâ€.

## Fase 1 â€” Clarificar el trabajo del usuario (JTBD)

Responder explÃ­citamente:

- **Job statement**: â€œCuando ___, quiero ___, para ___.â€
- **Persona primaria** (rol + contexto: dispositivo, interrupciones, prisa).
- **Ã‰xito medible** en comportamiento (ej. completar orden, subir archivo sin soporte).

Si el usuario no dio persona, declarar **SUPUESTO** y seguir.

## Fase 2 â€” Mapa de flujo mÃ­nimo

1. Punto de entrada y expectativa del usuario.
2. Happy path en â‰¤ 7 pasos conceptuales.
3. **Top 3 fallos**: sin permiso, red lenta, validaciÃ³n rechazada, pago rechazado, sesiÃ³n expirada.
4. Para cada fallo: **mensaje**, **acciÃ³n siguiente**, **no culpar al usuario**.

## Fase 3 â€” HeurÃ­sticas (barrido sistemÃ¡tico)

Evaluar en este orden y anotar hallazgos con severidad:

| # | HeurÃ­stica | Pregunta clave |
|---|------------|----------------|
| 1 | Visibilidad de estado | Â¿Sabe el usuario quÃ© pasÃ³ tras su acciÃ³n? |
| 2 | Consistencia | Â¿Mismos tÃ©rminos y patrones que el resto del producto? |
| 3 | Control y libertad | Â¿Puede deshacer / volver / editar sin miedo? |
| 4 | PrevenciÃ³n de error | Â¿Confirma acciones destructivas con contexto? |
| 5 | Reconocer antes que recordar | Â¿Opciones visibles vs comandos ocultos? |
| 6 | Flexibilidad | Â¿Atajos para usuarios frecuentes sin bloquear a novatos? |
| 7 | EstÃ©tica mÃ­nima | Â¿Densidad legible, jerarquÃ­a clara? |
| 8 | Ayuda | Â¿Errores con causa y siguiente paso? |

## Fase 4 â€” Severidad (obligatoria en crÃ­ticas)

- **P0**: bloquea tarea o viola confianza/legal/a11y crÃ­tico.
- **P1**: fricciÃ³n alta o error frecuente sin recuperaciÃ³n clara.
- **P2**: mejora de claridad, velocidad percibida, consistencia.
- **P3**: pulido visual menor.

Cada issue: **problema observable** â†’ **por quÃ© importa** â†’ **cambio concreto** (copy, componente, orden).

## Fase 5 â€” Copy y tono

- Voz: alineada al producto (formal/cercano); no mezclar en misma pantalla sin razÃ³n.
- Microcopy de error: verbo + causa probable + acciÃ³n (â€œRevisa el cÃ³digo postalâ€ vs â€œErrorâ€).
- Ecommerce: totales, impuestos, envÃ­o visibles antes del compromiso; sin sorpresas.

## Ã‰tica y conversiÃ³n

- **Prohibido** sugerir dark patterns: confirmshaming, cargos ocultos, desuscripciÃ³n oscura, falsos contadores de stock, â€œsolo hoyâ€ engaÃ±oso.
- **SÃ­**: pruebas sociales verificables, garantÃ­as claras, polÃ­ticas enlazadas visibles.

## Entregables segÃºn lo pedido

- **Solo crÃ­tica**: lista P0â†’P3 con fixes.
- **RediseÃ±o de flujo**: secciones en orden + estados.
- **UI**: despuÃ©s de flujo aprobado conceptualmente.

## Checklist final

- [ ] Happy path + fallos documentados.
- [ ] Issues con severidad y fix accionable.
- [ ] A11y bÃ¡sico (contraste, foco, lectura con teclado) considerado.
- [ ] Sin dark patterns.

## Entrevistas rÃ¡pidas al diseÃ±o existente (si hay UI)

1. Â¿QuÃ© puede hacer el usuario en 10 segundos sin leer pÃ¡rrafos largos?
2. Â¿DÃ³nde estÃ¡ el â€œsiguiente paso obvioâ€ tras la acciÃ³n principal?
3. Â¿QuÃ© pasa si el usuario vuelve maÃ±ana a mitad de flujo?

## MÃ©tricas de Ã©xito (sugerir al menos una)

- Tasa de abandono en paso X, tiempo a completar tarea, contactos a soporte por confusiÃ³n en copy.

## B2B vs B2C (tono y densidad)

- B2B: densidad controlada, atajos, permisos visibles, auditorÃ­a percibible.
- B2C: fricciÃ³n mÃ­nima en happy path; educaciÃ³n en micro-momentos.

## DefiniciÃ³n de hecho (DoD) UX

- [ ] Cada P0/P1 tiene dueÃ±o sugerido (frontend, backend, copy, legal).
- [ ] Copy propuesto para errores frecuentes del flujo tocado.

## Referencia

Plantilla de informe de UX y patrones de empty state: [reference.md](reference.md).

