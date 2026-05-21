# Prisma ORM — Referencia Avanzada

> Stack: Prisma 5.x + PostgreSQL + Next.js 14
> Regla IA: Siempre usar Prisma para queries. Nunca SQL concatenado.

---

## 1. SCHEMA COMPLETO — Patrones de Producción

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ENUM — siempre en mayúsculas:
enum Role {
  USER
  MODERATOR
  ADMIN
}

enum Status {
  DRAFT
  PUBLISHED
  ARCHIVED
}

// MODELO BASE — campos comunes:
model User {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  deletedAt DateTime?  // soft delete

  email     String  @unique
  name      String
  password  String?
  avatar    String?
  role      Role    @default(USER)
  active    Boolean @default(true)

  // Relaciones:
  posts     Post[]
  comments  Comment[]
  sessions  Session[]

  @@index([email])
  @@index([active, role])
  @@map("users")  // nombre de tabla en BD
}

model Post {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  title     String
  slug      String   @unique
  content   String
  excerpt   String?
  status    Status   @default(DRAFT)
  publishedAt DateTime?

  // Relación con User:
  authorId  String
  author    User     @relation(fields: [authorId], references: [id], onDelete: Cascade)

  // Relación N:M con Tag:
  tags      TagsOnPosts[]
  comments  Comment[]

  @@index([authorId])
  @@index([status, publishedAt])
  @@index([slug])
  @@map("posts")
}

model Tag {
  id    String @id @default(cuid())
  name  String @unique
  slug  String @unique
  posts TagsOnPosts[]

  @@map("tags")
}

// TABLA PIVOTE N:M con campos extra:
model TagsOnPosts {
  postId    String
  tagId     String
  createdAt DateTime @default(now())

  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  tag  Tag  @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([postId, tagId])
  @@map("tags_on_posts")
}

model Comment {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  content   String

  authorId  String
  author    User   @relation(fields: [authorId], references: [id], onDelete: Cascade)

  postId    String
  post      Post   @relation(fields: [postId], references: [id], onDelete: Cascade)

  // Self-relation para comentarios anidados:
  parentId  String?
  parent    Comment?  @relation("CommentReplies", fields: [parentId], references: [id])
  replies   Comment[] @relation("CommentReplies")

  @@index([postId])
  @@index([authorId])
  @@map("comments")
}
```

---

## 2. QUERIES ESENCIALES

### CRUD Completo

```ts
// lib/queries/posts.ts
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'

// CREATE:
export async function createPost(data: {
  title: string
  content: string
  authorId: string
  tagIds?: string[]
}) {
  return prisma.post.create({
    data: {
      title: data.title,
      slug: slugify(data.title),
      content: data.content,
      authorId: data.authorId,
      tags: data.tagIds ? {
        create: data.tagIds.map(tagId => ({ tagId }))
      } : undefined,
    },
    include: {
      author: { select: { id: true, name: true, avatar: true } },
      tags: { include: { tag: true } },
    },
  })
}

// READ con paginación:
export async function getPosts(params: {
  page?: number
  limit?: number
  status?: 'DRAFT' | 'PUBLISHED'
  authorId?: string
  search?: string
}) {
  const { page = 1, limit = 20, status, authorId, search } = params

  const where: Prisma.PostWhereInput = {
    deletedAt: null,
    ...(status && { status }),
    ...(authorId && { authorId }),
    ...(search && {
      OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ],
    }),
  }

  const [posts, total] = await prisma.$transaction([
    prisma.post.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        status: true,
        publishedAt: true,
        createdAt: true,
        author: { select: { id: true, name: true, avatar: true } },
        tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
        _count: { select: { comments: true } },
      },
    }),
    prisma.post.count({ where }),
  ])

  return {
    data: posts,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    hasMore: page * limit < total,
  }
}

// UPDATE:
export async function updatePost(id: string, data: Prisma.PostUpdateInput) {
  return prisma.post.update({
    where: { id },
    data: { ...data, updatedAt: new Date() },
    include: { author: true, tags: { include: { tag: true } } },
  })
}

// SOFT DELETE:
export async function deletePost(id: string) {
  return prisma.post.update({
    where: { id },
    data: { deletedAt: new Date(), status: 'ARCHIVED' },
  })
}
```

---

## 3. RELACIONES — Patrones Comunes

```ts
// INCLUDE para cargar relaciones:
const user = await prisma.user.findUnique({
  where: { id },
  include: {
    posts: {
      where: { status: 'PUBLISHED' },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, title: true, slug: true },
    },
    _count: { select: { posts: true, comments: true } },
  },
})

// SELECT anidado (más eficiente que include):
const posts = await prisma.post.findMany({
  select: {
    id: true,
    title: true,
    author: {
      select: { name: true, avatar: true }  // solo los campos que necesitas
    },
    tags: {
      select: { tag: { select: { name: true } } }
    },
  },
})

// CONNECT para relaciones existentes:
await prisma.post.update({
  where: { id: postId },
  data: {
    tags: {
      deleteMany: {},  // borrar las actuales
      create: newTagIds.map(tagId => ({ tagId })),  // agregar las nuevas
    },
  },
})
```

---

## 4. TRANSACCIONES

```ts
// Transacción interactiva — cuando necesitas el resultado de una operación para la siguiente:
const result = await prisma.$transaction(async (tx) => {
  const user = await tx.user.create({
    data: { email, name, password: hashedPassword },
  })

  const profile = await tx.profile.create({
    data: { userId: user.id, bio: '' },
  })

  await tx.auditLog.create({
    data: { action: 'USER_CREATED', targetId: user.id, actorId: 'system' },
  })

  return { user, profile }
})

// Transacción batch — operaciones independientes:
const [newPost, updatedUser] = await prisma.$transaction([
  prisma.post.create({ data: postData }),
  prisma.user.update({ where: { id }, data: { postCount: { increment: 1 } } }),
])
```

---

## 5. MANEJO DE ERRORES DE PRISMA

```ts
import { Prisma } from '@prisma/client'

async function safeCreateUser(data: CreateUserDTO) {
  try {
    return await prisma.user.create({ data })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      switch (error.code) {
        case 'P2002':  // Unique constraint
          const field = (error.meta?.target as string[])?.[0]
          throw new ConflictError(`${field} already exists`)
        case 'P2025':  // Record not found
          throw new NotFoundError('User')
        case 'P2003':  // Foreign key constraint
          throw new BadRequestError('Referenced record not found')
        case 'P2014':  // Relation violation
          throw new BadRequestError('Relation violation')
        default:
          throw error
      }
    }
    throw error
  }
}

// CÓDIGOS MÁS COMUNES:
// P2002 → Unique constraint violation
// P2025 → Record not found (findUniqueOrThrow, update, delete)
// P2003 → Foreign key constraint failed
// P2016 → Query interpretation error
// P2024 → Connection pool timeout
```

---

## 6. MIGRACIONES

```bash
# Desarrollo — crear y aplicar migración:
npx prisma migrate dev --name add-user-avatar

# Producción — solo aplicar migraciones existentes:
npx prisma migrate deploy

# Reset completo en desarrollo (BORRA TODOS LOS DATOS):
npx prisma migrate reset

# Generar cliente después de cambiar schema:
npx prisma generate

# Inspeccionar BD existente (reverse engineering):
npx prisma db pull

# Ver estado de migraciones:
npx prisma migrate status
```

---

## 7. SEED — Datos de Prueba

```ts
// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Admin user:
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin',
      password: await bcrypt.hash('admin123', 12),
      role: 'ADMIN',
    },
  })

  // Tags:
  const tags = await Promise.all(
    ['JavaScript', 'TypeScript', 'React', 'Next.js'].map(name =>
      prisma.tag.upsert({
        where: { slug: slugify(name) },
        update: {},
        create: { name, slug: slugify(name) },
      })
    )
  )

  console.log('✅ Seed completado:', { admin: admin.email, tags: tags.length })
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
```

```json
// package.json — agregar:
{
  "prisma": {
    "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
  }
}
```

```bash
npx prisma db seed
```

---

## 8. PERFORMANCE — Queries Optimizadas

```ts
// ❌ N+1 — NO hacer esto:
const posts = await prisma.post.findMany()
for (const post of posts) {
  const author = await prisma.user.findUnique({ where: { id: post.authorId } })
}

// ✅ Un solo query con include:
const posts = await prisma.post.findMany({
  include: { author: { select: { name: true } } }
})

// ✅ Índices — siempre en campos que filtras/ordenas:
// En schema.prisma:
// @@index([authorId])
// @@index([status, publishedAt])

// ✅ select específico — no traer campos innecesarios:
// ❌ Trae password, tokens, campos sensibles:
const user = await prisma.user.findUnique({ where: { id } })
// ✅ Solo lo necesario:
const user = await prisma.user.findUnique({
  where: { id },
  select: { id: true, name: true, email: true, role: true }
})

// ✅ Paginación — nunca traer todo:
const users = await prisma.user.findMany({
  skip: (page - 1) * limit,
  take: limit,
})
```
