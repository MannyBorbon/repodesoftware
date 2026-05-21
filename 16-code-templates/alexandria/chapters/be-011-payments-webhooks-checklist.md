---
id: BE-011
title: Pagos y webhooks — checklist de seguridad (Stripe u otro PSP)
tags:
  - domain:payments
  - pattern:webhook
  - risk:fraud
related:
  - ../01-auth-system.md
  - ../SECURITY-SNIPPETS.md
  - be-010-rate-limit-next-app-router.md
stack: Node.js / Next.js route handlers + TypeScript
risk: payment
verification: schemas/CHAPTER-DOD-CHECKLIST.md#dod-be-errors
chapter_schema_version: 0.1.0
difficulty: high
time_to_apply_minutes: 120
---

# BE-011 — Pagos y webhooks (checklist)

## Resumen ejecutable

Antes de tocar **PaymentIntent**, **Checkout** o **webhooks**, alinear verificación de firma, idempotencia y límites de tasa. Este capítulo **no** sustituye documentación oficial del PSP ni revisión humana.

## Objetivo y alcance

- Lista de verificación para diseñar endpoints de webhook y rutas de confirmación de pago.
- Sin credenciales ni payloads de exploit; enlaces solo a docs públicas del proveedor.

## Cuándo no usar este patrón

- Necesitas certificación PCI o contrato legal: involucra humano especializado.

## Precondiciones

- Variables de entorno para **secretos** fuera del repo (`STRIPE_WEBHOOK_SECRET`, etc.).
- Leer [`AI-REASONING-ARCHITECT.md`](../AI-REASONING-ARCHITECT.md) si aplica la tabla de **Disparadores REASONING** en `CONTRIBUTING.md`.

## Implementación (checklist)

1. **Firma:** validar cabecera/signature del PSP antes de parsear cuerpo; rechazar con 400 si falla.
2. **Idempotencia:** clave estable por evento (`event.id` de Stripe) almacenada o vista única en BD.
3. **Replay:** ventana de tiempo o nonce si el PSP lo documenta.
4. **Límites:** aplicar **BE-010** en rutas públicas de webhook si hay riesgo de abuso.
5. **Logs:** nunca registrar secretos ni PAN; truncar IDs sensibles.

## Postcondiciones

- Tabla de códigos HTTP documentada (200/400/401/409/429) sin filtrar stack al cliente.

## Validación, errores y logging

- Casos: firma inválida, evento duplicado, tipo de evento no soportado (ack 200 + log interno o 202 según política acordada).

## Seguridad y cumplimiento

- CSRF: webhooks no usan cookies de sesión del usuario; no mezclar sesión usuario con verificación HMAC.
- OWASP: enlazar `05-security/` del repo de conocimiento para vectores comunes.

## Accesibilidad, i18n y motion

N/A — backend.

## Rendimiento y CWV

N/A.

## API: límites, idempotencia, versionado, paginación, caché

- Ver **BE-010** para 429 en superficie pública.
- Versionar ruta `/api/v1/webhooks/...` si hay clientes externos.

## Datos, retención, multi-tenant

- Persistir solo datos mínimos del evento; política de retención documentada.

## Transacciones, sagas, concurrencia

- Procesar webhook y actualizar pedido en **transacción** o cola outbox; documentar elección.

## HTTP saliente y resiliencia

- Llamadas al API del PSP con timeout y backoff; no bloquear el ack del webhook más de lo que permite el proveedor.

## Observabilidad

- Métricas: `webhook_signature_fail_total`, `webhook_duplicate_total` (sin PII).

## Variables de entorno

| Variable | Uso |
|----------|-----|
| `*_WEBHOOK_SECRET` | Verificación firma |
| `*_API_KEY` | Solo servidor; nunca en cliente |

## Compatibilidad

- Runtime acordado con el despliegue (Node 20 LTS recomendado).

## Micro-detalle / tríadas

- Diferenciar **modo test** vs **live** por claves distintas, nunca por un flag en query pública.

## Fallos conocidos y límites

- Cambios de API del PSP: suscribirse a changelog del proveedor; este repo no versiona terceros.

## Referencias cruzadas

- [`../01-auth-system.md`](../01-auth-system.md) — límites de sesión si el flujo mezcla usuario logueado + pago.
- [`../SECURITY-SNIPPETS.md`](../SECURITY-SNIPPETS.md) — patrones prohibidos en snippets.

## Verificación reproducible

1. Simular payload firmado en entorno de prueba del PSP.
2. Reenviar el mismo `event.id` y comprobar idempotencia (409 o no-op documentado).
3. Ejecutar `check-alexandria.ps1` sin secretos en archivos.

DoD: [`../schemas/CHAPTER-DOD-CHECKLIST.md#dod-be-errors`](../schemas/CHAPTER-DOD-CHECKLIST.md#dod-be-errors)

## Apéndice verbatim / snippet

N/A — usar SDK oficial del PSP en el repo de aplicación.
