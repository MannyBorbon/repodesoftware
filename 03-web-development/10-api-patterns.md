# API Patterns — Patrones de API REST con Next.js

> Patrones reales y reutilizables para construir APIs robustas en Next.js 14 App Router.

---

## 1. ESTRUCTURA DE RESPUESTAS CONSISTENTE

```ts
// lib/api-response.ts
import { NextResponse } from 'next/server'

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status })
}

export function created<T>(data: T) {
  return NextResponse.json({ success: true, data }, { status: 201 })
}

export function noContent() {
  return new NextResponse(null, { status: 204 })
}

export function badRequest(message: string, details?: unknown) {
  return NextResponse.json({ success: false, error: message, details }, { status: 400 })
}

export function unauthorized(message = 'Authentication required') {
  return NextResponse.json({ success: false, error: message }, { status: 401 })
}

export function forbidden(message = 'Insufficient permissions') {
  return NextResponse.json({ success: false, error: message }, { status: 403 })
}

export function notFound(resource = 'Resource') {
  return NextResponse.json({ success: false, error: `${resource} not found` }, { status: 404 })
}

export function conflict(message: string) {
  return NextResponse.json({ success: false, error: message }, { status: 409 })
}

export function serverError(message = 'Internal server error') {
  return NextResponse.json({ success: false, error: message }, { status: 500 })
}

// Paginación:
export function paginated<T>(data: T[], total: number, page: number, limit: number) {
  return NextResponse.json({
    success: true,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  })
}
```

---

## 2. MIDDLEWARE DE AUTH REUTILIZABLE

```ts
// lib/api-auth.ts
import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import { NextRequest } from 'next/server'

type Role = 'USER' | 'MODERATOR' | 'ADMIN'

export async function requireAuth(roles?: Role[]) {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    return { session: null, error: unauthorized() }
  }

  if (roles && !roles.includes(session.user.role as Role)) {
    return { session: null, error: forbidden() }
  }

  return { session, error: null }
}

// Uso en API Route:
export async function GET(request: NextRequest) {
  const { session, error } = await requireAuth(['ADMIN'])
  if (error) return error

  // session.user está disponible y tipado aquí
  const users = await prisma.user.findMany()
  return ok(users)
}
```

---

## 3. VALIDACIÓN CON ZOD — WRAPPER REUTILIZABLE

```ts
// lib/validate.ts
import { z } from 'zod'
import { NextRequest } from 'next/server'

export async function validateBody<T>(
  request: NextRequest,
  schema: z.ZodSchema<T>
): Promise<{ data: T; error: null } | { data: null; error: Response }> {
  let body: unknown

  try {
    body = await request.json()
  } catch {
    return { data: null, error: badRequest('Invalid JSON body') }
  }

  const result = schema.safeParse(body)

  if (!result.success) {
    return {
      data: null,
      error: badRequest('Validation failed', result.error.flatten().fieldErrors),
    }
  }

  return { data: result.data, error: null }
}

export function validateParams<T>(
  params: unknown,
  schema: z.ZodSchema<T>
): { data: T; error: null } | { data: null; error: Response } {
  const result = schema.safeParse(params)
  if (!result.success) {
    return { data: null, error: badRequest('Invalid parameters') }
  }
  return { data: result.data, error: null }
}

// Uso:
const createPostSchema = z.object({
  title: z.string().min(3).max(200),
  content: z.string().min(10),
})

export async function POST(request: NextRequest) {
  const { session, error: authError } = await requireAuth()
  if (authError) return authError

  const { data, error: validationError } = await validateBody(request, createPostSchema)
  if (validationError) return validationError

  // data está tipado y validado
  const post = await prisma.post.create({
    data: { ...data, authorId: session.user.id }
  })

  return created(post)
}
```

---

## 4. API ROUTE COMPLETA — Patrón Estándar

```ts
// app/api/posts/route.ts
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { ok, created, paginated, badRequest, serverError } from '@/lib/api-response'
import { requireAuth } from '@/lib/api-auth'
import { validateBody } from '@/lib/validate'
import { Prisma } from '@prisma/client'

// GET /api/posts
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Math.max(1, Number(searchParams.get('page')) || 1)
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit')) || 20))
    const search = searchParams.get('search') || ''

    const where: Prisma.PostWhereInput = {
      status: 'PUBLISHED',
      deletedAt: null,
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { excerpt: { contains: search, mode: 'insensitive' } },
        ],
      }),
    }

    const [posts, total] = await prisma.$transaction([
      prisma.post.findMany({
        where,
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true, title: true, slug: true, excerpt: true,
          publishedAt: true, createdAt: true,
          author: { select: { id: true, name: true, avatar: true } },
          _count: { select: { comments: true } },
        },
      }),
      prisma.post.count({ where }),
    ])

    return paginated(posts, total, page, limit)
  } catch (error) {
    console.error('GET /api/posts:', error)
    return serverError()
  }
}

// POST /api/posts
const createPostSchema = z.object({
  title: z.string().min(3, 'Mínimo 3 caracteres').max(200),
  content: z.string().min(10),
  excerpt: z.string().max(500).optional(),
  tagIds: z.array(z.string()).max(10).optional(),
})

export async function POST(request: NextRequest) {
  try {
    const { session, error: authError } = await requireAuth()
    if (authError) return authError

    const { data, error: validationError } = await validateBody(request, createPostSchema)
    if (validationError) return validationError

    const post = await prisma.post.create({
      data: {
        title: data.title,
        slug: generateSlug(data.title),
        content: data.content,
        excerpt: data.excerpt,
        authorId: session.user.id,
        ...(data.tagIds && {
          tags: { create: data.tagIds.map(tagId => ({ tagId })) },
        }),
      },
      include: {
        author: { select: { id: true, name: true } },
        tags: { include: { tag: true } },
      },
    })

    return created(post)
  } catch (error) {
    console.error('POST /api/posts:', error)
    return serverError()
  }
}
```

---

## 5. FETCH EN CLIENT COMPONENTS — Patrón con TanStack Query

```ts
// hooks/use-posts.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

async function fetchPosts(params: { page?: number; search?: string }) {
  const query = new URLSearchParams()
  if (params.page) query.set('page', String(params.page))
  if (params.search) query.set('search', params.search)

  const res = await fetch(`/api/posts?${query}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

async function createPost(data: CreatePostDTO) {
  const res = await fetch('/api/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.error || 'Failed to create post')
  }
  return res.json()
}

export function usePosts(params: { page?: number; search?: string } = {}) {
  return useQuery({
    queryKey: ['posts', params],
    queryFn: () => fetchPosts(params),
    staleTime: 30_000,
  })
}

export function useCreatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },
  })
}
```

---

## 6. MANEJO DE ERRORES EN PRISMA — Wrapper

```ts
// lib/prisma-errors.ts
import { Prisma } from '@prisma/client'

export function handlePrismaError(error: unknown): Response {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        const field = (error.meta?.target as string[])?.[0] ?? 'field'
        return conflict(`${field} already exists`)
      case 'P2025':
        return notFound()
      case 'P2003':
        return badRequest('Referenced record not found')
      default:
        console.error('Prisma error:', error.code, error.message)
        return serverError()
    }
  }
  console.error('Unknown error:', error)
  return serverError()
}

// Uso:
export async function POST(request: NextRequest) {
  try {
    // ...
  } catch (error) {
    return handlePrismaError(error)
  }
}
```
