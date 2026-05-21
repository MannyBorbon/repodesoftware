---
id: FS-010
title: Flujo feliz cliente → route handler → respuesta JSON (Next.js)
tags:
  - stack:next
  - pattern:fullstack
  - domain:api
related:
  - ../01-nextjs-project-structure.md
  - ../02-crud-completo.md
stack: Next.js 14 App Router + TypeScript
risk: none
verification: schemas/CHAPTER-DOD-CHECKLIST.md#dod-validacion
chapter_schema_version: 0.1.0
difficulty: medium
time_to_apply_minutes: 60
---

# FS-010 — Flujo feliz cliente → API route (Next.js)

## Resumen ejecutable

Describir el camino mínimo: componente cliente (`"use client"`) que llama a `fetch('/api/...')`, **route handler** que valida entrada con Zod (o equivalente) y responde JSON con códigos HTTP explícitos.

## Objetivo y alcance

- Un flujo de lectura/escritura trivial (p. ej. eco o creación mock) sin persistencia real.
- Sirve como plantilla mental antes de conectar Prisma/DB.

## Cuándo no usar este patrón

- Necesitas Server Actions exclusivamente y no quieres exponer `/api`.

## Precondiciones

- Ruta `app/api/demo/route.ts` y página o componente cliente en el mismo proyecto de ejemplo.

## Implementación

1. Handler: validar body JSON; errores → 400 con `{ error: { code, message } }`.
2. Cliente: `fetch` con `method: 'POST'`, `headers: { 'Content-Type': 'application/json' }`, manejo de no-OK leyendo `response.json()`.

## Postcondiciones

- Estado UI: loading / success / error mínimos.

## Validación, errores y logging

- Tests manuales: payload válido e inválido.
- Logs en servidor sin volcar body completo en prod.

## Seguridad y cumplimiento

- Sanitizar/validar todo input; no reflejar HTML del usuario sin escape.
- CORS: si consumo cross-origin, documentar política; mismo origen por defecto en Next.

## Accesibilidad, i18n y motion

- UI: estados de error visibles y anunciados (`aria-live` en contenedor de error).

## Rendimiento y CWV

- Evitar waterfalls: no bloquear render inicial innecesariamente.

## API: límites, idempotencia, versionado, paginación, caché

- Añadir nota de enlace a **BE-010** si la ruta es pública y abusable.

## Datos, retención, multi-tenant

N/A — mock.

## Transacciones, sagas, concurrencia

N/A.

## HTTP saliente y resiliencia

- `fetch` con `signal`/`AbortController` opcional para cancelar en unmount.

## Observabilidad

- Correlación simple: header `x-request-id` generado en handler y devuelto al cliente.

## Variables de entorno

| Variable | Uso |
|----------|-----|
| `DEMO_API_ENABLED` | `true` solo en dev si se desea feature flag |

## Compatibilidad

- Next 14 App Router documentado.

## Micro-detalle / tríadas

- `cache: 'no-store'` en `fetch` cuando la respuesta no deba cachearse.

## Fallos conocidos y límites

- Mock no sustituye contratos de error compartidos con mobile app nativa.

## Referencias cruzadas

- [`../01-nextjs-project-structure.md`](../01-nextjs-project-structure.md)
- [`../02-crud-completo.md`](../02-crud-completo.md)

## Verificación reproducible

1. `next dev`.
2. Enviar POST válido → 200 y JSON esperado.
3. Enviar POST inválido → 400 y cuerpo de error estable.

DoD: [`../schemas/CHAPTER-DOD-CHECKLIST.md#dod-validacion`](../schemas/CHAPTER-DOD-CHECKLIST.md#dod-validacion)

## Apéndice verbatim / snippet

N/A.
