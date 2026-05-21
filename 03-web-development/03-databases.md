# Databases in Web Development / Bases de Datos

## 📌 Reglas para IA / AI Rules
- **Siempre usa queries parametrizadas** — nunca concatenes input del usuario en SQL
- **Todas las operaciones multi-tabla en una transacción** — datos inconsistentes son bugs silenciosos
- **Las migraciones son irreversibles en producción** — planifica con `up` Y `down`
- **Mide antes de indexar** — un índice innecesario ralentiza las escrituras

---

## 📖 ORMs — Patrones correctos

### Prisma (Node.js/TypeScript) — El más seguro por defecto
```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: ['warn', 'error'], // no logs en producción a nivel 'query'
});

// ✅ Queries tipadas — imposible hacer SQL injection
const user = await prisma.user.findUnique({
  where: { id: userId },
  select: { id: true, name: true, email: true } // solo los campos necesarios
});

// ✅ Transacción con Prisma
async function transferFunds(fromId: string, toId: string, amount: number): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const from = await tx.account.findUnique({ where: { id: fromId } });
    if (!from || from.balance < amount) throw new Error('Insufficient funds');
    
    await tx.account.update({
      where: { id: fromId },
      data: { balance: { decrement: amount } }
    });
    await tx.account.update({
      where: { id: toId },
      data: { balance: { increment: amount } }
    });
    await tx.transaction.create({
      data: { fromAccountId: fromId, toAccountId: toId, amount, type: 'TRANSFER' }
    });
  });
}

// ✅ Paginación eficiente con cursor
async function getOrdersCursor(cursor?: string, take = 20) {
  return prisma.order.findMany({
    take,
    skip: cursor ? 1 : 0,
    cursor: cursor ? { id: cursor } : undefined,
    orderBy: { createdAt: 'desc' },
    select: { id: true, status: true, total: true, createdAt: true }
  });
}
```

### SQLAlchemy (Python) — Async moderno
```python
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from sqlalchemy.orm import selectinload

# ✅ Query con relaciones cargadas eficientemente (evita N+1)
async def get_orders_with_items(session: AsyncSession, user_id: str) -> list[Order]:
    result = await session.execute(
        select(Order)
        .where(Order.user_id == user_id)
        .options(selectinload(Order.items))  # carga items en una query, no N
        .order_by(Order.created_at.desc())
        .limit(20)
    )
    return result.scalars().all()

# ✅ Transacción explícita
async def transfer_funds(session: AsyncSession, from_id: str, to_id: str, amount: float) -> None:
    async with session.begin():  # commit automático al salir sin excepciones
        from_account = await session.get(Account, from_id, with_for_update=True)
        to_account   = await session.get(Account, to_id,   with_for_update=True)
        
        if not from_account or from_account.balance < amount:
            raise InsufficientFundsError(from_id, amount)
        
        from_account.balance -= amount
        to_account.balance   += amount
        session.add(Transaction(from_id=from_id, to_id=to_id, amount=amount))
```

---

## 📖 Migraciones de Base de Datos

### Prisma Migrations
```bash
# Generar migración a partir de cambios en schema.prisma
npx prisma migrate dev --name add_user_phone_field

# Aplicar en producción (sin regenerar)
npx prisma migrate deploy

# Estado de migraciones
npx prisma migrate status
```

### Reglas de migraciones
```
✅ Siempre compatibles hacia atrás (backward compatible):
  - Agregar columna nullable O con DEFAULT → seguro
  - Agregar tabla → seguro
  - Agregar índice → seguro (puede ser lento en tablas grandes, usar CONCURRENTLY)

⚠️ Requieren proceso de 2 fases:
  - Renombrar columna: agregar nueva → migrar datos → eliminar vieja
  - Cambiar tipo: agregar columna nueva tipo → migrar datos → drop old → rename

❌ Destructivas (necesitan ventana de mantenimiento o estrategia especial):
  - DROP TABLE, DROP COLUMN
  - NOT NULL sin DEFAULT en tabla con datos
  - Cambio de tipo incompatible
```

```sql
-- ✅ Agregar índice SIN bloquear tabla (PostgreSQL)
CREATE INDEX CONCURRENTLY idx_orders_user_id ON orders(user_id);

-- ✅ Agregar columna NOT NULL con valor por defecto (sin reescribir tabla en PG 11+)
ALTER TABLE users ADD COLUMN is_verified BOOLEAN NOT NULL DEFAULT false;

-- ⚠️ Renombrar columna en 3 pasos (zero-downtime)
-- Paso 1: agregar columna nueva
ALTER TABLE users ADD COLUMN full_name VARCHAR(255);
-- Paso 2: migrar datos (puede ser lento, considera hacerlo en batches)
UPDATE users SET full_name = name;
-- Paso 3 (después de deploy sin usar 'name'): eliminar columna vieja
ALTER TABLE users DROP COLUMN name;
```

---

## 📖 Índices — Cuándo y Cuándo No

```sql
-- ✅ Indexar columnas usadas en WHERE frecuentemente
CREATE INDEX idx_orders_status        ON orders(status);
CREATE INDEX idx_orders_user_id       ON orders(user_id);
CREATE INDEX idx_orders_created_at    ON orders(created_at DESC);

-- ✅ Índice compuesto para queries que filtran por múltiples columnas
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
-- Nota: este índice sirve para: WHERE user_id = $1, WHERE user_id = $1 AND status = $2
-- NO sirve solo para: WHERE status = $1 (el índice simple en status es mejor)

-- ✅ Índice parcial cuando solo filtras un subconjunto
CREATE INDEX idx_orders_pending ON orders(created_at) WHERE status = 'pending';

-- ✅ Índice en foreign keys (a veces Prisma lo agrega automáticamente, verifica)
CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- ❌ No indexar columnas de baja cardinalidad solos
-- Una columna boolean tiene 2 valores → índice poco útil, overhead en escritura
-- Excepción: índice parcial (ver arriba)

-- VERIFICA que se usa el índice
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM orders WHERE user_id = 'user_123';
-- Busca: "Index Scan using idx_orders_user_id" → ✅
-- Si ves: "Seq Scan" en tabla grande → ❌ el índice no se está usando
```

---

## 📖 Prevención de N+1 Query Problem

```typescript
// ❌ N+1: 1 query para orders + N queries para cada user
const orders = await orderRepo.findAll(); // 1 query
for (const order of orders) {
  order.user = await userRepo.findById(order.userId); // N queries!
}

// ✅ JOIN en una sola query
const ordersWithUsers = await prisma.order.findMany({
  include: { user: true } // 1 query con JOIN
});

// ✅ DataLoader pattern para GraphQL (batch + cache)
import DataLoader from 'dataloader';

const userLoader = new DataLoader(async (userIds: readonly string[]) => {
  const users = await prisma.user.findMany({
    where: { id: { in: userIds as string[] } }
  });
  // IMPORTANTE: retornar en el mismo orden que los IDs de entrada
  const userMap = new Map(users.map(u => [u.id, u]));
  return userIds.map(id => userMap.get(id) ?? null);
});

// Cada llamada individual es batcheada automáticamente
const user = await userLoader.load(order.userId);
```

---

## 📚 Referencias / References
- [Prisma Documentation](https://www.prisma.io/docs)
- [SQLAlchemy Documentation](https://docs.sqlalchemy.org/)
- [Use The Index, Luke](https://use-the-index-luke.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/current/)
