# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\ecommerce-stripe-stores\SKILL.md

---

---
name: ecommerce-stripe-stores
description: >-
  Implements ecommerce flows: catalog, cart, checkout, Stripe Checkout or
  PaymentIntents, customer portal hooks, taxes/shipping placeholders, inventory
  rules, and secure webhooks with verification, idempotency, and reconciliation.
  Use for shop, store, checkout, Stripe, subscriptions, invoices, refunds, or
  marketplace payouts.
---

# Ecommerce y Stripe â€” proceso sin ambigÃ¼edad

## CuÃ¡ndo aplicar

CatÃ¡logo, carrito, checkout, webhooks de pago, suscripciones, facturas, reembolsos, comisiones marketplace, sincronizaciÃ³n de estado de orden.

## Fase 1 â€” Modelo de datos mÃ­nimo

Definir o respetar entidades existentes:

- `Product`, `Price` (o variantes), `Cart`/`LineItem`, `Order`, `Payment`/`ChargeRef`, `Customer` (Stripe ID), `WebhookEvent` (dedupe).

Invariantes:

- Precio final **servidor**; nunca confiar en total del cliente.
- Stock: decidir entre reserva al iniciar pago vs deducciÃ³n al webhook `payment_intent.succeeded` (documentar elecciÃ³n).

## Fase 2 â€” Checkout

- Preferir **Stripe Checkout** o **Elements** segÃºn complejidad y lo ya usado en el proyecto.
- Montos en **enteros menor unidad** (cÃ©ntimos) en servidor; cuidado con floats.
- Metadata en Session/Intent: `orderId` interno para reconciliaciÃ³n.

## Fase 3 â€” Webhooks

Orden estricto:

1. Leer raw body para verificaciÃ³n de firma (framework debe exponer raw, no JSON parseado primero).
2. Verificar firma con `STRIPE_WEBHOOK_SECRET` correcto (test vs live).
3. Parsear evento; **buscar idempotencia** por `event.id` (o diseÃ±o equivalente).
4. Aplicar transiciÃ³n de estado en **transacciÃ³n** donde haya mÃºltiples escrituras.
5. Responder 2xx solo tras persistencia exitosa.

Errores:

- 4xx si firma invÃ¡lida (Stripe reintentarÃ¡ segÃºn tipo; configurar dashboard).
- 5xx solo para fallos transitorios conocidos; evitar 5xx por bug lÃ³gico repetible sin fix.

## Fase 4 â€” UI / UX

- Carrito persistente (sesiÃ³n o cuenta).
- Errores de pago con reintento; no vaciar carrito sin confirmaciÃ³n segÃºn polÃ­tica de negocio.
- Emails o notificaciones: disparar desde estado confirmado por webhook, no solo desde cliente.

## Fase 5 â€” Seguridad y cumplimiento

- No almacenar PAN/CVV; usar Stripe para superficie de tarjeta.
- Logs sin payload completo de pagos; enmascarar identificadores si se loguean.
- Roles admin para reembolsos con auditorÃ­a si el producto lo requiere.

## Checklist

- [ ] Totales y descuentos calculados servidor-side.
- [ ] Webhook firmado + idempotente.
- [ ] Estados de orden documentados (diagrama o tabla).
- [ ] ConciliaciÃ³n: quÃ© pasa si usuario cierra pestaÃ±a tras pagar.
- [ ] Tests o script manual de evento de prueba Stripe CLI documentado.

## Suscripciones (si aplica)

- Escuchar `customer.subscription.updated`, `deleted`, `invoice.paid` segÃºn modelo de negocio.
- Sincronizar `current_period_end` en BD para gating de features.
- Manejar `past_due` con UX que no bloquee inmediatamente sin polÃ­tica definida.

## Reembolsos y disputas

- Actualizar estado de orden y stock segÃºn reglas de negocio (Â¿devolver inventario?).
- No asumir resultado de dispute hasta webhook correspondiente.

## Marketplace / split payments

- Declarar modelo de ledger (quiÃ©n cobra, comisiones, retenciones); usar Connect solo si el proyecto ya estÃ¡ preparado para onboarding KYC.

## DefiniciÃ³n de hecho (DoD) ecommerce

- [ ] Flujo de pago de prueba documentado (test cards).
- [ ] Lista de variables de entorno Stripe test/live separadas mentalmente; nunca mezclar secrets en mismo deploy sin feature flag claro.

## Referencia

Tabla de eventos comunes, idempotencia, pruebas: [reference.md](reference.md).

