# Template: CRUD Completo — Next.js 14 + Prisma

> Copiar, reemplazar "Product/product/productos" con tu entidad.

---

## Schema Prisma

```prisma
model Product {
  id          String   @id @default(cuid())
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  deletedAt   DateTime?

  name        String
  description String?
  price       Float
  stock       Int      @default(0)
  active      Boolean  @default(true)
  imageUrl    String?

  userId      String
  user        User     @relation(fields: [userId], references: [id])

  @@index([userId])
  @@index([active])
  @@map("products")
}
```

---

## API Route — /api/products

```ts
// app/api/products/route.ts
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { ok, created, paginated, badRequest, unauthorized, serverError } from '@/lib/api-response'
import { Prisma } from '@prisma/client'

const createSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().max(2000).optional(),
  price: z.number().min(0),
  stock: z.number().int().min(0).default(0),
  imageUrl: z.string().url().optional(),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return unauthorized()

    const { searchParams } = new URL(request.url)
    const page = Math.max(1, Number(searchParams.get('page')) || 1)
    const limit = Math.min(100, Number(searchParams.get('limit')) || 20)
    const search = searchParams.get('search') || ''

    const where: Prisma.ProductWhereInput = {
      userId: session.user.id,
      deletedAt: null,
      active: true,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    }

    const [products, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ])

    return paginated(products, total, page, limit)
  } catch (error) {
    console.error('GET /api/products:', error)
    return serverError()
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return unauthorized()

    const body = await request.json().catch(() => null)
    if (!body) return badRequest('Invalid JSON')

    const result = createSchema.safeParse(body)
    if (!result.success) return badRequest('Validation failed', result.error.flatten().fieldErrors)

    const product = await prisma.product.create({
      data: { ...result.data, userId: session.user.id },
    })

    return created(product)
  } catch (error) {
    console.error('POST /api/products:', error)
    return serverError()
  }
}
```

---

## API Route — /api/products/[id]

```ts
// app/api/products/[id]/route.ts
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { ok, noContent, badRequest, unauthorized, forbidden, notFound, serverError } from '@/lib/api-response'

type RouteContext = { params: { id: string } }

const updateSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  description: z.string().max(2000).optional(),
  price: z.number().min(0).optional(),
  stock: z.number().int().min(0).optional(),
  active: z.boolean().optional(),
  imageUrl: z.string().url().optional(),
})

export async function GET(_: NextRequest, { params }: RouteContext) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return unauthorized()

    const product = await prisma.product.findFirst({
      where: { id: params.id, deletedAt: null },
    })

    if (!product) return notFound('Product')
    if (product.userId !== session.user.id && session.user.role !== 'ADMIN') return forbidden()

    return ok(product)
  } catch (error) {
    console.error('GET /api/products/[id]:', error)
    return serverError()
  }
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return unauthorized()

    const product = await prisma.product.findFirst({ where: { id: params.id, deletedAt: null } })
    if (!product) return notFound('Product')
    if (product.userId !== session.user.id && session.user.role !== 'ADMIN') return forbidden()

    const body = await request.json().catch(() => null)
    if (!body) return badRequest('Invalid JSON')

    const result = updateSchema.safeParse(body)
    if (!result.success) return badRequest('Validation failed', result.error.flatten().fieldErrors)

    const updated = await prisma.product.update({
      where: { id: params.id },
      data: result.data,
    })

    return ok(updated)
  } catch (error) {
    console.error('PATCH /api/products/[id]:', error)
    return serverError()
  }
}

export async function DELETE(_: NextRequest, { params }: RouteContext) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return unauthorized()

    const product = await prisma.product.findFirst({ where: { id: params.id, deletedAt: null } })
    if (!product) return notFound('Product')
    if (product.userId !== session.user.id && session.user.role !== 'ADMIN') return forbidden()

    await prisma.product.update({
      where: { id: params.id },
      data: { deletedAt: new Date(), active: false },
    })

    return noContent()
  } catch (error) {
    console.error('DELETE /api/products/[id]:', error)
    return serverError()
  }
}
```

---

## Server Action

```ts
// actions/products.ts
'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(2),
  price: z.coerce.number().min(0),
  stock: z.coerce.number().int().min(0),
})

export async function createProduct(formData: FormData) {
  const session = await getServerSession(authOptions)
  if (!session) throw new Error('Unauthorized')

  const result = schema.safeParse(Object.fromEntries(formData))
  if (!result.success) return { error: result.error.flatten().fieldErrors }

  await prisma.product.create({
    data: { ...result.data, userId: session.user.id },
  })

  revalidatePath('/dashboard/products')
  return { success: true }
}

export async function deleteProduct(id: string) {
  const session = await getServerSession(authOptions)
  if (!session) throw new Error('Unauthorized')

  const product = await prisma.product.findUnique({ where: { id } })
  if (!product || product.userId !== session.user.id) throw new Error('Forbidden')

  await prisma.product.update({
    where: { id },
    data: { deletedAt: new Date() },
  })

  revalidatePath('/dashboard/products')
}
```

---

## Página Server Component

```tsx
// app/(dashboard)/products/page.tsx
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { ProductsTable } from '@/components/products/products-table'
import { CreateProductButton } from '@/components/products/create-product-button'

export const metadata = { title: 'Productos | Dashboard' }

interface PageProps {
  searchParams: { page?: string; search?: string }
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const page = Number(searchParams.page) || 1
  const search = searchParams.search || ''
  const limit = 20

  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where: { userId: session.user.id, deletedAt: null, active: true,
        ...(search && { OR: [{ name: { contains: search, mode: 'insensitive' } }] }),
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where: { userId: session.user.id, deletedAt: null } }),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Productos</h1>
        <CreateProductButton />
      </div>
      <ProductsTable products={products} total={total} page={page} limit={limit} />
    </div>
  )
}
```

---

## Componente Client — Tabla con acciones

```tsx
// components/products/products-table.tsx
'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { deleteProduct } from '@/actions/products'
import { toast } from 'sonner'
import { formatCurrency } from '@/lib/utils'

interface Product { id: string; name: string; price: number; stock: number; active: boolean }

interface Props {
  products: Product[]
  total: number
  page: number
  limit: number
}

export function ProductsTable({ products, total, page, limit }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este producto?')) return
    setDeletingId(id)
    startTransition(async () => {
      try {
        await deleteProduct(id)
        toast.success('Producto eliminado')
        router.refresh()
      } catch {
        toast.error('Error al eliminar')
      } finally {
        setDeletingId(null)
      }
    })
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Precio</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {products.map(product => (
            <tr key={product.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 font-medium text-gray-900">{product.name}</td>
              <td className="px-4 py-3 text-gray-600">{formatCurrency(product.price)}</td>
              <td className="px-4 py-3 text-gray-600">{product.stock}</td>
              <td className="px-4 py-3 text-right space-x-2">
                <button
                  onClick={() => router.push(`/dashboard/products/${product.id}/edit`)}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(product.id)}
                  disabled={isPending && deletingId === product.id}
                  className="text-red-600 hover:text-red-700 text-sm font-medium disabled:opacity-50"
                >
                  {deletingId === product.id ? 'Eliminando...' : 'Eliminar'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {products.length === 0 && (
        <div className="py-12 text-center text-gray-500">No hay productos</div>
      )}
    </div>
  )
}
```
