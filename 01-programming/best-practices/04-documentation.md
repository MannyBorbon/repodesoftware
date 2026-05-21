# Code Documentation / Documentación de Código

## 📌 Reglas para IA / AI Rules
- **Documenta el POR QUÉ, no el QUÉ** — el código muestra qué hace; el comentario explica por qué lo hace así
- **Documenta APIs públicas siempre** — cualquier función/clase que otro módulo use necesita JSDoc/docstring
- **Mantén docs sincronizados** — un comentario incorrecto es peor que ningún comentario
- **Los tipos son documentación** — en TypeScript/Python con hints, los tipos comunican mucho por sí solos

---

## 📖 JSDoc (JavaScript / TypeScript)

```typescript
/**
 * Calculates the total price of an order including taxes and discounts.
 *
 * Tax is calculated AFTER discounts are applied (not before).
 * This matches tax law in most EU jurisdictions.
 *
 * @param items - List of order line items with quantity and unit price
 * @param discountCode - Optional promo code. Invalid codes are silently ignored.
 * @param taxRate - Decimal tax rate (e.g., 0.21 for 21%). Defaults to regional rate.
 * @returns Breakdown with subtotal, discount, tax, and final total
 * @throws {ValidationError} If items array is empty
 * @throws {ExternalServiceError} If tax rate service is unavailable
 *
 * @example
 * const result = calculateOrderTotal(
 *   [{ productId: 'p1', quantity: 2, unitPrice: 10.00 }],
 *   'SUMMER20',
 *   0.21
 * );
 * // result.total === 19.36 (after 20% discount and 21% tax)
 */
async function calculateOrderTotal(
  items: OrderItem[],
  discountCode?: string,
  taxRate: number = DEFAULT_TAX_RATE
): Promise<OrderPricingBreakdown> {
  // ...
}
```

---

## 📖 Docstrings Python (Google style)

```python
def calculate_order_total(
    items: list[OrderItem],
    discount_code: str | None = None,
    tax_rate: float = DEFAULT_TAX_RATE,
) -> OrderPricingBreakdown:
    """Calculate the total price of an order including taxes and discounts.

    Tax is calculated AFTER discounts are applied (not before).
    This matches tax law in most EU jurisdictions.

    Args:
        items: List of order line items with quantity and unit price.
        discount_code: Optional promo code. Invalid codes are silently ignored.
        tax_rate: Decimal tax rate (e.g., 0.21 for 21%). Defaults to regional rate.

    Returns:
        OrderPricingBreakdown with subtotal, discount, tax, and final total.

    Raises:
        ValidationError: If items list is empty.
        ExternalServiceError: If tax rate service is unavailable.

    Example:
        >>> result = calculate_order_total(
        ...     [OrderItem(product_id='p1', quantity=2, unit_price=10.0)],
        ...     discount_code='SUMMER20',
        ...     tax_rate=0.21
        ... )
        >>> result.total
        19.36
    """
```

---

## 📖 Cuándo comentar / When to Comment

### ✅ Comentarios que agregan valor
```typescript
// ✅ Explica una decisión no obvia (el POR QUÉ)
// We use exponential backoff with jitter to avoid thundering herd
// when many clients reconnect simultaneously after an outage.
const delay = Math.min(BASE_DELAY * 2 ** attempt + Math.random() * 100, MAX_DELAY);

// ✅ Advierte sobre una trampa conocida
// WARNING: Stripe webhooks can arrive out of order.
// Always check event.created timestamp before updating order status.
if (event.created < order.lastUpdated.getTime() / 1000) {
  logger.warn({ eventId: event.id }, 'Received stale webhook event, ignoring');
  return;
}

// ✅ TODO con ticket — solo si hay un ticket real que lo trackea
// TODO: TICKET-4821 — Replace with Redis-based rate limiting in Q2
const isRateLimited = inMemoryRateLimiter.check(userId);

// ✅ Explica una fórmula o algoritmo no trivial
// Haversine formula for great-circle distance between two points on a sphere.
// See: https://en.wikipedia.org/wiki/Haversine_formula
const a = Math.sin(dLat/2)**2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon/2)**2;
```

### ❌ Comentarios que no agregan valor
```typescript
// ❌ Comenta lo que el código ya dice claramente
// Increment counter by 1
counter++;

// ❌ Código comentado
// const oldFunction = (x) => x * 2; // usar git log si necesitas esto

// ❌ Comentario que miente (el peor tipo)
// Returns null if user is not found
async function getUser(id: string): Promise<User> { // ← nunca retorna null!
  return userRepository.findByIdOrThrow(id);
}
```

---

## 📖 README de módulo / Module README

Todo módulo/servicio debe tener un README con:

```markdown
# Orders Service

## Responsabilidad
Gestiona el ciclo de vida de órdenes: creación, pago, fulfillment, cancelación.

## Dependencias externas
- PostgreSQL (tabla: orders, order_items)
- Stripe API (pagos)
- Inventory Service (stock check via gRPC)

## Variables de entorno requeridas
| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| DATABASE_URL | PostgreSQL connection string | postgres://... |
| STRIPE_SECRET_KEY | Clave privada de Stripe | sk_live_... |

## API Principal
POST /orders          → createOrder(CreateOrderRequest)
GET  /orders/:id      → getOrder(id)
POST /orders/:id/pay  → payOrder(id, PaymentDetails)

## Cómo ejecutar localmente
npm install
npm run dev

## Cómo ejecutar tests
npm test
npm run test:coverage
```

---

## 📖 OpenAPI / Swagger para APIs REST

```yaml
# openapi.yaml — documentación auto-generada desde código
paths:
  /orders:
    post:
      summary: Create a new order
      description: |
        Creates an order for the authenticated user.
        Stock is reserved immediately but payment is processed asynchronously.
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateOrderRequest'
            example:
              items:
                - productId: "prod_123"
                  quantity: 2
      responses:
        '201':
          description: Order created successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Order'
        '400':
          description: Invalid request body
        '422':
          description: Insufficient stock
        '401':
          description: Authentication required
```

---

## 📚 Referencias / References
- [JSDoc Official](https://jsdoc.app/)
- [Google Python Docstrings Style](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)
- [OpenAPI Specification](https://swagger.io/specification/)
- [The Art of README — matiassingers](https://github.com/matiassingers/awesome-readme)
