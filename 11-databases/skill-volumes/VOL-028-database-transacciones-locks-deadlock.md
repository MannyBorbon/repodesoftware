# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-028-database-transacciones-locks-deadlock.md

---

# VOL-028 â€” Transacciones, locks, deadlocks

**Skills:** `database-postgresql-design-ops`

## Transacciones

- Cortas; sin HTTP dentro.
- Nivel de aislamiento default; subir solo con evidencia.

## Locks

- `FOR UPDATE` con timeout donde aplique.
- Orden fijo de bloqueo de tablas en transacciones multi-tabla para evitar deadlock.

## Deadlock

- Reintentar solo operaciones idempotentes si el driver lo permite; si no, fallar claro.

## Checklist

- [ ] Operaciones concurrentes en la misma fila modeladas (stock, saldo).

## Anti-patrones

- TransacciÃ³n abierta durante await a Stripe.

## Cruce

- Vol **007** (jobs), **037** (inventario).

