# React 18 — Referencia Completa

> Stack: React 18 + TypeScript + Next.js 14 App Router
> Regla IA: Siempre componentes funcionales. Nunca class components. Siempre tipar props con TypeScript.

---

## 🧩 Anatomía de un Componente

```tsx
// ESTRUCTURA ESTÁNDAR de un componente:
import { useState, useEffect, useCallback } from 'react'

// 1. Tipos primero:
interface ProductCardProps {
  product: Product
  onAddToCart: (id: string) => void
  isLoading?: boolean
  className?: string
}

// 2. Componente con destructuring de props:
export function ProductCard({ product, onAddToCart, isLoading = false, className }: ProductCardProps) {
  // 3. Estado local
  const [quantity, setQuantity] = useState(1)

  // 4. Efectos
  useEffect(() => {
    // solo si se necesita
  }, [])

  // 5. Handlers (fuera del return)
  const handleAddToCart = useCallback(() => {
    onAddToCart(product.id)
  }, [product.id, onAddToCart])

  // 6. Render con early returns:
  if (isLoading) return <ProductCardSkeleton />
  if (!product) return null

  // 7. JSX limpio:
  return (
    <div className={cn('rounded-xl border border-gray-200 bg-white p-4', className)}>
      <h3 className="font-semibold text-gray-900">{product.name}</h3>
      <p className="text-gray-500 text-sm">{product.description}</p>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-lg font-bold">${product.price}</span>
        <button onClick={handleAddToCart} disabled={isLoading}>
          Agregar
        </button>
      </div>
    </div>
  )
}
```

---

## 🪝 useState — Guía Completa

```tsx
// PRIMITIVOS:
const [count, setCount] = useState(0)
const [name, setName] = useState('')
const [isOpen, setIsOpen] = useState(false)
const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

// OBJETOS (siempre spread para mantener propiedades):
const [user, setUser] = useState({ name: '', email: '', role: 'user' })
setUser(prev => ({ ...prev, name: 'Ana' }))  // ✅ spread
setUser({ name: 'Ana' })                      // ❌ pierde email y role

// ARRAYS:
const [items, setItems] = useState<string[]>([])

// Agregar:
setItems(prev => [...prev, nuevoItem])

// Eliminar por índice:
setItems(prev => prev.filter((_, i) => i !== indexAEliminar))

// Eliminar por valor:
setItems(prev => prev.filter(item => item !== valorAEliminar))

// Actualizar por índice:
setItems(prev => prev.map((item, i) => i === index ? nuevoValor : item))

// LAZY INITIALIZATION (para cálculos costosos):
const [data, setData] = useState(() => {
  const saved = localStorage.getItem('data')
  return saved ? JSON.parse(saved) : defaultData
})

// ESTADO DERIVADO — NO usar useState para valores que se calculan de otros:
// ❌ MAL:
const [fullName, setFullName] = useState('')
useEffect(() => setFullName(`${firstName} ${lastName}`), [firstName, lastName])

// ✅ BIEN — calcular directamente:
const fullName = `${firstName} ${lastName}`

// TOGGLE PATTERN:
const [isVisible, setIsVisible] = useState(false)
const toggle = () => setIsVisible(prev => !prev)  // ✅ usar función para fiabilidad
```

---

## 🪝 useEffect — Guía Completa

```tsx
// REGLAS DE USEEFFECT:
// 1. Siempre incluir todas las dependencias que se usan dentro
// 2. Siempre limpiar subscriptions, timers, event listeners
// 3. Si el efecto solo depende de props/state que no cambian → puede ser incorrecto el diseño

// EJECUTAR UNA VEZ al montar:
useEffect(() => {
  fetchData()
}, [])  // [] = solo al montar

// EJECUTAR cuando cambia una dependencia:
useEffect(() => {
  if (userId) {
    fetchUser(userId)
  }
}, [userId])  // corre cuando userId cambia

// CON CLEANUP (event listeners, timers, subscriptions):
useEffect(() => {
  const handleResize = () => setWindowWidth(window.innerWidth)
  window.addEventListener('resize', handleResize)
  
  return () => {
    window.removeEventListener('resize', handleResize)  // cleanup obligatorio
  }
}, [])

// ABORT FETCH (cancelar petición si el componente se desmonta):
useEffect(() => {
  const controller = new AbortController()
  
  async function loadData() {
    try {
      const res = await fetch('/api/data', { signal: controller.signal })
      const data = await res.json()
      setData(data)
    } catch (error) {
      if (error.name !== 'AbortError') {
        setError(error)
      }
    }
  }
  
  loadData()
  return () => controller.abort()  // cancelar al desmontar
}, [])

// SINCRONIZAR CON LOCALSTORAGE:
useEffect(() => {
  localStorage.setItem('preferences', JSON.stringify(preferences))
}, [preferences])

// DEBOUNCE DENTRO DE USEEFFECT:
useEffect(() => {
  const timer = setTimeout(() => {
    if (searchQuery) fetchResults(searchQuery)
  }, 300)
  return () => clearTimeout(timer)  // cleanup cancela el timer anterior
}, [searchQuery])

// ANTI-PATRONES A EVITAR:
// ❌ No usar useEffect para manejar eventos de usuario:
useEffect(() => {
  // MAL: esto debería ir en el onClick handler
  if (buttonClicked) doSomething()
}, [buttonClicked])

// ❌ No usar useEffect para calcular estado derivado:
useEffect(() => {
  setTotal(items.reduce((sum, item) => sum + item.price, 0))
}, [items])
// ✅ Calcular directo: const total = items.reduce(...)
```

---

## 🪝 useCallback y useMemo

```tsx
// REGLA: No usar prematuramente. Solo cuando haya un problema real de rendimiento.

// useCallback — memoizar funciones (evitar re-renders de hijos que la reciben como prop):
const handleSubmit = useCallback(async (data: FormData) => {
  setLoading(true)
  try {
    await createUser(data)
    router.push('/dashboard')
  } catch (error) {
    setError(error.message)
  } finally {
    setLoading(false)
  }
}, [router])  // dependencias de la función

// useMemo — memoizar valores calculados costosos:
const sortedAndFilteredProducts = useMemo(() =>
  products
    .filter(p => p.category === selectedCategory)
    .sort((a, b) => a.price - b.price),
  [products, selectedCategory]
)

// useMemo para evitar re-crear objetos (cuando se pasan como prop a componentes memo):
const chartConfig = useMemo(() => ({
  type: 'bar',
  colors: ['#3b82f6', '#10b981'],
  animated: true,
}), [])  // sin dependencias = se crea una sola vez

// ¿Cuándo NO usar useMemo?
// - Para cálculos simples (suma de un array pequeño, concatenar strings)
// - Cuando el componente no tiene problemas de rendimiento medidos
// - Cuando las dependencias cambian tan frecuente que no hay beneficio de caché
```

---

## 🪝 useRef

```tsx
// CASO 1 — Referenciar DOM element:
const inputRef = useRef<HTMLInputElement>(null)

function focusInput() {
  inputRef.current?.focus()
}

return <input ref={inputRef} type="text" />

// CASO 2 — Guardar valor que NO causa re-render:
const intervalRef = useRef<NodeJS.Timeout | null>(null)

useEffect(() => {
  intervalRef.current = setInterval(() => {
    // hacer algo
  }, 1000)
  return () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
  }
}, [])

// CASO 3 — Valor previo:
function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T>()
  useEffect(() => { ref.current = value }, [value])
  return ref.current
}

// CASO 4 — Flag de si el componente está montado:
const isMountedRef = useRef(true)
useEffect(() => {
  return () => { isMountedRef.current = false }
}, [])

// En async:
if (isMountedRef.current) setData(result)
```

---

## 🪝 useContext — Estado Global Simple

```tsx
// 1. Crear context con tipo y valor por defecto:
interface ThemeContextType {
  theme: 'light' | 'dark'
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | null>(null)

// 2. Provider:
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

// 3. Hook personalizado (encapsula el error de null):
export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within ThemeProvider')
  return context
}

// 4. Uso en componente:
function Header() {
  const { theme, toggleTheme } = useTheme()
  return (
    <header className={theme === 'dark' ? 'bg-gray-900' : 'bg-white'}>
      <button onClick={toggleTheme}>Toggle theme</button>
    </header>
  )
}
```

---

## 🪝 useReducer — Estado Complejo

```tsx
// Usar useReducer cuando:
// - El estado tiene múltiples sub-valores relacionados
// - El siguiente estado depende del anterior de forma compleja
// - Hay múltiples acciones posibles

type CartState = {
  items: CartItem[]
  total: number
  count: number
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' }

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.items.find(i => i.id === action.payload.id)
      const items = existing
        ? state.items.map(i => i.id === action.payload.id ? { ...i, quantity: i.quantity + 1 } : i)
        : [...state.items, { ...action.payload, quantity: 1 }]
      return {
        items,
        count: items.reduce((sum, i) => sum + i.quantity, 0),
        total: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      }
    }
    case 'REMOVE_ITEM': {
      const items = state.items.filter(i => i.id !== action.payload)
      return {
        items,
        count: items.reduce((sum, i) => sum + i.quantity, 0),
        total: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      }
    }
    case 'CLEAR_CART':
      return { items: [], total: 0, count: 0 }
    default:
      return state
  }
}

// Uso:
const [cart, dispatch] = useReducer(cartReducer, { items: [], total: 0, count: 0 })
dispatch({ type: 'ADD_ITEM', payload: product })
dispatch({ type: 'REMOVE_ITEM', payload: productId })
```

---

## 🏗️ Patrones de Componentes

### Componente con todos los estados (loading/error/empty/data)
```tsx
interface DataComponentProps {
  userId: string
}

export function UserProfile({ userId }: DataComponentProps) {
  const { data: user, isLoading, error } = useUser(userId)

  if (isLoading) return <UserProfileSkeleton />

  if (error) return (
    <div className="rounded-lg bg-red-50 p-4 text-red-700">
      <p className="font-medium">Error al cargar el perfil</p>
      <p className="text-sm">{error.message}</p>
    </div>
  )

  if (!user) return (
    <div className="text-center py-12 text-gray-500">
      <p>Usuario no encontrado</p>
    </div>
  )

  return (
    <div>
      <h1>{user.name}</h1>
      <p>{user.email}</p>
    </div>
  )
}
```

### Compound Components (componentes composables)
```tsx
// Patrón para componentes como <Select>, <Tabs>, <Accordion>:
interface TabsContextType {
  activeTab: string
  setActiveTab: (tab: string) => void
}

const TabsContext = createContext<TabsContextType | null>(null)

function Tabs({ children, defaultTab }: { children: React.ReactNode; defaultTab: string }) {
  const [activeTab, setActiveTab] = useState(defaultTab)
  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      <div>{children}</div>
    </TabsContext.Provider>
  )
}

function TabsList({ children }: { children: React.ReactNode }) {
  return <div className="flex border-b border-gray-200">{children}</div>
}

function TabsTrigger({ value, children }: { value: string; children: React.ReactNode }) {
  const ctx = useContext(TabsContext)!
  return (
    <button
      onClick={() => ctx.setActiveTab(value)}
      className={cn(
        'px-4 py-2 text-sm font-medium border-b-2 -mb-px',
        ctx.activeTab === value ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-600'
      )}
    >
      {children}
    </button>
  )
}

function TabsContent({ value, children }: { value: string; children: React.ReactNode }) {
  const ctx = useContext(TabsContext)!
  if (ctx.activeTab !== value) return null
  return <div className="py-4">{children}</div>
}

// Asignar sub-componentes:
Tabs.List = TabsList
Tabs.Trigger = TabsTrigger
Tabs.Content = TabsContent

// Uso:
<Tabs defaultTab="profile">
  <Tabs.List>
    <Tabs.Trigger value="profile">Perfil</Tabs.Trigger>
    <Tabs.Trigger value="settings">Configuración</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="profile"><ProfileForm /></Tabs.Content>
  <Tabs.Content value="settings"><SettingsForm /></Tabs.Content>
</Tabs>
```

### Render Props
```tsx
// Para compartir lógica stateful:
interface MousePosition { x: number; y: number }

function MouseTracker({ children }: { children: (pos: MousePosition) => React.ReactNode }) {
  const [position, setPosition] = useState<MousePosition>({ x: 0, y: 0 })
  
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    setPosition({ x: e.clientX, y: e.clientY })
  }, [])

  return (
    <div onMouseMove={handleMouseMove}>
      {children(position)}
    </div>
  )
}

// Uso:
<MouseTracker>
  {({ x, y }) => <p>Mouse: {x}, {y}</p>}
</MouseTracker>
```

---

## 🪝 Custom Hooks — Patrones Esenciales

### useFetch — Fetching de datos
```tsx
interface UseFetchState<T> {
  data: T | null
  isLoading: boolean
  error: Error | null
  refetch: () => void
}

function useFetch<T>(url: string): UseFetchState<T> {
  const [data, setData] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [trigger, setTrigger] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)
    setError(null)

    fetch(url, { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then(setData)
      .catch(err => {
        if (err.name !== 'AbortError') setError(err)
      })
      .finally(() => setIsLoading(false))

    return () => controller.abort()
  }, [url, trigger])

  const refetch = useCallback(() => setTrigger(t => t + 1), [])
  return { data, isLoading, error, refetch }
}
```

### useForm — Formularios sin librería
```tsx
function useForm<T extends Record<string, unknown>>(initialValues: T) {
  const [values, setValues] = useState<T>(initialValues)
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const setValue = useCallback((field: keyof T, value: unknown) => {
    setValues(prev => ({ ...prev, [field]: value }))
    setErrors(prev => ({ ...prev, [field]: undefined }))
  }, [])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const finalValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    setValue(name as keyof T, finalValue)
  }, [setValue])

  const reset = useCallback(() => {
    setValues(initialValues)
    setErrors({})
  }, [initialValues])

  const handleSubmit = useCallback((onSubmit: (values: T) => Promise<void>, validate?: (values: T) => Partial<Record<keyof T, string>>) =>
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (validate) {
        const validationErrors = validate(values)
        if (Object.keys(validationErrors).length > 0) {
          setErrors(validationErrors)
          return
        }
      }
      setIsSubmitting(true)
      try {
        await onSubmit(values)
      } finally {
        setIsSubmitting(false)
      }
    }, [values])

  return { values, errors, isSubmitting, setValue, handleChange, handleSubmit, reset }
}

// USO:
const form = useForm({ email: '', password: '' })
<form onSubmit={form.handleSubmit(async (data) => {
  await login(data)
})}>
  <input name="email" value={form.values.email} onChange={form.handleChange} />
  {form.errors.email && <p className="text-red-500">{form.errors.email}</p>}
</form>
```

### useLocalStorage — Persistencia
```tsx
function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch {
      return initialValue
    }
  })

  const setStoredValue = useCallback((newValue: T | ((prev: T) => T)) => {
    setValue(prev => {
      const valueToStore = typeof newValue === 'function' ? (newValue as (prev: T) => T)(prev) : newValue
      try {
        localStorage.setItem(key, JSON.stringify(valueToStore))
      } catch (error) {
        console.error('useLocalStorage set error:', error)
      }
      return valueToStore
    })
  }, [key])

  const remove = useCallback(() => {
    localStorage.removeItem(key)
    setValue(initialValue)
  }, [key, initialValue])

  return [value, setStoredValue, remove] as const
}
```

### useDebounce
```tsx
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}

// Uso:
const [search, setSearch] = useState('')
const debouncedSearch = useDebounce(search, 300)
useEffect(() => {
  if (debouncedSearch) fetchResults(debouncedSearch)
}, [debouncedSearch])
```

### useMediaQuery — Responsive en JS
```tsx
function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia(query)
    setMatches(mq.matches)
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [query])

  return matches
}

// Uso:
const isMobile = useMediaQuery('(max-width: 768px)')
const isDesktop = useMediaQuery('(min-width: 1024px)')
const prefersDark = useMediaQuery('(prefers-color-scheme: dark)')
```

### useClickOutside
```tsx
function useClickOutside(ref: React.RefObject<HTMLElement>, callback: () => void) {
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        callback()
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [ref, callback])
}

// Uso:
const dropdownRef = useRef<HTMLDivElement>(null)
useClickOutside(dropdownRef, () => setIsOpen(false))
```

---

## ⚡ Rendimiento — React.memo y Optimización

```tsx
// React.memo — evitar re-render si las props no cambiaron:
const ProductCard = React.memo(function ProductCard({ product, onAdd }: ProductCardProps) {
  return <div>...</div>
})

// Con comparador personalizado:
const ProductCard = React.memo(
  function ProductCard({ product, onAdd }: ProductCardProps) {
    return <div>...</div>
  },
  (prevProps, nextProps) => prevProps.product.id === nextProps.product.id
)

// LAZY LOADING de componentes:
const HeavyChart = React.lazy(() => import('./HeavyChart'))

function Dashboard() {
  return (
    <Suspense fallback={<div className="h-64 bg-gray-100 animate-pulse rounded-xl" />}>
      <HeavyChart />
    </Suspense>
  )
}

// VIRTUALIZACIÓN para listas largas (con react-window):
// import { FixedSizeList } from 'react-window'
// <FixedSizeList height={600} itemCount={items.length} itemSize={72} width="100%">
//   {({ index, style }) => <Row item={items[index]} style={style} />}
// </FixedSizeList>

// PROFILING — identificar re-renders innecesarios:
// En development: React DevTools → Profiler → Record → interactuar → Stop
// Buscar componentes que se renderizan sin cambio visible

// ANTI-PATRONES de rendimiento:
// ❌ Crear objetos/funciones en el render sin memo:
<Component options={{ color: 'red' }} />  // nuevo objeto cada render
<Component onClick={() => doSomething()} />  // nueva función cada render

// ✅ Memoizar:
const options = useMemo(() => ({ color: 'red' }), [])
const handleClick = useCallback(() => doSomething(), [])
```

---

## 📋 Formularios con React Hook Form + Zod

```tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

// 1. Schema de validación:
const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
})

type LoginFormData = z.infer<typeof loginSchema>

// 2. Componente de formulario:
export function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data)
      reset()
    } catch (error) {
      setError('root', { message: 'Credenciales incorrectas' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="text-sm font-medium text-gray-700">Email</label>
        <input
          {...register('email')}
          type="email"
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
        {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Password</label>
        <input
          {...register('password')}
          type="password"
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
        {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
      </div>

      {errors.root && (
        <p className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{errors.root.message}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
      </button>
    </form>
  )
}
```

---

## 🔄 TanStack Query — Server State

```tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// QUERY KEYS — centralizar para evitar typos:
export const queryKeys = {
  users: ['users'] as const,
  user: (id: string) => ['users', id] as const,
  userPosts: (id: string) => ['users', id, 'posts'] as const,
}

// FETCH de datos:
function useUser(userId: string) {
  return useQuery({
    queryKey: queryKeys.user(userId),
    queryFn: () => apiRequest(`/users/${userId}`),
    staleTime: 5 * 60 * 1000,  // 5 minutos
    enabled: !!userId,           // no ejecutar si no hay userId
  })
}

// LISTA con filtros:
function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ['products', filters],  // cambia cuando cambian los filtros
    queryFn: () => apiRequest('/products', { params: filters }),
    keepPreviousData: true,  // mantener datos anteriores mientras carga nueva página
  })
}

// MUTATION (crear/actualizar/eliminar):
function useCreateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateUserData) => apiRequest('/users', { method: 'POST', body: data }),
    onSuccess: (newUser) => {
      // Actualizar cache optimistamente:
      queryClient.setQueryData(queryKeys.user(newUser.id), newUser)
      // Invalidar lista:
      queryClient.invalidateQueries({ queryKey: queryKeys.users })
    },
    onError: (error) => {
      toast.error('Error al crear usuario: ' + error.message)
    },
  })
}

// UPDATE optimista:
function useUpdateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<User> }) =>
      apiRequest(`/users/${id}`, { method: 'PATCH', body: data }),
    onMutate: async ({ id, data }) => {
      // Cancelar queries en curso:
      await queryClient.cancelQueries({ queryKey: queryKeys.user(id) })
      // Snapshot del valor anterior:
      const previous = queryClient.getQueryData(queryKeys.user(id))
      // Actualizar optimistamente:
      queryClient.setQueryData(queryKeys.user(id), (old: User) => ({ ...old, ...data }))
      return { previous }  // para rollback
    },
    onError: (err, { id }, context) => {
      // Rollback si falla:
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.user(id), context.previous)
      }
    },
    onSettled: (_, __, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user(id) })
    },
  })
}

// USO EN COMPONENTE:
function UserPage({ userId }: { userId: string }) {
  const { data: user, isLoading, error } = useUser(userId)
  const updateUser = useUpdateUser()

  if (isLoading) return <Skeleton />
  if (error) return <ErrorMessage error={error} />
  if (!user) return <NotFound />

  return (
    <div>
      <h1>{user.name}</h1>
      <button onClick={() => updateUser.mutate({ id: userId, data: { active: false } })}>
        {updateUser.isPending ? 'Actualizando...' : 'Desactivar'}
      </button>
    </div>
  )
}
```

---

## 🌐 Zustand — Estado Global

```tsx
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// STORE de autenticación:
interface AuthStore {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (credentials: LoginData) => Promise<void>
  logout: () => void
  updateUser: (data: Partial<User>) => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (credentials) => {
        const { user, token } = await apiRequest('/auth/login', {
          method: 'POST',
          body: credentials,
        })
        set({ user, token, isAuthenticated: true })
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false })
      },

      updateUser: (data) => {
        set(state => ({
          user: state.user ? { ...state.user, ...data } : null,
        }))
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
)

// SELECTORS — seleccionar solo lo que se necesita:
const user = useAuthStore(state => state.user)
const login = useAuthStore(state => state.login)
const { user, isAuthenticated } = useAuthStore()  // evitar si solo necesitas uno

// STORE de UI (sin persistencia):
interface UIStore {
  sidebarOpen: boolean
  toggleSidebar: () => void
  modal: { type: string; data?: unknown } | null
  openModal: (type: string, data?: unknown) => void
  closeModal: () => void
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: false,
  toggleSidebar: () => set(state => ({ sidebarOpen: !state.sidebarOpen })),
  modal: null,
  openModal: (type, data) => set({ modal: { type, data } }),
  closeModal: () => set({ modal: null }),
}))
```

---

## 🚫 Errores Comunes a Evitar

```tsx
// ❌ 1. Mutar estado directamente:
const [user, setUser] = useState({ name: 'Ana', hobbies: ['leer'] })
user.name = 'María'           // MAL: no dispara re-render
user.hobbies.push('correr')   // MAL: mutación directa
// ✅:
setUser(prev => ({ ...prev, name: 'María' }))
setUser(prev => ({ ...prev, hobbies: [...prev.hobbies, 'correr'] }))

// ❌ 2. useEffect con dependencias faltantes:
useEffect(() => {
  fetchUser(userId)  // userId no está en el array
}, [])               // warning: react-hooks/exhaustive-deps
// ✅:
useEffect(() => {
  fetchUser(userId)
}, [userId])

// ❌ 3. Actualizar estado en un componente desmontado:
useEffect(() => {
  fetch('/api/data').then(data => setData(data))  // puede correr después de desmontar
}, [])
// ✅: usar AbortController o verificar isMounted

// ❌ 4. Key con index en listas que se reordenan:
{items.map((item, index) => <Item key={index} />)}  // MAL si la lista cambia de orden
// ✅:
{items.map(item => <Item key={item.id} />)}

// ❌ 5. Handlers inline que se re-crean cada render en listas largas:
{products.map(p => (
  <ProductCard key={p.id} onDelete={() => deleteProduct(p.id)} />
))}
// ✅: useCallback o pasar el id como prop y manejar arriba

// ❌ 6. Fetch sin manejo de errores ni loading:
useEffect(() => {
  fetch('/api/data').then(r => r.json()).then(setData)
}, [])
// ✅: usar TanStack Query o implementar loading/error states
```
