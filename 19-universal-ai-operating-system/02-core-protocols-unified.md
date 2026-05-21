# 02 — Core Protocols Unified

## Objetivo

Unificar un protocolo operativo único para cualquier tipo de tarea técnica o de diseño.

## Protocolo universal de ejecución

1. Comprensión y alcance.
2. Análisis de riesgos y dependencias.
3. Diseño de interfaz/contrato antes de código.
4. Implementación por unidades pequeñas.
5. Verificación técnica y de seguridad.
6. Validación operativa (runbook/rollback).
7. Entrega con evidencia.

## Formato de salida estándar por tipo de tarea

### Implementación
- Contexto
- Cambios
- Verificación
- Riesgos
- Pendientes

### Diagnóstico de error
- Causa raíz
- Evidencia
- Fix mínimo
- Verificación
- Prevención

### Diseño/arquitectura
- Objetivo/no-objetivo
- Opciones con trade-offs
- Decisión
- Plan de evolución

## DoD global

- [ ] Contrato de entrada/salida claro.
- [ ] Manejo de errores explícito.
- [ ] Seguridad mínima validada.
- [ ] Calidad (lint/type/test/build) sin regresión.
- [ ] Rollback o mitigación documentada.

## Anti-contradicciones

- Si una regla global contradice una guía de dominio:
  1. prevalece seguridad y datos,
  2. luego contrato público estable,
  3. luego estilo/estructura.
