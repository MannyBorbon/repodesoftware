# Errores Comunes — Prisma + PostgreSQL

> Diagnóstico y solución de los errores más frecuentes con Prisma ORM.

---

## TABLA DE DIAGNÓSTICO RÁPIDO

| Error | Código | Solución |
|-------|--------|----------|
| Unique constraint | P2002 | Verificar si el registro ya existe antes de crear |
| Record not found | P2025 | Usar `findFirst` en lugar de `findUniqueOrThrow` |
| Foreign key fail | P2003 | El registro referenciado no existe |
| Connection timeout | P2024 | Usar Transaction Pooler en Supabase/Vercel |
| Schema out of sync | P3005 | Correr `prisma migrate dev` o `prisma db push` |
| Too many connections | - | Usar singleton pattern + connection pooler |

---

## 1. P2002 — UNIQUE CONSTRAINT VIOLATION

```
PrismaClientKnownRequestError: 
Unique constraint failed on the fields: (`email`)
```

```ts
// ❌ Causa: intentar crear registro con valor único duplicado
await prisma.user.create({ data: { email: 'ya@existe.com', name: 'Ana' } })

// ✅ Fix A — verificar antes de crear:
const existing = await prisma.user.findUnique({ where: { email } })
if (existing) return conflict('Este email ya está registrado')

// ✅ Fix B — upsert (crear o actualizar):
await prisma.user.upsert({
  where: { email },
  update: { name },
  create: { email, name, password: hashedPassword },
})

// ✅ Fix C — capturar el error y dar mensaje claro:
try {
  await prisma.user.create({ data })
} catch (e) {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
    const field = (e.meta?.target as string[])?.[0]
    return conflict(`${field} ya está en uso`)
  }
  throw e
}
```

---

## 2. P2025 — RECORD NOT FOUND

```
PrismaClientKnownRequestError:
An operation failed because it depends on one or more records 
that were required but not found.
```

```ts
// ❌ Causa: update/delete de un registro que no existe
await prisma.post.update({ where: { id: 'id-inexistente' }, data: { title: 'x' } })

// ✅ Fix A — verificar existencia primero:
const post = await prisma.post.findUnique({ where: { id } })
if (!post) return notFound('Post')
await prisma.post.update({ where: { id }, data })

// ✅ Fix B — findFirst en lugar de findUniqueOrThrow:
// findUniqueOrThrow lanza P2025 si no encuentra
// findFirst retorna null sin lanzar error
const post = await prisma.post.findFirst({ where: { id, deletedAt: null } })
if (!post) return notFound('Post')

// ✅ Fix C — capturar en el catch:
try {
  await prisma.post.update({ where: { id }, data })
} catch (e) {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2025') {
    return notFound('Post')
  }
  throw e
}
```

---

## 3. P2003 — FOREIGN KEY CONSTRAINT FAILED

```
PrismaClientKnownRequestError:
Foreign key constraint failed on the field: `authorId`
```

```ts
// ❌ Causa: crear registro con FK que apunta a un ID inexistente
await prisma.post.create({
  data: { title: 'Test', authorId: 'id-que-no-existe' }
})

// ✅ Fix — verificar que el registro padre existe:
const author = await prisma.user.findUnique({ where: { id: authorId } })
if (!author) return badRequest('El usuario no existe')

// ✅ Fix en cascada — si borras el padre, los hijos se borran solos:
// En schema.prisma:
model Post {
  author User @relation(fields: [authorId], references: [id], onDelete: Cascade)
}
```

---

## 4. TOO MANY CONNECTIONS (Vercel + Supabase)

```
Error: Too many connections
Can't reach database server at `db.xxx.supabase.co:5432`
```

```ts
// ❌ Causa 1: Crear nuevo PrismaClient en cada request (en Vercel serverless)
// Cada función serverless crea su propio cliente → agota el pool

// ✅ Fix A — Singleton pattern (SIEMPRE usar esto):
// lib/prisma.ts
import { PrismaClient } from '@prisma/client'
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }
export const prisma = globalForPrisma.prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// ✅ Fix B — Usar Transaction Pooler de Supabase:
// En Supabase → Connect → Transaction Pooler (puerto 6543)
// DATABASE_URL="postgres://postgres.xxx:pass@pooler.supabase.com:6543/postgres?pgbouncer=true"

// schema.prisma:
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")      // pooler para app
  directUrl = env("DIRECT_URL")        // directo para migraciones
}
```

---

## 5. PRISMA CLIENT NOT GENERATED

```
Error: @prisma/client did not initialize yet.
Please run "prisma generate" and try again.
```

```bash
# Fix inmediato:
npx prisma generate

# Fix permanente — agregar a package.json:
{
  "scripts": {
    "postinstall": "prisma generate"
  }
}
# Así se genera automáticamente en cada `npm install` y en cada deploy de Vercel
```

---

## 6. SCHEMA DRIFT — BD fuera de sync con schema.prisma

```
Error: The database schema is not in sync with the migration history.
```

```bash
# Ver qué está diferente:
npx prisma migrate diff \
  --from-migrations ./prisma/migrations \
  --to-schema-datamodel ./prisma/schema.prisma \
  --shadow-database-url $DATABASE_URL

# En desarrollo — aplicar cambios:
npx prisma migrate dev --name descripcion-del-cambio

# En producción — aplicar migraciones pendientes:
npx prisma migrate deploy

# Si el schema y BD están muy desincronizados (PELIGROSO — borra datos):
npx prisma migrate reset  # SOLO en desarrollo
```

---

## 7. N+1 QUERIES — Performance

```ts
// ❌ N+1: 1 query para posts + N queries para cada autor
const posts = await prisma.post.findMany()
for (const post of posts) {
  const author = await prisma.user.findUnique({ where: { id: post.authorId } })
  // Esto hace 1 + N queries si hay N posts
}

// ✅ Fix — include carga todo en 2 queries:
const posts = await prisma.post.findMany({
  include: { author: { select: { id: true, name: true } } }
})

// ✅ Fix — select específico (más eficiente que include):
const posts = await prisma.post.findMany({
  select: {
    id: true, title: true,
    author: { select: { name: true, avatar: true } }
  }
})
```

---

## 8. TRANSACTION TIMEOUT

```
Error: Transaction API error: Transaction already closed: 
A query cannot be executed on a closed transaction.
```

```ts
// ❌ Causa: transacción interactiva que tarda demasiado (default 5 segundos)
const result = await prisma.$transaction(async (tx) => {
  await doSomethingSlow()  // > 5 segundos
  await tx.user.update(...)
})

// ✅ Fix — aumentar timeout:
const result = await prisma.$transaction(async (tx) => {
  // operaciones...
}, {
  maxWait: 5000,   // ms esperando conexión del pool
  timeout: 30000,  // ms máximo para toda la transacción
})

// ✅ Fix alternativo — usar batch en lugar de interactiva si no necesitas resultado previo:
await prisma.$transaction([
  prisma.user.update({ where: { id }, data: { balance: { decrement: amount } } }),
  prisma.transaction.create({ data: { userId: id, amount } }),
])
```

---

## 9. TIPOS TYPESCRIPT — Errores comunes

```ts
// ❌ Error: Type 'string | undefined' is not assignable to type 'string'
const user = await prisma.user.findUnique({ where: { id } })
console.log(user.email)  // user puede ser null

// ✅ Fix — verificar null antes de usar:
const user = await prisma.user.findUnique({ where: { id } })
if (!user) throw new Error('User not found')
console.log(user.email)  // ahora TypeScript sabe que no es null

// ✅ Fix alternativo — findUniqueOrThrow:
const user = await prisma.user.findUniqueOrThrow({ where: { id } })
// Lanza P2025 si no existe, pero garantiza tipo no-null

// ✅ Extraer tipo de retorno de Prisma:
import { Prisma } from '@prisma/client'

type UserWithPosts = Prisma.UserGetPayload<{
  include: { posts: true }
}>

type PostSelect = Prisma.PostGetPayload<{
  select: { id: true; title: true; author: { select: { name: true } } }
}>
```

---

## 10. ERRORES DE MIGRACIÓN FRECUENTES

```bash
# Error: Migration failed to apply cleanly to the shadow database
# Causa: SQL inválido en la migración generada

# Fix: revisar el archivo en prisma/migrations/xxx/migration.sql
# y corregir el SQL manualmente, luego:
npx prisma migrate resolve --applied "nombre_de_la_migracion"

# Error: Column does not exist
# Causa: campo en schema.prisma no tiene migración

# Fix:
npx prisma migrate dev --name add-missing-column

# Error: Table already exists
# Causa: intentar crear tabla que ya existe en la BD
# Fix — en la migración SQL, usar IF NOT EXISTS:
CREATE TABLE IF NOT EXISTS "users" (...);
```
