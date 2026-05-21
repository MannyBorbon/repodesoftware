# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-007-errores-colas-workers-dlq.md

---

# VOL-007 â€” Colas, workers, DLQ y errores

**Skills:** `errors-resilience-fullstack`, `backend-api-solid`, `observability-sre-production`

## Objetivo

Jobs **at-least-once** sin bucles infinitos ni pÃ©rdida silenciosa de mensajes.

## Reintentos

- Backoff exponencial; `maxAttempts`.
- Clasificar **transitorio** (red, 5xx) vs **permanente** (validaciÃ³n, bug).

## DLQ (dead letter)

- Tras agotar intentos: mover a cola muerta con **payload mÃ­nimo** + razÃ³n + `jobId`.
- Alerta si DLQ crece mÃ¡s de umbral.

## Idempotencia de job

- `jobId` o dedupe natural (ej. `stripe_event_id`).
- Marcar `processing`/`completed` en tabla antes de efectos secundarios irreversibles.

## Checklist

- [ ] Mismo mensaje procesado dos veces no duplica efectos (dinero, stock).
- [ ] MÃ©trica `job_failed_total` por tipo.

## Anti-patrones

- `catch { /* ignore */ }` en worker.
- Reintentar infinito en poison message.

## Cruce

- Vol **034** (mÃ©tricas), **028** (locks DB en job).

