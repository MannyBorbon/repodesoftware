# Template: Plataforma restaurante — menú, pedidos y reservas (Prisma + API)

> Modelo de datos y **contratos de API** para menú en línea, pedido (recogida / entrega si aplica) y reserva de mesa. La capa visual premium está en **`12-restaurant-ui-ux-premium.md`**.
> **Mapa de mesas 2D**, reglas por grupo (duración + buffer), mesas unificables y liberación POS/tiempo/manual: **`21-restaurant-floor-map-reservations-trinity.md`** (**FS-006**).
> Pagos: **`06-payment-integration.md`** + checklist **BE-011**. Email: **`08-email-notifications.md`**. Inventario pedidos: ideas en **`02-ecommerce-blocks.md`**.

---

## 1. Alcance y variantes

| Modo | Descripción |
|------|-------------|
| **Solo menú** | Catálogo + alérgenos; sin checkout |
| **Pedido** | Carrito + pago + estados cocina/listo |
| **Reserva** | Slots por servicio + confirmación + cancelación |
| **Combinado** | Lo más habitual; comparte `Location` y horarios |

---

## 2. Schema Prisma (punto de partida)

```prisma
model Restaurant {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  timezone    String   @default("Europe/Madrid")
  locations   Location[]
}

model Location {
  id             String   @id @default(cuid())
  restaurantId String
  restaurant     Restaurant @relation(fields: [restaurantId], references: [id], onDelete: Cascade)
  name           String
  addressLine1   String
  city           String
  postalCode     String
  phone          String?
  geoLat         Float?
  geoLng         Float?

  menus          Menu[]
  serviceWindows ServiceWindow[]
  reservations   Reservation[]
  orders         Order[]

  @@index([restaurantId])
}

/// Desayuno / comida / cena — define ventanas reales de servicio
model ServiceWindow {
  id          String   @id @default(cuid())
  locationId String
  location   Location @relation(fields: [locationId], references: [id], onDelete: Cascade)
  weekday     Int      // 0=Dom … 6=Sab (ajusta convención en código)
  opensAt     String   // "13:00" en TZ de location
  closesAt    String   // "16:00"
  kind        String   // lunch | dinner | brunch

  @@index([locationId, weekday])
}

model Menu {
  id         String   @id @default(cuid())
  locationId String
  location   Location @relation(fields: [locationId], references: [id], onDelete: Cascade)
  name       String   // "Carta invierno"
  active     Boolean  @default(true)
  categories Category[]
}

model Category {
  id       String @id @default(cuid())
  menuId   String
  menu     Menu   @relation(fields: [menuId], references: [id], onDelete: Cascade)
  name     String
  sort     Int    @default(0)
  items    MenuItem[]
}

model MenuItem {
  id           String   @id @default(cuid())
  categoryId String
  category     Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)
  name         String
  description  String?
  priceCents   Int
  currency     String   @default("EUR")
  imageUrl     String?
  isSoldOut    Boolean  @default(false)
  sort         Int      @default(0)
  /// JSON o tablas relacionadas: alérgenos UE, picante, etc.
  allergenTags String[] // e.g. ["gluten","lacteos"]
  modifierGroups ModifierGroup[]
  orderLines     OrderLine[]
}

model ModifierGroup {
  id        String @id @default(cuid())
  itemId    String
  item      MenuItem @relation(fields: [itemId], references: [id], onDelete: Cascade)
  name      String // "Elige tamaño"
  minSelect Int    @default(1)
  maxSelect Int    @default(1)
  options   ModifierOption[]
}

model ModifierOption {
  id        String @id @default(cuid())
  groupId   String
  group     ModifierGroup @relation(fields: [groupId], references: [id], onDelete: Cascade)
  name      String
  priceCentsDelta Int @default(0)
}

enum OrderType {
  PICKUP
  DELIVERY
  DINE_IN
}

enum OrderStatus {
  DRAFT
  PENDING_PAYMENT
  PAID
  IN_KITCHEN
  READY
  COMPLETED
  CANCELED
}

model Order {
  id              String      @id @default(cuid())
  locationId      String
  location        Location    @relation(fields: [locationId], references: [id])
  type            OrderType
  status          OrderStatus @default(DRAFT)
  customerName    String?
  customerPhone   String?
  customerEmail   String?
  scheduledFor    DateTime?   // recogida / entrega deseada
  totalCents      Int         @default(0)
  stripeSessionId String?     @unique
  lines           OrderLine[]
  createdAt       DateTime    @default(now())
}

model OrderLine {
  id         String   @id @default(cuid())
  orderId    String
  order      Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  menuItemId String
  menuItem   MenuItem @relation(fields: [menuItemId], references: [id])
  quantity   Int
  unitCents  Int
  /// snapshot JSON de modificadores elegidos
  modifiersJson String?
}

enum ReservationStatus {
  PENDING
  CONFIRMED
  CANCELED
  NO_SHOW
  SEATED
}

model Reservation {
  id           String             @id @default(cuid())
  locationId   String
  location     Location           @relation(fields: [locationId], references: [id])
  status       ReservationStatus  @default(PENDING)
  startsAt     DateTime           // UTC almacenado; UI en TZ de location
  partySize    Int
  customerName String
  customerPhone String
  customerEmail String?
  notes        String?
  cancelToken  String             @unique @default(cuid())
  createdAt    DateTime           @default(now())
}

/// Opcional: slot explícito para evitar overbooking por turno
model ReservationSlot {
  id         String   @id @default(cuid())
  locationId String
  startsAt   DateTime
  endsAt     DateTime
  capacity   Int      // mesas o cubiertos totales
  booked     Int      @default(0)
}
```

Ajusta nombres y enum a tu país (impuestos, propina, repartidores).

---

## 3. Reglas de negocio (servidor)

**Reservas**

1. `startsAt` debe caer dentro de un `ServiceWindow` del día (en TZ de la location).
2. `partySize` ≤ máximo por reserva (config por location).
3. Capacidad: sumar `partySize` de reservas `CONFIRMED` + `PENDING` en el mismo slot ≤ `ReservationSlot.capacity` (o regla por mesas).
4. Confirmación: email con enlace ` /reservas/cancelar?token= ` usando `cancelToken`.

**Pedidos**

1. Precios y modificadores **recalculados en servidor** desde BD; nunca confiar solo en el cliente.
2. `isSoldOut` bloquea línea en checkout.
3. Transición de estado: `PAID` → `IN_KITCHEN` → `READY` → `COMPLETED` (panel cocina/sala en **`04-dashboard-layout.md`**).

---

## 4. Endpoints sugeridos (REST / route handlers)

| Método | Ruta | Uso |
|--------|------|-----|
| `GET` | `/api/locations/:slug` | Datos públicos + ventanas de servicio |
| `GET` | `/api/locations/:slug/menu` | Menú activo anidado categorías/items |
| `POST` | `/api/locations/:slug/orders` | Crear borrador o sesión checkout (tras validar carrito) |
| `GET` | `/api/locations/:slug/reservations/slots` | Query: `date`, `partySize` → slots disponibles |
| `POST` | `/api/locations/:slug/reservations` | Crear `PENDING` o `CONFIRMED` según política |
| `POST` | `/api/reservations/cancel` | Body `{ token }` → `CANCELED` |

Aplica **BE-010** (rate limit) en POST públicos.

---

## 5. Cálculo de slots (pseudocódigo)

```typescript
// lib/reservations/slots.ts — idea reutilizable
// 1. Parsear fecha local en timezone de la location
// 2. Cargar ServiceWindow para ese weekday
// 3. Dividir en intervalos de slotMinutes (ej. 15) respetando duración media de servicio (ej. 90 min)
// 4. Para cada candidato startsAt: sum(reservations.partySize where overlapping) + newParty <= capacity
// 5. Devolver lista ordenada; ocultar pasado < now + leadTimeMinutes
```

---

## 6. Integración pedido + Stripe

- Igual que **`06-payment-integration.md`**: `metadata` con `orderId`; webhook marca `PAID` e idempotencia con `ProcessedStripeEvent`.

---

## 7. Panel interno (mínimo)

- Lista de pedidos por estado con filtros; botones **Aceptar** / **Listo** / **Entregado**.
- Lista de reservas del día con **partySize** y notas; marcar **No show** con confirmación.

---

## Referencias

| Tema | Archivo |
|------|---------|
| UI premium | **`12-restaurant-ui-ux-premium.md`** |
| CRUD Next | **`02-crud-completo.md`** |
| CRUD Express | **`03-crud-api.md`** |
| Subida fotos platos | **`07-file-upload.md`** |
| Esquemas extra | **`09-database-schemas.md`** |

---

## Checklist antes de producción

- [ ] TZ y horarios de servicio probados en cambio de hora de verano.
- [ ] Overbooking imposible en el peor caso concurrente (transacción o `SELECT FOR UPDATE` en slot).
- [ ] Alérgenos en API coinciden con lo mostrado en UI (**12**).
- [ ] Pago y webhook alineados con **BE-011**.
