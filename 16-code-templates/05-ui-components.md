# Template: Componentes UI Reutilizables

> Componentes listos para copiar. Stack: React + Tailwind + shadcn/ui + Framer Motion.

---

## 1. EMPTY STATE

```tsx
// components/ui/empty-state.tsx
import { LucideIcon } from 'lucide-react'
import { Button } from './button'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: { label: string; onClick: () => void }
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="rounded-full bg-gray-100 p-4 dark:bg-gray-800">
        <Icon className="h-8 w-8 text-gray-400" />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 max-w-sm">{description}</p>
      {action && (
        <Button onClick={action.onClick} className="mt-6">
          {action.label}
        </Button>
      )}
    </div>
  )
}

// Uso:
<EmptyState
  icon={Package}
  title="No hay productos"
  description="Crea tu primer producto para empezar a vender."
  action={{ label: 'Crear producto', onClick: () => router.push('/products/new') }}
/>
```

---

## 2. LOADING SKELETON

```tsx
// components/ui/skeleton.tsx (ya viene en shadcn)
import { cn } from '@/lib/utils'

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn('animate-pulse rounded-md bg-gray-200 dark:bg-gray-800', className)} />
  )
}

// Skeleton de card:
export function CardSkeleton() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-4">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-4/5" />
    </div>
  )
}

// Skeleton de tabla:
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      <Skeleton className="h-10 w-full" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full" />
      ))}
    </div>
  )
}
```

---

## 3. CONFIRMATION DIALOG

```tsx
// components/ui/confirm-dialog.tsx
'use client'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from './button'
import { ReactNode } from 'react'

interface ConfirmDialogProps {
  trigger: ReactNode
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'destructive' | 'default'
  onConfirm: () => void | Promise<void>
}

export function ConfirmDialog({
  trigger, title, description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'destructive',
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={variant === 'destructive' ? 'bg-red-600 hover:bg-red-700' : ''}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

// Uso:
<ConfirmDialog
  trigger={<Button variant="destructive" size="sm">Eliminar</Button>}
  title="¿Eliminar producto?"
  description="Esta acción no se puede deshacer."
  confirmLabel="Sí, eliminar"
  onConfirm={() => handleDelete(product.id)}
/>
```

---

## 4. DATA TABLE CON PAGINACIÓN

```tsx
// components/ui/data-table.tsx
'use client'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './button'

interface Column<T> {
  key: keyof T | string
  header: string
  render?: (row: T) => React.ReactNode
  className?: string
}

interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  total: number
  page: number
  limit: number
  isLoading?: boolean
}

export function DataTable<T extends { id: string }>({
  data, columns, total, page, limit, isLoading,
}: DataTableProps<T>) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const totalPages = Math.ceil(total / limit)

  function goToPage(newPage: number) {
    const params = new URLSearchParams(searchParams)
    params.set('page', String(newPage))
    router.push(`${pathname}?${params.toString()}`)
  }

  if (isLoading) return <TableSkeleton rows={limit} />

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800/50">
            <tr>
              {columns.map(col => (
                <th
                  key={String(col.key)}
                  className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 ${col.className ?? ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-12 text-center text-gray-400">
                  No hay datos
                </td>
              </tr>
            ) : (
              data.map(row => (
                <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  {columns.map(col => (
                    <td key={String(col.key)} className={`px-4 py-3 text-gray-700 dark:text-gray-300 ${col.className ?? ''}`}>
                      {col.render ? col.render(row) : String((row as any)[col.key] ?? '')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
          <span>{total} resultados · Página {page} de {totalPages}</span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline" size="sm"
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline" size="sm"
              onClick={() => goToPage(page + 1)}
              disabled={page >= totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

// Uso:
const columns = [
  { key: 'name', header: 'Nombre' },
  { key: 'price', header: 'Precio', render: (row) => formatCurrency(row.price) },
  { key: 'status', header: 'Estado', render: (row) => <Badge>{row.status}</Badge> },
  {
    key: 'actions', header: '', className: 'text-right',
    render: (row) => (
      <ConfirmDialog
        trigger={<Button variant="ghost" size="sm">Eliminar</Button>}
        title="¿Eliminar?"
        description="Acción irreversible."
        onConfirm={() => deleteProduct(row.id)}
      />
    ),
  },
]

<DataTable data={products} columns={columns} total={total} page={page} limit={20} />
```

---

## 5. SEARCH INPUT CON DEBOUNCE

```tsx
// components/ui/search-input.tsx
'use client'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'

export function SearchInput({ placeholder = 'Buscar...' }: { placeholder?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [value, setValue] = useState(searchParams.get('search') ?? '')

  const updateSearch = useCallback((term: string) => {
    const params = new URLSearchParams(searchParams)
    if (term) {
      params.set('search', term)
      params.set('page', '1')
    } else {
      params.delete('search')
    }
    router.push(`${pathname}?${params.toString()}`)
  }, [router, pathname, searchParams])

  useEffect(() => {
    const timer = setTimeout(() => updateSearch(value), 300)
    return () => clearTimeout(timer)
  }, [value, updateSearch])

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
      <input
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder={placeholder}
        className="w-64 rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-9 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900"
      />
      {value && (
        <button
          onClick={() => { setValue(''); updateSearch('') }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
```

---

## 6. BADGE / STATUS PILL

```tsx
// components/ui/status-badge.tsx
import { cn } from '@/lib/utils'

type StatusVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const variants: Record<StatusVariant, string> = {
  success: 'bg-green-50 text-green-700 ring-green-600/20',
  warning: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20',
  danger:  'bg-red-50 text-red-700 ring-red-600/20',
  info:    'bg-blue-50 text-blue-700 ring-blue-600/20',
  neutral: 'bg-gray-50 text-gray-700 ring-gray-600/20',
}

export function StatusBadge({ label, variant }: { label: string; variant: StatusVariant }) {
  return (
    <span className={cn(
      'inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset',
      variants[variant]
    )}>
      {label}
    </span>
  )
}

// Uso con mapeo de estado:
const STATUS_MAP: Record<string, { label: string; variant: StatusVariant }> = {
  ACTIVE:    { label: 'Activo',   variant: 'success' },
  INACTIVE:  { label: 'Inactivo', variant: 'neutral' },
  PENDING:   { label: 'Pendiente',variant: 'warning' },
  CANCELLED: { label: 'Cancelado',variant: 'danger' },
}

<StatusBadge {...STATUS_MAP[user.status]} />
```

---

## 7. FORM DE CREACIÓN/EDICIÓN UNIFICADO

```tsx
// components/products/product-form.tsx
'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

const schema = z.object({
  name: z.string().min(2, 'Mínimo 2 caracteres').max(200),
  description: z.string().max(2000).optional(),
  price: z.coerce.number().min(0, 'Debe ser positivo'),
  stock: z.coerce.number().int().min(0),
})

type FormValues = z.infer<typeof schema>

interface ProductFormProps {
  defaultValues?: Partial<FormValues>
  productId?: string  // si existe = modo edición
}

export function ProductForm({ defaultValues, productId }: ProductFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const isEditing = !!productId

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      stock: 0,
      ...defaultValues,
    },
  })

  async function onSubmit(data: FormValues) {
    setLoading(true)
    try {
      const url = isEditing ? `/api/products/${productId}` : '/api/products'
      const method = isEditing ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Error al guardar')
      }

      toast.success(isEditing ? 'Producto actualizado' : 'Producto creado')
      router.push('/dashboard/products')
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error inesperado')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
        <FormField control={form.control} name="name" render={({ field }) => (
          <FormItem>
            <FormLabel>Nombre *</FormLabel>
            <FormControl><Input {...field} placeholder="Nombre del producto" /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem>
            <FormLabel>Descripción</FormLabel>
            <FormControl><Textarea {...field} rows={3} placeholder="Descripción opcional" /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="price" render={({ field }) => (
            <FormItem>
              <FormLabel>Precio *</FormLabel>
              <FormControl><Input {...field} type="number" step="0.01" min="0" /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="stock" render={({ field }) => (
            <FormItem>
              <FormLabel>Stock *</FormLabel>
              <FormControl><Input {...field} type="number" min="0" /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={loading}>
            {loading ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear producto'}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancelar
          </Button>
        </div>
      </form>
    </Form>
  )
}
```
