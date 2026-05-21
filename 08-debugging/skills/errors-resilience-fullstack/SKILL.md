# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\errors-resilience-fullstack\SKILL.md

---

---
name: errors-resilience-fullstack
description: >-
  Standardizes error handling end-to-end: HTTP status and JSON error contracts,
  stable machine codes, mapping validation to client messages, logging without
  leaking secrets or stack traces, React and Next error boundaries and error.tsx,
  form and field errors with accessibility, retries and idempotency on failures,
  payment and webhook error paths, and observability hooks. Use when the user
  mentions errors, error handling, try catch, boundaries, error.tsx, toast errors,
  API errors, 4xx 5xx, resilience, retry, dead letter, or user-facing failure.
---

# Errores y resiliencia (fullstack) â€” guÃ­a unificada

## CuÃ¡ndo aplicar

Siempre que se implementen rutas API, server actions, formularios, llamadas a terceros (Stripe, email, storage), o UI que muestre fallos. Complementa (no sustituye) `backend-api-solid`, `fullstack-next-prisma`, `frontend-ui-motion-2026`, `observability-sre-production`, `ecommerce-stripe-stores`.

## Principios (orden de prioridad)

1. **El usuario ve** causa aproximada + siguiente acciÃ³n posible (no â€œError 500â€).
2. **El cliente recibe** estructura JSON estable con `code` mÃ¡quina estable (para i18n y soporte).
3. **El servidor registra** contexto diagnÃ³stico (requestId, ruta, cÃ³digo interno) sin PII ni secretos ni stack completo en logs de aplicaciÃ³n en prod.
4. **Los terceros** se tratan como fallibles: timeout, retry solo donde sea idempotente, circuito degradado documentado.

## Contrato JSON recomendado (adaptar nombres al repo)

```json
{
  "error": {
    "code": "ORDER_NOT_FOUND",
    "message": "No encontramos ese pedido.",
    "requestId": "uuid-opcional"
  }
}
```

- `code`: enum/string estable; mismo significado en todas las rutas.
- `message`: humano por defecto en un idioma; si hay i18n, `code` manda y el cliente traduce.
- `details`: solo en 400 de validaciÃ³n, array de `{ "path": "email", "message": "â€¦" }` sin datos sensibles.

## HTTP â€” reglas de asignaciÃ³n

| SituaciÃ³n | CÃ³digo |
|-----------|--------|
| Body JSON invÃ¡lido | 400 |
| ValidaciÃ³n Zod / input | 400 |
| No autenticado | 401 |
| Autenticado, prohibido (incl. IDOR disimulado) | 403 o 404 segÃºn polÃ­tica del proyecto |
| Recurso inexistente (pÃºblico) | 404 |
| Conflicto de negocio (email duplicado) | 409 |
| Rate limit | 429 + `Retry-After` si aplica |
| Error interno no clasificado | 500 + mensaje genÃ©rico al cliente |

**Nunca** usar 500 para error de validaciÃ³n del cliente.

## LÃ­mite entre 403 y 404 (IDOR)

Elegir **una** polÃ­tica por proyecto y ser consistente:

- **403**: â€œno tienes permisoâ€ sin revelar si el id existe.
- **404**: unificar â€œno encontradoâ€ para no filtrar existencia de recursos privados.

## Server Actions y Route Handlers (Next)

- Misma forma de error JSON que en `route.ts` para que el cliente comparta parser.
- En errores esperados de negocio, **no** lanzar `Error` genÃ©rica si el framework la traduce a 500; devolver objeto de error controlado o usar utilidad del proyecto.

## `error.tsx` y boundaries (React / Next)

- `app/.../error.tsx`: UI de recuperaciÃ³n (â€œReintentarâ€, enlace a inicio); `reset()` si el patrÃ³n del proyecto lo usa.
- Error Boundary en Ã¡rboles que llaman a librerÃ­as inestables: fallback UI + log.
- No capturar errores para **tragÃ¡rselos** sin log.

## Formularios

- Errores de campo: asociados con `aria-describedby`; resumen de formulario arriba con enlace a primer campo invÃ¡lido.
- Errores de servidor tras submit: conservar valores que el usuario ya escribiÃ³ (salvo campos sensibles).

## Terceros (fetch)

- Timeout explÃ­cito; error de red vs 4xx/5xx del proveedor distinguibles en logs.
- Reintentos: solo si la operaciÃ³n es idempotente o hay deduplicaciÃ³n (pagos: **no** reintentar ciegamente el mismo intent sin clave de idempotencia).

## Stripe / pagos

- Mapear `card_declined`, `expired_card`, etc. a copy y acciÃ³n (otro mÃ©todo, revisar banco).
- Webhook: distinciÃ³n entre error transitorio (reintento Stripe) vs bug (fix antes de 2xx).

## Logging

- Incluir `code` interno estable (`CHECKOUT_STRIPE_TIMEOUT`), no solo `e.message`.
- Adjuntar `requestId` en cadena de handlers.

## DefiniciÃ³n de hecho (DoD) errores

- [ ] Todos los caminos de fallo del feature tienen respuesta HTTP o UI explÃ­cita.
- [ ] NingÃºn stack trace ni detalle de DB en respuesta cliente en prod.
- [ ] CÃ³digos `error.code` documentados o alineados a catÃ¡logo existente.
- [ ] Caso de validaciÃ³n â‰  500 verificado.

## Modelos con poco contexto

Leer **solo** este `SKILL.md` hasta la secciÃ³n DoD; abrir `reference.md` solo si la tarea toca Stripe, i18n de errores o colas.

## Referencia larga

Tablas de cÃ³digos, patrones TypeScript `unknown`, colas DLQ, copy: [reference.md](reference.md).

## VolÃºmenes (desglose sin tocar el lÃ­mite de `SKILL.md`)

CapÃ­tulos **VOL-001** â€¦ **VOL-007** en `compendio-maestro/volumenes/` (ver [INDICE-VOLUMENES.md](../compendio-maestro/volumenes/INDICE-VOLUMENES.md)).

