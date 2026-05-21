# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-006-errores-stripe-webhooks-pagos.md

---

# VOL-006 â€” Stripe: errores de pago y webhooks

**Skills:** `errors-resilience-fullstack`, `ecommerce-stripe-stores`, `backend-api-solid`

## Objetivo

Mapear fallos de Stripe a **copy** y **cÃ³digos** sin filtrar payloads ni reintentar mal.

## PaymentIntent / Checkout

- CÃ³digos `card_declined`, `expired_card`, `incorrect_cvc`, etc. â†’ tabla interna `stripeCode â†’ error.code + message`.
- Nunca mostrar objeto `last_payment_error` completo al usuario.

## Webhook

- Firma invÃ¡lida: responder segÃºn polÃ­tica (400) y **log** sin body completo.
- Duplicado `event.id`: 200 rÃ¡pido + no-op idempotente.
- Error transitorio DB: 5xx para reintento Stripe; error lÃ³gico: arreglar antes de ack si polÃ­tica lo exige.

## Carrito tras fallo

- No vaciar sin confirmaciÃ³n explÃ­cita de negocio.

## Checklist

- [ ] Tabla de mapeo Stripe documentada en cÃ³digo o README interno.
- [ ] Tests con tarjetas de prueba por cÃ³digo de error.

## Anti-patrones

- `console.log(JSON.stringify(event))` en prod.
- Reintentar cobro duplicado sin `Idempotency-Key`.

## Cruce

- Vol **005** (timeouts), **037** (checkout UX).

