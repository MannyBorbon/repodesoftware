# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-026-backend-rate-limit-idempotencia-webhooks.md

---

# VOL-026 â€” Rate limit, idempotencia, webhooks genÃ©ricos

**Skills:** `backend-api-solid`

## Rate limit

- Auth endpoints, creaciÃ³n masiva, endpoints pÃºblicos calientes.
- Respuesta 429 con ventana clara si el middleware lo soporta.

## Idempotencia

- Header `Idempotency-Key` en POST crÃ­ticos; tabla de dedupe.
- Misma clave â†’ misma respuesta lÃ³gica o no-op seguro.

## Webhooks genÃ©ricos

- Firma HMAC o esquema del proveedor.
- Raw body para verificaciÃ³n.

## Checklist

- [ ] Replay del mismo evento no duplica efectos.

## Anti-patrones

- 200 OK antes de persistir estado crÃ­tico.

## Cruce

- Vol **006** (Stripe), **007** (colas).

