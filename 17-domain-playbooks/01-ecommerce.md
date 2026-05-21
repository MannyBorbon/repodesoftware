# Playbook 01 — Ecommerce (B2C/B2B lite)

## 1) Contexto del dominio

Problemas comunes:
- catalogo inconsistente (precio/stock)
- checkout fragil
- reconciliacion de pagos y ordenes
- poca trazabilidad de estados

Objetivo del playbook:
- definir una base segura y operable para tienda online

---

## 2) Casos de uso MVP

1. Navegar catalogo
2. Agregar/quitar productos en carrito
3. Checkout con pago seguro
4. Confirmacion de orden y notificacion
5. Consulta de historial de ordenes

Fuera de MVP (fase posterior):
- promociones complejas, loyalty, multi-bodega, marketplace

---

## 3) Modelo de datos base

Entidades minimas:
- `Product`
- `ProductVariant` (si aplica)
- `Price`
- `Inventory`
- `Cart`
- `CartItem`
- `Order`
- `OrderItem`
- `Payment`
- `WebhookEvent` (dedupe/idempotencia)

Campos recomendados en tablas:
- `created_at`, `updated_at`
- `created_by` (si hay panel admin)
- `deleted_at` para soft delete

Indices minimos:
- FKs
- `product_slug` unique
- `order_number` unique
- `webhook_event_id` unique

---

## 4) Flujos criticos

### 4.1 Checkout (happy path)
1. Cliente confirma carrito
2. Servidor recalcula total (nunca confiar en total cliente)
3. Crea intento de pago
4. Proveedor confirma pago (webhook)
5. Se crea/confirma orden
6. Se descuenta inventario (segun estrategia)
7. Se envia notificacion

### 4.2 Fallos comunes
- Pago rechazado
- Webhook duplicado
- Usuario cierra pestaña tras pagar
- Inventario agotado en carrera

Mitigacion base:
- idempotencia por evento y por intento de pago
- estados de orden explicitos
- reconciliacion webhook vs sesion de usuario

---

## 5) Seguridad minima

- Validacion de input en API y server actions
- AuthN/AuthZ para endpoints privados
- Verificacion de firma de webhook
- Rate limit en login y endpoints sensibles
- No almacenar PAN/CVV
- Secretos solo en env

---

## 6) Estados de orden sugeridos

- `draft`
- `pending_payment`
- `paid`
- `fulfilled`
- `cancelled`
- `refunded`

Regla:
- Transiciones de estado controladas (no saltos invalidos)

---

## 7) Testing minimo por release

- Unit:
  - calculo de totales y descuentos
  - validaciones de carrito
- Integration:
  - creacion de orden + persistencia
  - idempotencia webhook duplicado
- E2E:
  - checkout exitoso
  - pago rechazado con recuperacion

---

## 8) Operaciones y deploy

- Monitor:
  - tasa de pagos fallidos
  - webhook retries
  - latencia checkout
- Runbooks:
  - conciliar pagos no reflejados
  - rollback de deploy con migracion

---

## 9) Checklist de cierre

- [ ] Totales calculados server-side
- [ ] Firma webhook verificada
- [ ] Idempotencia probada
- [ ] Estados de orden documentados
- [ ] Sin secretos en repo/logs
- [ ] Test plan ejecutado y documentado

