# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\ecommerce-stripe-stores\reference.md

---

# Ecommerce / Stripe â€” referencia

## Eventos frecuentes

| Evento | Uso tÃ­pico |
|--------|------------|
| `checkout.session.completed` | Orden pagada vÃ­a Checkout |
| `payment_intent.succeeded` | ConfirmaciÃ³n de pago |
| `payment_intent.payment_failed` | Marcar fallo, notificar |
| `charge.refunded` | Sincronizar reembolso |

Ajustar a la integraciÃ³n real (Checkout vs PaymentElement).

## Idempotencia

Tabla `processed_stripe_events`:

- `id` = `event.id` UNIQUE
- Insertar antes de lÃ³gica pesada o usar transacciÃ³n con constraint unique y capturar conflicto como no-op.

## Pruebas locales

- Stripe CLI forward webhooks a `localhost`.
- Casos: Ã©xito, fallo, reintento duplicado del mismo `event.id`.

## Impuestos y envÃ­o

- Si no hay motor fiscal: mostrar claro â€œestimadoâ€ o delegar a Stripe Tax segÃºn configuraciÃ³n; nunca silenciar incertidumbre legal sin texto.

## Carrito invitado vs autenticado

- Merge al login: estrategia explÃ­cita (preferir server merge para no perder lÃ­neas).
- ExpiraciÃ³n de carrito anÃ³nimo por cookies: documentar TTL.

## Inventario concurrente

- Ãšltima unidad: decidir entre oversell tolerado con compensaciÃ³n vs bloqueo optimista; reflejar en UI (â€œAgotadoâ€ tras refresh).

## PCI y superficie

- Todo lo que toca PAN debe vivir en Stripe.js/Checkout; el servidor solo maneja IDs de Stripe.

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

