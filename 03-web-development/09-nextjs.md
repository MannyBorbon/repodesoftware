# Next.js 14 — App Router Referencia Completa

> Stack: Next.js 14 + TypeScript + Tailwind + Prisma + shadcn/ui
> Regla IA: Siempre App Router (no Pages Router). Server Components por defecto, Client Components solo cuando necesario.

---

## 🗂️ Estructura de Carpetas Estándar

```
my-app/
├── app/                        # App Router — rutas y layouts
│   ├── (auth)/                 # Route group (sin impacto en URL)
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── register/
│   │       └── page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx          # Layout específico del dashboard
│   │   ├── page.tsx            # /dashboard
│   │   ├── users/
│   │   │   ├── page.tsx        # /dashboard/users
│   │   │   └── [id]/
│   │   │       └── page.tsx    # /dashboard/users/[id]
│   │   └── settings/
│   │       └── page.tsx
│   ├── api/                    # API Routes
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts
│   │   └── users/
│   │       ├── route.ts        # GET /api/users, POST /api/users
│   │       └── [id]/
│   │           └── route.ts    # GET/PATCH/DELETE /api/users/[id]
│   ├── globals.css
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # / (home)
├── components/
│   ├── ui/                     # shadcn/ui components
│   └── [feature]/              # componentes por feature
├── lib/
│   ├── prisma.ts               # Prisma client singleton
│   ├── auth.ts                 # Auth helpers
│   └── utils.ts                # cn() y utilities
├── hooks/                      # Custom hooks (client)
├── types/                      # TypeScript types
├── actions/                    # Server Actions
└── middleware.ts               # Auth middleware
```

---

## 📄 Archivos Especiales del App Router

```
page.tsx          → Componente de la ruta
layout.tsx        → Wrapper persistente entre rutas hijas
loading.tsx       → UI de loading automática (Suspense)
error.tsx         → UI de error (Error Boundary) ← debe ser 'use client'
not-found.tsx     → Página 404 personalizada
route.ts          → API Route handler
template.tsx      → Como layout pero se re-monta en cada navegación
default.tsx       → Fallback para parallel routes
```

---

## 🖥️ Server Components vs Client Components

```ts
// SERVER COMPONENT — default en App Router:
// ✅ Acceso a base de datos directamente
// ✅ Variables de entorno secretas
// ✅ Reducir JavaScript enviado al cliente
// ❌ No puede usar hooks (useState, useEffect)
// ❌ No puede usar event listeners
// ❌ No puede usar APIs del browser (window, localStorage)

// CLIENT COMPONENT — agregar 'use client' al inicio:
// ✅ Hooks de React
// ✅ Event handlers
// ✅ APIs del browser
// ❌ No puede hacer fetch directo a BD
// ❌ No puede acceder a variables de entorno sin NEXT_PUBLIC_

// REGLA: Bajar 'use client' lo más abajo posible en el árbol
// Mantener lógica de datos en Server Components
```

### Server Component — Ejemplo completo
```tsx
// app/dashboard/users/page.tsx — NO tiene 'use client'
import { prisma } from '@/lib/prisma'
import { UserTable } from '@/components/users/user-table'
import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// Metadata estática:
export const metadata = {
  title: 'Usuarios | Dashboard',
  description: 'Gestión de usuarios',
}

// Props de la página con searchParams:
interface UsersPageProps {
  searchParams: {
    page?: string
    search?: string
    role?: string
  }
}

export default async function UsersPage({ searchParams }: UsersPageProps) {
  // Auth en Server Component:
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')
  if (session.user.role !== 'admin') redirect('/dashboard')

  // Fetch directo a BD:
  const page = Number(searchParams.page) || 1
  const limit = 20
  const search = searchParams.search || ''

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where: {
        active: true,
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: (page - 1) * limit,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
    prisma.user.count({ where: { active: true } }),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
      </div>
      {/* UserTable puede ser Client Component para interactividad */}
      <UserTable
        users={users}
        total={total}
        page={page}
        limit={limit}
      />
    </div>
  )
}
```

### Client Component — Ejemplo completo
```tsx
// components/users/user-table.tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { deleteUser } from '@/actions/users'

interface UserTableProps {
  users: UserSummary[]
  total: number
  page: number
  limit: number
}

export function UserTable({ users, total, page, limit }: UserTableProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const totalPages = Math.ceil(total / limit)

  function handleSearch(term: string) {
    const params = new URLSearchParams(searchParams)
    params.set('page', '1')
    if (term) params.set('search', term)
    else params.delete('search')
    router.push(`${pathname}?${params.toString()}`)
  }

  async function handleDelete(userId: string) {
    if (!confirm('¿Eliminar este usuario?')) return
    startTransition(async () => {
      await deleteUser(userId)
      router.refresh()
    })
  }

  return (
    <div className="space-y-4">
      <input
        placeholder="Buscar usuarios..."
        onChange={(e) => handleSearch(e.target.value)}
        defaultValue={searchParams.get('search') ?? ''}
        className="w-full max-w-sm rounded-md border border-gray-300 px-3 py-2 text-sm"
      />
      <div className="overflow-hidden rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rol</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{user.name}</td>
                <td className="px-4 py-3 text-gray-600">{user.email}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleDelete(user.id)}
                    disabled={isPending}
                    className="text-red-600 hover:text-red-700 text-sm font-medium disabled:opacity-50"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Paginación */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Mostrando {(page - 1) * limit + 1}–{Math.min(page * limit, total)} de {total}
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => router.push(`${pathname}?page=${page - 1}`)}
            disabled={page <= 1}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-50"
          >
            Anterior
          </button>
          <button
            onClick={() => router.push(`${pathname}?page=${page + 1}`)}
            disabled={page >= totalPages}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  )
}
```

---

## 🚀 Server Actions — Mutaciones sin API

```ts
// actions/users.ts
'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { z } from 'zod'

const createUserSchema = z.object({
  name: z.string().min(2, 'Mínimo 2 caracteres'),
  email: z.string().email('Email inválido'),
  role: z.enum(['admin', 'user', 'moderator']),
})

// ACTION con validación y manejo de errores:
export async function createUser(formData: FormData) {
  // 1. Auth:
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin') {
    throw new Error('Unauthorized')
  }

  // 2. Validar:
  const raw = {
    name: formData.get('name'),
    email: formData.get('email'),
    role: formData.get('role'),
  }

  const result = createUserSchema.safeParse(raw)
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors }
  }

  // 3. Persistir:
  try {
    const user = await prisma.user.create({
      data: result.data,
    })

    // 4. Revalidar cache:
    revalidatePath('/dashboard/users')

    return { success: true, data: user }
  } catch (error) {
    if (error.code === 'P2002') {
      return { success: false, errors: { email: ['Este email ya está registrado'] } }
    }
    throw error
  }
}

export async function deleteUser(userId: string) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin') throw new Error('Unauthorized')

  await prisma.user.update({
    where: { id: userId },
    data: { active: false, deletedAt: new Date() },
  })

  revalidatePath('/dashboard/users')
}

export async function updateUser(userId: string, data: UpdateUserDTO) {
  const session = await getServerSession(authOptions)
  if (!session) throw new Error('Unauthorized')

  const updated = await prisma.user.update({
    where: { id: userId },
    data,
  })

  revalidatePath(`/dashboard/users/${userId}`)
  return updated
}
```

### Usar Server Actions en Client Components
```tsx
'use client'

import { useFormState, useFormStatus } from 'react-dom'
import { createUser } from '@/actions/users'

// BOTÓN con pending state automático:
function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="...">
      {pending ? 'Guardando...' : 'Guardar'}
    </button>
  )
}

// FORMULARIO con useFormState:
const initialState = { success: false, errors: {} }

export function CreateUserForm() {
  const [state, action] = useFormState(createUser, initialState)

  return (
    <form action={action} className="space-y-4">
      <div>
        <input name="name" placeholder="Nombre" className="..." />
        {state.errors?.name && <p className="text-red-500 text-xs">{state.errors.name[0]}</p>}
      </div>
      <div>
        <input name="email" type="email" placeholder="Email" className="..." />
        {state.errors?.email && <p className="text-red-500 text-xs">{state.errors.email[0]}</p>}
      </div>
      <SubmitButton />
    </form>
  )
}

// USAR SERVER ACTION directamente (sin formulario):
'use client'
import { deleteUser } from '@/actions/users'
import { useTransition } from 'react'

function DeleteButton({ userId }: { userId: string }) {
  const [isPending, startTransition] = useTransition()

  return (
    <button
      onClick={() => startTransition(() => deleteUser(userId))}
      disabled={isPending}
      className="text-red-600 disabled:opacity-50"
    >
      {isPending ? 'Eliminando...' : 'Eliminar'}
    </button>
  )
}
```

---

## 🔌 API Routes — Route Handlers

```ts
// app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { z } from 'zod'

// GET /api/users
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = Number(searchParams.get('page')) || 1
    const limit = Number(searchParams.get('limit')) || 20
    const search = searchParams.get('search') || ''

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: { active: true, ...(search && { name: { contains: search } }) },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, email: true, role: true, createdAt: true },
      }),
      prisma.user.count({ where: { active: true } }),
    ])

    return NextResponse.json({
      data: users,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    })
  } catch (error) {
    console.error('GET /api/users error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/users
const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  role: z.enum(['admin', 'user']).default('user'),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const result = createUserSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten() },
        { status: 400 }
      )
    }

    const user = await prisma.user.create({ data: result.data })
    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Email already exists' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

```ts
// app/api/users/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'

interface RouteParams {
  params: { id: string }
}

// GET /api/users/[id]
export async function GET(request: NextRequest, { params }: RouteParams) {
  const user = await prisma.user.findUnique({ where: { id: params.id } })
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(user)
}

// PATCH /api/users/[id]
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const body = await request.json()
  const updated = await prisma.user.update({ where: { id: params.id }, data: body })
  return NextResponse.json(updated)
}

// DELETE /api/users/[id]
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  await prisma.user.update({
    where: { id: params.id },
    data: { active: false, deletedAt: new Date() },
  })
  return new NextResponse(null, { status: 204 })
}
```

---

## 🔐 Middleware — Auth y Protección de Rutas

```ts
// middleware.ts (en la raíz del proyecto)
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

const PUBLIC_ROUTES = ['/', '/login', '/register', '/about', '/pricing']
const AUTH_ROUTES = ['/login', '/register']
const ADMIN_ROUTES = ['/dashboard/admin', '/dashboard/users']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Rutas públicas — no requieren auth:
  if (PUBLIC_ROUTES.some(route => pathname === route)) {
    return NextResponse.next()
  }

  // Verificar token:
  const token = await getToken({ req: request, secret: process.env.JWT_SECRET })

  // Si no hay sesión y la ruta requiere auth:
  if (!token) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Si está autenticado intentando acceder a login/register:
  if (AUTH_ROUTES.includes(pathname)) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Verificar rol admin:
  if (ADMIN_ROUTES.some(route => pathname.startsWith(route))) {
    if (token.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
}
```

---

## 📦 Layout y Metadata

```tsx
// app/layout.tsx — Root layout
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: {
    default: 'Mi App',
    template: '%s | Mi App',  // "Usuarios | Mi App"
  },
  description: 'Descripción de la app para SEO',
  keywords: ['keyword1', 'keyword2'],
  openGraph: {
    title: 'Mi App',
    description: 'Descripción de la app',
    url: 'https://miapp.com',
    siteName: 'Mi App',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mi App',
    description: 'Descripción',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
```

```tsx
// app/(dashboard)/layout.tsx — Dashboard layout
import { Sidebar } from '@/components/sidebar'
import { Header } from '@/components/header'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar user={session.user} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header user={session.user} />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
```

---

## ⚡ Caching y Revalidación

```ts
// FETCH con opciones de cache:

// Sin cache (siempre fresco — como getServerSideProps):
const data = await fetch('/api/data', { cache: 'no-store' })

// Con cache indefinido (como getStaticProps):
const data = await fetch('/api/data', { cache: 'force-cache' })

// Revalidar cada N segundos (ISR):
const data = await fetch('/api/data', { next: { revalidate: 60 } })  // cada 60s

// Revalidar por tag:
const data = await fetch('/api/users', { next: { tags: ['users'] } })

// En Server Action o API Route, revalidar por tag:
import { revalidateTag } from 'next/cache'
revalidateTag('users')  // invalida todos los fetch con tag 'users'

// Revalidar una ruta específica:
import { revalidatePath } from 'next/cache'
revalidatePath('/dashboard/users')
revalidatePath('/dashboard/users', 'layout')  // revalidar layout también

// SEGMENT CONFIG — a nivel de page o layout:
export const dynamic = 'force-dynamic'    // siempre dinámico (no cache)
export const revalidate = 3600            // ISR: revalidar cada hora
export const runtime = 'edge'            // Edge Runtime
```

---

## 🔄 Loading y Suspense

```tsx
// app/dashboard/users/loading.tsx — automático:
export default function UsersLoading() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-48 rounded bg-gray-200 animate-pulse" />
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-gray-100 last:border-0">
            <div className="h-4 w-32 rounded bg-gray-200 animate-pulse" />
            <div className="h-4 w-48 rounded bg-gray-200 animate-pulse" />
            <div className="h-4 w-16 rounded bg-gray-200 animate-pulse ml-auto" />
          </div>
        ))}
      </div>
    </div>
  )
}

// SUSPENSE manual para partes de la página:
import { Suspense } from 'react'

export default async function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1>Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Suspense fallback={<StatCardSkeleton />}>
          <TotalUsersCard />  {/* Server Component async */}
        </Suspense>
        <Suspense fallback={<StatCardSkeleton />}>
          <RevenueCard />
        </Suspense>
        <Suspense fallback={<StatCardSkeleton />}>
          <OrdersCard />
        </Suspense>
      </div>
      <Suspense fallback={<TableSkeleton />}>
        <RecentOrdersTable />
      </Suspense>
    </div>
  )
}
```

---

## ❌ Error Handling

```tsx
// app/dashboard/users/error.tsx — DEBE ser Client Component:
'use client'

import { useEffect } from 'react'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function UsersError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('Users page error:', error)
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="rounded-full bg-red-100 p-4">
        <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.996-.833-2.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      <div className="text-center">
        <h2 className="text-lg font-semibold text-gray-900">Algo salió mal</h2>
        <p className="text-sm text-gray-500 mt-1">{error.message || 'Error inesperado'}</p>
      </div>
      <button
        onClick={reset}
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        Intentar de nuevo
      </button>
    </div>
  )
}

// app/not-found.tsx:
import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-6xl font-bold text-gray-200">404</h1>
      <h2 className="text-xl font-semibold text-gray-900">Página no encontrada</h2>
      <p className="text-gray-500">La página que buscas no existe.</p>
      <Link href="/" className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
        Volver al inicio
      </Link>
    </div>
  )
}
```

---

## 🗃️ Prisma Client Singleton

```ts
// lib/prisma.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

---

## 🌐 Variables de Entorno

```bash
# .env.local (no commitear — agregar a .gitignore)
DATABASE_URL="postgresql://user:password@localhost:5432/mydb"
JWT_SECRET="super-secret-32-chars-minimum-key"
JWT_REFRESH_SECRET="another-secret-32-chars-minimum"

NEXTAUTH_SECRET="nextauth-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Públicas (accesibles en el cliente):
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."

# .env.example (sí commitear — template para equipo):
DATABASE_URL=""
JWT_SECRET=""
NEXTAUTH_SECRET=""
NEXTAUTH_URL=""
NEXT_PUBLIC_APP_URL=""
```

```ts
// Acceso tipado a env vars (con validación en startup):
// lib/env.ts
import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  NEXTAUTH_SECRET: z.string().min(1),
  NEXTAUTH_URL: z.string().url(),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
})

export const env = envSchema.parse(process.env)

// En CLIENT: usar NEXT_PUBLIC_ y validar por separado
const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url(),
})
```

---

## 📦 next.config.js Estándar

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Imágenes de dominios externos:
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.amazonaws.com' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
    ],
    formats: ['image/avif', 'image/webp'],
  },

  // Headers de seguridad:
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },

  // Redirects:
  async redirects() {
    return [
      { source: '/home', destination: '/', permanent: true },
    ]
  },

  // Experimental (Next.js 14):
  experimental: {
    serverActions: { allowedOrigins: ['localhost:3000'] },
  },
}

module.exports = nextConfig
```

---

## 🚀 Optimización de Imágenes

```tsx
import Image from 'next/image'

// IMAGEN CON DIMENSIONES CONOCIDAS:
<Image
  src="/hero.jpg"
  alt="Hero image"
  width={1200}
  height={600}
  priority        // cargar con alta prioridad (above the fold)
  className="rounded-xl object-cover"
/>

// IMAGEN FILL (llena el contenedor padre):
<div className="relative h-64 w-full">
  <Image
    src={product.image}
    alt={product.name}
    fill
    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
    className="object-cover rounded-lg"
  />
</div>

// AVATAR:
<div className="relative h-10 w-10 rounded-full overflow-hidden">
  <Image src={user.avatar} alt={user.name} fill className="object-cover" />
</div>
```

---

## 🧪 Comandos de Desarrollo

```bash
# Desarrollo:
npm run dev               # iniciar servidor de desarrollo

# Build y producción:
npm run build             # compilar para producción
npm run start             # iniciar en producción

# Prisma:
npx prisma generate       # generar cliente (después de cambiar schema)
npx prisma migrate dev    # crear y aplicar migración
npx prisma migrate deploy # aplicar migraciones en producción
npx prisma studio         # UI para explorar la BD
npx prisma db seed        # ejecutar seed

# shadcn/ui:
npx shadcn-ui@latest add [component]

# Type checking:
npx tsc --noEmit          # verificar tipos sin compilar

# Lint:
npm run lint              # ESLint
```
