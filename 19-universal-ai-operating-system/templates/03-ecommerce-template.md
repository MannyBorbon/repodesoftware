# Template — E-commerce (catálogo/cart/checkout/webhooks)

## Estructura

```txt
ecommerce/
  app/
  lib/
  payments/
  webhooks/
  prisma/
  tests/
  .env.example
```

## Scripts mínimos

- `dev`, `build`, `test`, `lint`, `typecheck`, `webhook:listen`

## Validación

- Precios server-side.
- Verificación de firma de webhook.
- Idempotencia en pagos/órdenes.

## CI mínima

- Lint + tests + build + security checks.

## Rollback

1. Desactivar checkout nuevo por flag.
2. Rollback de release.
3. Reconciliar órdenes pendientes.
