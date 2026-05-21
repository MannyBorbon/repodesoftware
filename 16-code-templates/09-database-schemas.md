# Template: Esquemas de base de datos — recetas Prisma

> Fragmentos de partida para **ecommerce**, **blog** y **SaaS multi-tenant**. Ajusta nombres, índices y políticas de borrado a tu dominio.
> Para CRUD completo sobre un modelo: **02-crud-completo.md**.

---

## E-commerce (resumen)

Extiende **02-ecommerce-blocks.md** con tablas de pago ya alineadas a Stripe:

- `Order`, `OrderLine`, `Product`, `Cart`, `CartItem`, `Category` (ver ese archivo).
- Añade `Address` si envíos físicos; `DigitalFulfillment` si es software.

---

## Blog / CMS ligero

```prisma
model Post {
  id          String   @id @default(cuid())
  slug        String   @unique
  title       String
  excerpt     String?
  bodyMdx     String
  published   Boolean  @default(false)
  publishedAt DateTime?
  authorId    String
  author      User     @relation(fields: [authorId], references: [id])

  tags        Tag[]

  @@index([published, publishedAt])
}

model Tag {
  id    String @id @default(cuid())
  slug  String @unique
  name  String
  posts Post[]
}
```

---

## SaaS multi-tenant (mínimo)

```prisma
model Organization {
  id        String   @id @default(cuid())
  name      String
  slug      String   @unique
  members   Membership[]
  createdAt DateTime @default(now())
}

enum MembershipRole {
  OWNER
  ADMIN
  MEMBER
}

model Membership {
  id             String          @id @default(cuid())
  userId         String
  organizationId String
  role           MembershipRole  @default(MEMBER)
  user           User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  organization   Organization    @relation(fields: [organizationId], references: [id], onDelete: Cascade)

  @@unique([userId, organizationId])
}
```

Patrón más completo: **06-saas-starter.md**.

---

## Índices y migraciones

- Índice en cada **FK** usada en `WHERE` / `JOIN`.
- `@@unique` donde la regla de negocio lo exija (email, slug por tenant si multi-tenant por `organizationId`).

```prisma
@@unique([organizationId, slug]) // producto por org
```

---

## Auditoría

- `createdAt`, `updatedAt` en tablas mutables; `deletedAt` para soft delete cuando aplique (ver productos en **02-crud-completo.md**).

---

## Referencias

- **11-databases/** en el repo de conocimiento — operación y diseño avanzado.
- **database-postgresql-design-ops** skill si usas Cursor skills.
