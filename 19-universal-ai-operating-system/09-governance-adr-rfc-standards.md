# 09 — Governance Framework (ADR/RFC/Deprecation)

## Objetivo

Evitar regresiones semánticas y contradicciones mediante gobernanza técnica formal.

## Artefactos obligatorios

- ADR para decisiones arquitectónicas críticas.
- RFC para cambios transversales o de alto impacto.
- Changelog estructurado por versión.
- Política de deprecación con ventana y migración.

## Flujo de decisión

1. Propuesta (problema, opciones, decisión).
2. Revisión técnica y de seguridad.
3. Aprobación con responsables.
4. Implementación + evidencia.
5. Post-validación y cierre.

## Integridad documental

- Cada tema tiene un source-of-truth explícito.
- Si aparece duplicidad, el archivo más nuevo no reemplaza sin mapear migración.
- Toda guía superseded debe apuntar a la guía vigente.

## Politica de evidencia y source of truth

- Toda decision ADR/RFC cerrada debe enlazar evidencia operativa (PR, CI, release note).
- Toda evidencia debe incluir owner, fecha UTC y estado (`draft|approved|closed`).
- El source-of-truth por dominio se mantiene en un unico archivo vigente con historial.
- Si se reemplaza una guia, el archivo antiguo queda marcado `superseded` con enlace al nuevo.

Template operativo: [`16-governance-evidence-and-source-of-truth.md`](./16-governance-evidence-and-source-of-truth.md)

## Checklist anti-regresión documental

- [x] No hay contradicción con reglas globales.
- [x] Changelog actualizado.
- [x] Deprecaciones publicadas con fecha límite.
