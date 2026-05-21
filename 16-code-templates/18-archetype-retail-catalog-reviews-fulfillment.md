# Arquetipo: catálogo retail masivo, variantes, reseñas y cumplimiento (referencia tipo retail global)

> Patrones para **SKU**, variantes (talla/color), inventario, carrito multi-línea, reseñas verificadas y **pipeline de envío/devolución**. Referencia de mercado genérica; no copia identidad de terceros.

---

## 1. Conceptos

| Concepto | Definición |
|----------|------------|
| **SPU** | Producto lógico (lo que el usuario busca) |
| **SKU** | Unidad vendible con atributos concretos (precio, stock, código barras) |
| **Listado** | Oferta de un SKU en un canal (web, marketplace interno) |

---

## 2. Prisma (núcleo)

```prisma
model Product {
  id          String   @id @default(cuid())
  title       String
  description String?
  brandId     String?
  skus        Sku[]
  categories  Category[] @relation("ProductCategories")
}

model Sku {
  id           String  @id @default(cuid())
  productId    String
  product      Product @relation(fields: [productId], references: [id], onDelete: Cascade)
  skuCode      String  @unique
  attrs        Json    // { "color": "red", "size": "M" }
  priceCents   Int
  currency     String  @default("EUR")
  stockUnits   Int     @default(0)
  active       Boolean @default(true)

  orderLines   OrderLine[]
  reviews      Review[]

  @@index([productId])
}

model Review {
  id         String   @id @default(cuid())
  skuId      String
  sku        Sku      @relation(fields: [skuId], references: [id], onDelete: Cascade)
  authorId   String
  orderId    String?  // compra verificada
  rating     Int      // 1-5
  title      String?
  body       String
  status     String   @default("PENDING") // PENDING | PUBLISHED | REJECTED
  createdAt  DateTime @default(now())

  @@index([skuId, status])
}
```

---

## 3. Inventario y reserva

- **Decremento** en `PAID` o en `CHECKOUT_RESERVED` según riesgo de abandono.
- Tabla opcional `InventoryReservation` con TTL para carritos (liberar job).
- **Overselling:** usar transacción `UPDATE stock WHERE id AND stock >= :qty`.

---

## 4. Carrito y checkout

- Carrito anónimo por cookie + merge al login (**FE-011**).
- Recalcular precios y promociones en servidor al checkout.
- Multi-vendedor: dividir en sub-órdenes o rechazar mezcla según política.

---

## 5. Reseñas verificadas

- Solo `orderId` válido y estado `DELIVERED` permite review (ventana de días configurable).
- Moderación anti-incentivos (texto prohibido “cambia estrella por reembolso”).
- Utilidad: ordenar por “más útiles” con votos y señal anti-spam.

---

## 6. Fulfillment

Estados sugeridos para envío:

```text
UNFULFILLED → PICKING → PACKED → SHIPPED → OUT_FOR_DELIVERY → DELIVERED
                                    ↘ RETURN_REQUESTED → RETURNED → REFUNDED
```

- Integración carrier: tracking number, webhooks del transportista (validar firma si existe).
- SLA por tier de envío (estándar / express).

---

## 7. Devoluciones

- Ventana temporal; condición del producto; etiqueta de retorno; reembolso parcial/total (**BE-006**/**BE-011**).

---

## 8. APIs (extracto)

| Ruta | Uso |
|------|-----|
| `GET /api/catalog/search` | Delegar a **17** o query Prisma MVP |
| `GET /api/skus/:code` | PDP |
| `POST /api/cart/lines` | Añadir SKU + qty |
| `POST /api/orders` | Desde carrito validado |
| `POST /api/reviews` | Con `orderId` |

---

## 9. Observabilidad y catálogo

- Jobs de consistencia: SKUs sin stock y activos; precios negativos imposibles.
- CDN para imágenes (**BE-007**).

---

## 10. Referencias

- **BE-004**, **BE-006**, **BE-009**, **17**; hub **14**.

---

## 11. Checklist

- [ ] Variantes sin SKU huérfano en admin.
- [ ] Reseñas no filtran datos de compradores.
- [ ] Política de devolución enlazada antes de pagar.
