# State Management — Zustand + TanStack Query

> Regla IA: Server state → TanStack Query. Client state global → Zustand. Local state → useState.

---

## 1. CUÁNDO USAR CADA UNO

```
useState        → Estado local de un componente (form inputs, toggles, counters)
useReducer      → Estado local complejo con múltiples sub-valores
Context API     → Estado global SIMPLE que cambia poco (tema, idioma, user)
Zustand         → Estado global complejo del cliente (UI state, carrito, filtros)
TanStack Query  → TODO lo que viene del servidor (fetch, cache, sync)
```

---

## 2. ZUSTAND — Store Completo

```ts
// stores/cart-store.ts
import { create } from 'zustand'
import { persist, devtools } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  image?: string
}

interface CartStore {
  items: CartItem[]
  isOpen: boolean

  // Actions:
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  toggleCart: () => void

  // Computed:
  total: () => number
  itemCount: () => number
}

export const useCartStore = create<CartStore>()(
  devtools(
    persist(
      immer((set, get) => ({
        items: [],
        isOpen: false,

        addItem: (newItem) =>
          set((state) => {
            const existing = state.items.find(i => i.id === newItem.id)
            if (existing) {
              existing.quantity += 1
            } else {
              state.items.push({ ...newItem, quantity: 1 })
            }
          }),

        removeItem: (id) =>
          set((state) => {
            state.items = state.items.filter(i => i.id !== id)
          }),

        updateQuantity: (id, quantity) =>
          set((state) => {
            if (quantity <= 0) {
              state.items = state.items.filter(i => i.id !== id)
              return
            }
            const item = state.items.find(i => i.id === id)
            if (item) item.quantity = quantity
          }),

        clearCart: () => set((state) => { state.items = [] }),

        toggleCart: () => set((state) => { state.isOpen = !state.isOpen }),

        total: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

        itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      })),
      {
        name: 'cart-storage',          // key en localStorage
        partialize: (state) => ({      // solo persistir items, no isOpen
          items: state.items,
        }),
      }
    )
  )
)
```

### Uso en componentes
```tsx
'use client'
import { useCartStore } from '@/stores/cart-store'

export function CartButton() {
  // Seleccionar solo lo necesario — evita re-renders:
  const itemCount = useCartStore(state => state.itemCount())
  const toggleCart = useCartStore(state => state.toggleCart)

  return (
    <button onClick={toggleCart} className="relative">
      Carrito
      {itemCount > 0 && (
        <span className="absolute -top-2 -right-2 rounded-full bg-red-500 px-1.5 text-xs text-white">
          {itemCount}
        </span>
      )}
    </button>
  )
}

export function AddToCartButton({ product }: { product: Product }) {
  const addItem = useCartStore(state => state.addItem)

  return (
    <button onClick={() => addItem({ id: product.id, name: product.name, price: product.price })}>
      Agregar al carrito
    </button>
  )
}
```

---

## 3. TANSTACK QUERY — Server State

### Setup
```tsx
// app/providers.tsx
'use client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState } from 'react'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,      // 1 minuto
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  }))

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
```

### Queries
```ts
// hooks/queries/use-products.ts
import { useQuery, useInfiniteQuery } from '@tanstack/react-query'

export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (filters: ProductFilters) => [...productKeys.lists(), filters] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
}

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: productKeys.list(filters),
    queryFn: () => fetchProducts(filters),
    staleTime: 5 * 60 * 1000,  // 5 minutos
  })
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => fetchProduct(id),
    enabled: !!id,  // no ejecutar si id es vacío
  })
}

// Infinite scroll:
export function useInfiniteProducts() {
  return useInfiniteQuery({
    queryKey: productKeys.lists(),
    queryFn: ({ pageParam = 1 }) => fetchProducts({ page: pageParam }),
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    initialPageParam: 1,
  })
}
```

### Mutations con Optimistic Updates
```ts
// hooks/mutations/use-update-product.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { productKeys } from '../queries/use-products'

export function useUpdateProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProductDTO }) =>
      updateProduct(id, data),

    // Optimistic update — actualiza UI antes de que el server responda:
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: productKeys.detail(id) })

      const previousProduct = queryClient.getQueryData(productKeys.detail(id))

      queryClient.setQueryData(productKeys.detail(id), (old: Product) => ({
        ...old,
        ...data,
      }))

      return { previousProduct }
    },

    // Si falla, revertir:
    onError: (err, { id }, context) => {
      queryClient.setQueryData(productKeys.detail(id), context?.previousProduct)
    },

    // Siempre refrescar del servidor al final:
    onSettled: (data, error, { id }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: productKeys.lists() })
    },
  })
}
```

---

## 4. CONTEXT API — Para Estado Simple

```tsx
// contexts/theme-context.tsx
'use client'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type Theme = 'light' | 'dark' | 'system'

interface ThemeContextValue {
  theme: Theme
  setTheme: (theme: Theme) => void
  resolvedTheme: 'light' | 'dark'
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('system')
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    const stored = localStorage.getItem('theme') as Theme
    if (stored) setThemeState(stored)
  }, [])

  useEffect(() => {
    const isDark = theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    setResolvedTheme(isDark ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', isDark)
  }, [theme])

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme)
    localStorage.setItem('theme', newTheme)
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
```

---

## 5. REGLAS RÁPIDAS

| Situación | Solución |
|-----------|---------|
| Input de formulario | `useState` local |
| Modal abierto/cerrado | `useState` local |
| Datos del servidor | TanStack Query |
| Carrito de compras | Zustand + persist |
| Filtros de búsqueda en URL | `useSearchParams` + router |
| Tema oscuro/claro | Context API o Zustand |
| Auth user actual | Context API (NextAuth session) |
| Notificaciones toast | Zustand o librería (sonner) |
