# Template: E-commerce — catálogo, carrito y checkout (Stripe)

> Bloques listos para adaptar. Stack orientativo: **Next.js 14** + **Prisma** + **PostgreSQL** + **Stripe Checkout** o **Payment Element**.
> Antes de webhooks en producción: capítulo **BE-011** en `alexandria/chapters/be-011-payments-webhooks-checklist.md` y plantilla **06-payment-integration.md**.

---

## Modelo de datos mínimo (Prisma)

```prisma
model Category {
  id        String    @id @default(cuid())
  name      String
  slug      String    @unique
  products  Product[]
}

model Product {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  description String?
  priceCents  Int
  currency    String   @default("usd")
  stock       Int      @default(0)
  active      Boolean  @default(true)
  categoryId  String?
  category    Category? @relation(fields: [categoryId], references: [id])

  cartItems   CartItem[]
  orderLines  OrderLine[]

  @@index([categoryId])
  @@index([active, slug])
}

model Cart {
  id        String     @id @default(cuid())
  userId    String?    // null = carrito anónimo por cookie/session
  sessionId String?    @unique
  items     CartItem[]
  updatedAt DateTime   @updatedAt
}

model CartItem {
  id        String  @id @default(cuid())
  cartId    String
  cart      Cart    @relation(fields: [cartId], references: [id], onDelete: Cascade)
  productId String
  product   Product @relation(fields: [productId], references: [id])
  quantity  Int     @default(1)

  @@unique([cartId, productId])
}

enum OrderStatus {
  PENDING_PAYMENT
  PAID
  CANCELED
}

model Order {
  id              String      @id @default(cuid())
  userId          String?
  status          OrderStatus @default(PENDING_PAYMENT)
  currency        String      @default("usd")
  totalCents      Int
  stripeSessionId String?     @unique
  stripePaymentId String?     @unique
  lines           OrderLine[]
  createdAt       DateTime    @default(now())
}

model OrderLine {
  id          String  @id @default(cuid())
  orderId     String
  order       Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  productId   String
  product     Product @relation(fields: [productId], references: [id])
  quantity    Int
  unitCents   Int
}
```

---

## Reglas de inventario (servicio)

1. **Lectura carrito:** precio y nombre desde BD; no confiar en el cliente para `priceCents`.
2. **Checkout:** en una **transacción** Prisma: validar stock de cada línea, crear `Order` + `OrderLine`, decrementar `Product.stock` (o reservar con tabla `StockReservation` si el flujo es largo).
3. **Idempotencia:** `stripeSessionId` único; si Stripe reintenta, no duplicar pedido (ver **06-payment-integration.md**).

```typescript
// lib/shop/checkout.service.ts — esquema (sin imports reales)
export async function buildOrderFromCart(cartId: string, userId: string | null) {
  // 1. load cart + items + products (forUpdate si usas row locks en PG)
  // 2. if any item.quantity > product.stock → throw StockError
  // 3. prisma.$transaction: create Order, OrderLines, decrement stock, delete cart items or cart
  // 4. return { orderId, lineItemsForStripe }
}
```

---

## Stripe Checkout — crear sesión (route handler)

```typescript
// app/api/checkout/session/route.ts — patrón
import Stripe from 'stripe';
import { z } from 'zod';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const bodySchema = z.object({ cartId: z.string().cuid() });

// POST: validar sesión usuario o sessionId de carrito anónimo → buildOrderFromCart o totales desde servidor
// stripe.checkout.sessions.create({ mode: 'payment', line_items, success_url, cancel_url, metadata: { orderId } })
// Guardar stripeSessionId en Order antes de redirect (o metadata inversa según tu flujo)
```

No pegues **claves** en el cliente; solo `STRIPE_PUBLISHABLE_KEY` en el front si usas Elements.

---

## API pública del catálogo

- `GET /api/products` — paginado, solo `active: true`; rate limit (**BE-010** en Alexandria).
- `GET /api/products/[slug]` — detalle.

---

## UI (referencias)

- Listados y cards: **05-ui-components.md**.
- Landings de marca: **11-galleries-inspired-ui-elements.md**.
- **Restaurante** (menú, reservas, UX): **`12-restaurant-ui-ux-premium.md`**, **`13-restaurant-menu-order-reservation-platform.md`**.

---

## Variables de entorno (ejemplo)

| Variable | Uso |
|----------|-----|
| `STRIPE_SECRET_KEY` | Servidor solamente |
| `STRIPE_WEBHOOK_SECRET` | Verificación firma webhook |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Solo publishable |

---

## Checklist antes de producción

- [ ] Webhook verificado con firma e idempotencia (**BE-011**).
- [ ] Montos recalculados en servidor; nunca desde el body del cliente sin revalidar.
- [ ] Política de devoluciones y estados `OrderStatus` documentada.
