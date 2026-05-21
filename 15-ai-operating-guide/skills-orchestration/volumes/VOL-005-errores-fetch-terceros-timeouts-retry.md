# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-005-errores-fetch-terceros-timeouts-retry.md

---

# VOL-005 â€” fetch a terceros: timeouts, retries, errores

**Skills:** `errors-resilience-fullstack`, `backend-api-solid`

## Objetivo

Clasificar fallos de red vs HTTP del proveedor y **no** reintentar mutaciones no idempotentes sin clave.

## Timeouts

- Constante por familia (Stripe, email, storage).
- `AbortController` con `clearTimeout` en finally.

## ClasificaciÃ³n

| SÃ­ntoma | AcciÃ³n |
|---------|--------|
| Abort / network | Log `OUTBOUND_TIMEOUT` o `OUTBOUND_NETWORK`; 502/503 al cliente segÃºn polÃ­tica |
| 429 proveedor | Respetar `Retry-After` |
| 5xx proveedor | Reintento limitado solo si idempotente (GET, o POST con idempotency key) |

## Circuit breaker (opcional)

- Tras N fallos seguidos: fallar rÃ¡pido y degradar feature (flag).

## Respuesta al cliente

- No propagar cuerpo crudo del proveedor (puede contener datos internos).
- Mapear a `code` estable (`PAYMENT_PROVIDER_UNAVAILABLE`).

## Checklist

- [ ] Cada nuevo cliente HTTP tiene timeout.
- [ ] Logs incluyen `durationMs`, `provider`, `httpStatus` (no body completo).

## Anti-patrones

- Reintentar 10 veces POST de cobro sin idempotencia.
- Loguear API key en URL de error.

## Cruce

- Vol **006** (Stripe), **034** (mÃ©tricas latencia saliente).

