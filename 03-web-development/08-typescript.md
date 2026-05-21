# TypeScript 5.x — Referencia Completa

> Regla IA: Tipos explícitos siempre. Nunca `any` sin justificación documentada. Preferir `unknown` sobre `any`.

---

## 🔤 Tipos Primitivos y Básicos

```ts
// PRIMITIVOS:
const name: string = 'Ana'
const age: number = 30
const active: boolean = true
const nothing: null = null
const undef: undefined = undefined
const sym: symbol = Symbol('id')
const big: bigint = 9007199254740991n

// TIPOS ESPECIALES:
let anything: any           // ❌ evitar — deshabilita TypeScript
let unknown: unknown        // ✅ preferir — requiere verificar antes de usar
let never: never            // función que nunca retorna (throw o loop infinito)
let voidFn: void            // función que no retorna valor

// TYPE ASSERTIONS (solo cuando sabes con certeza):
const input = document.getElementById('email') as HTMLInputElement
const value = (event.target as HTMLInputElement).value

// Non-null assertion (! al final — usar con precaución):
const element = document.getElementById('app')!  // asumes que existe

// TYPEOF en tipos:
const config = { theme: 'dark', lang: 'es' }
type Config = typeof config  // { theme: string; lang: string }
```

---

## 🏗️ Interfaces vs Types

```ts
// INTERFACE — para objetos y clases (extendible):
interface User {
  id: string
  name: string
  email: string
  role: 'admin' | 'user' | 'moderator'
  createdAt: Date
  address?: Address  // opcional
  readonly apiKey: string  // no se puede cambiar después de crear
}

// Extender interface:
interface AdminUser extends User {
  permissions: string[]
  department: string
}

// Extender múltiple:
interface SuperAdmin extends AdminUser, AuditLog {
  masterKey: string
}

// TYPE ALIAS — para uniones, primitivos, funciones, tuplas:
type ID = string | number
type Status = 'active' | 'inactive' | 'pending'
type Callback = (error: Error | null, result?: string) => void
type Pair<T> = [T, T]  // tupla

// Intersección con &:
type AdminWithProfile = Admin & { profile: Profile }

// CUÁNDO USAR CADA UNO:
// Interface → objetos que se van a extender o implementar en clases
// Type     → unions, intersections, primitivos, funciones, tuplas
// En la práctica: son intercambiables para objetos. Elegir uno y ser consistente.
// Recomendación del stack: usar interface para objetos de dominio, type para todo lo demás.
```

---

## 🎯 Utility Types — Los Más Usados

```ts
interface User {
  id: string
  name: string
  email: string
  password: string
  role: 'admin' | 'user'
  createdAt: Date
}

// PARTIAL — hace todos los campos opcionales:
type UpdateUserData = Partial<User>
// { id?: string; name?: string; email?: string; ... }

// REQUIRED — hace todos los campos obligatorios:
type CompleteUser = Required<User>

// PICK — seleccionar campos:
type UserSummary = Pick<User, 'id' | 'name' | 'email'>
// { id: string; name: string; email: string }

// OMIT — excluir campos:
type PublicUser = Omit<User, 'password' | 'createdAt'>
// { id: string; name: string; email: string; role: string }

// READONLY — todos los campos inmutables:
type FrozenUser = Readonly<User>

// RECORD — crear objeto con tipos:
type RolePermissions = Record<User['role'], string[]>
// { admin: string[]; user: string[] }

type StatusMessages = Record<'success' | 'error' | 'pending', string>

// EXTRACT — extraer tipos de una union:
type AdminOrUser = Extract<'admin' | 'user' | 'moderator', 'admin' | 'user'>
// 'admin' | 'user'

// EXCLUDE — excluir de una union:
type NonAdmin = Exclude<'admin' | 'user' | 'moderator', 'admin'>
// 'user' | 'moderator'

// RETURNTYPE — tipo de retorno de una función:
function createUser(data: CreateUserData): Promise<User> { /* ... */ }
type CreateUserReturn = ReturnType<typeof createUser>
// Promise<User>

// PARAMETERS — tipos de parámetros de una función:
type CreateUserParams = Parameters<typeof createUser>
// [CreateUserData]

// AWAITED — desenvolver Promise:
type UserData = Awaited<ReturnType<typeof createUser>>
// User

// NONNULLABLE — eliminar null y undefined:
type DefinitelyString = NonNullable<string | null | undefined>
// string
```

---

## 🔧 Generics — Tipos Reutilizables

```ts
// FUNCIÓN GENÉRICA básica:
function identity<T>(arg: T): T {
  return arg
}

// CON CONSTRAINTS (el tipo debe tener ciertas propiedades):
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key]
}
getProperty({ name: 'Ana', age: 30 }, 'name')  // string — tipado correctamente

// FUNCIÓN ASYNC GENÉRICA:
async function fetchData<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json() as Promise<T>
}
const user = await fetchData<User>('/api/users/1')  // user es User

// INTERFACE GENÉRICA:
interface ApiResponse<T> {
  data: T
  message: string
  success: boolean
  pagination?: {
    page: number
    limit: number
    total: number
  }
}

type UsersResponse = ApiResponse<User[]>
type UserResponse = ApiResponse<User>

// CLASE GENÉRICA:
class Repository<T extends { id: string }> {
  private items: T[] = []

  add(item: T): void { this.items.push(item) }
  findById(id: string): T | undefined { return this.items.find(i => i.id === id) }
  findAll(): T[] { return [...this.items] }
  delete(id: string): void { this.items = this.items.filter(i => i.id !== id) }
}

// TIPO RESULT GENÉRICO (patrón error handling):
type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E }

async function safeApiCall<T>(fn: () => Promise<T>): Promise<Result<T>> {
  try {
    return { success: true, data: await fn() }
  } catch (error) {
    return { success: false, error: error as Error }
  }
}

// DEFAULT TYPE PARAMETERS (TS 5.0+):
interface Container<T = string> {
  value: T
  label: string
}
const c: Container = { value: 'hello', label: 'test' }  // T = string por defecto
```

---

## 🔀 Union Types y Narrowing

```ts
// UNION TYPES:
type StringOrNumber = string | number
type NullableUser = User | null
type Status = 'active' | 'inactive' | 'pending' | 'deleted'

// DISCRIMINATED UNIONS (uniones discriminadas — patrón más importante):
type LoadingState = { status: 'loading' }
type SuccessState<T> = { status: 'success'; data: T }
type ErrorState = { status: 'error'; error: Error }

type AsyncState<T> = LoadingState | SuccessState<T> | ErrorState

// TypeScript NARROWING — verificar tipo en runtime:
function processValue(val: string | number) {
  if (typeof val === 'string') {
    return val.toUpperCase()  // TypeScript sabe que es string aquí
  }
  return val.toFixed(2)  // TypeScript sabe que es number aquí
}

// INSTANCEOF:
function handleError(error: unknown) {
  if (error instanceof ValidationError) {
    return error.fields  // TypeScript sabe que es ValidationError
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'Unknown error'
}

// IN OPERATOR:
function processShape(shape: Circle | Rectangle) {
  if ('radius' in shape) {
    return Math.PI * shape.radius ** 2  // es Circle
  }
  return shape.width * shape.height  // es Rectangle
}

// TYPE GUARD personalizado:
function isUser(value: unknown): value is User {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'email' in value
  )
}

// Uso:
if (isUser(data)) {
  console.log(data.email)  // TypeScript sabe que es User
}

// ASSERTION FUNCTION:
function assertDefined<T>(val: T | null | undefined, message: string): asserts val is T {
  if (val == null) throw new Error(message)
}

assertDefined(user, 'User not found')
console.log(user.email)  // TypeScript sabe que no es null/undefined
```

---

## 📦 Tipos de Dominio — Patrones para el Stack

```ts
// TIPOS BASE del proyecto (en /types/index.ts o /types/domain.ts):

// IDs tipados (evitar mezclar IDs):
type UserId = string & { readonly __brand: 'UserId' }
type ProductId = string & { readonly __brand: 'ProductId' }
type OrderId = string & { readonly __brand: 'OrderId' }

// Helpers para crear IDs tipados:
const asUserId = (id: string): UserId => id as UserId
const asProductId = (id: string): ProductId => id as ProductId

// ENTIDADES DE DOMINIO:
interface BaseEntity {
  id: string
  createdAt: Date
  updatedAt: Date
}

interface User extends BaseEntity {
  email: string
  name: string
  role: UserRole
  active: boolean
  deletedAt: Date | null
}

type UserRole = 'admin' | 'manager' | 'user'

interface Product extends BaseEntity {
  name: string
  description: string
  price: number
  stock: number
  categoryId: string
  images: string[]
  active: boolean
}

// DTOs (Data Transfer Objects):
type CreateUserDTO = Pick<User, 'email' | 'name' | 'role'>
type UpdateUserDTO = Partial<Pick<User, 'name' | 'role' | 'active'>>
type UserResponseDTO = Omit<User, 'deletedAt'>

// PAGINATION:
interface PaginationParams {
  page: number
  limit: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

// API RESPONSE wrapper:
interface ApiSuccess<T> {
  success: true
  data: T
  message?: string
}

interface ApiError {
  success: false
  error: string
  code: string
  details?: Record<string, string[]>
}

type ApiResponse<T> = ApiSuccess<T> | ApiError
```

---

## 🎨 Tipos para React

```ts
// PROPS COMUNES:
interface BaseProps {
  className?: string
  children?: React.ReactNode
  id?: string
  'data-testid'?: string
}

// PROPS CON REF:
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

// EVENT HANDLERS con tipos correctos:
type ButtonClickHandler = React.MouseEventHandler<HTMLButtonElement>
type InputChangeHandler = React.ChangeEventHandler<HTMLInputElement>
type FormSubmitHandler = React.FormEventHandler<HTMLFormElement>

// Alternativa inline:
const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => { }
const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => { }
const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault() }

// COMPONENTE con forwardRef:
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
        <input
          ref={ref}
          className={cn('rounded-md border px-3 py-2', error && 'border-red-300', className)}
          {...props}
        />
        {error && <p className="text-xs text-red-600">{error}</p>}
        {helperText && !error && <p className="text-xs text-gray-500">{helperText}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'

// TIPOS DE HOOKS CUSTOMIZADOS:
interface UseDisclosureReturn {
  isOpen: boolean
  open: () => void
  close: () => void
  toggle: () => void
}

// CONTEXT con tipo seguro:
function createSafeContext<T>(name: string) {
  const Context = React.createContext<T | null>(null)

  function useContext() {
    const ctx = React.useContext(Context)
    if (!ctx) throw new Error(`use${name} must be used within ${name}Provider`)
    return ctx
  }

  return [Context.Provider, useContext] as const
}

const [ThemeProvider, useTheme] = createSafeContext<ThemeContextType>('Theme')
```

---

## 🔒 Tipos para API / Backend (Express + Prisma)

```ts
// TIPOS DE REQUEST / RESPONSE (Express tipado):
import type { Request, Response, NextFunction } from 'express'

// Request con usuario autenticado:
interface AuthenticatedRequest extends Request {
  user: {
    id: string
    email: string
    role: UserRole
  }
}

// Controller tipado:
type Controller = (req: Request, res: Response, next: NextFunction) => Promise<void>
type AuthController = (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>

// ENVIRONMENT VARIABLES tipadas:
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NODE_ENV: 'development' | 'production' | 'test'
      DATABASE_URL: string
      JWT_SECRET: string
      JWT_REFRESH_SECRET: string
      PORT?: string
      REDIS_URL?: string
      STRIPE_SECRET_KEY?: string
      SENDGRID_API_KEY?: string
      AWS_BUCKET_NAME?: string
    }
  }
}

// TIPOS DE PRISMA — extraer tipos del schema generado:
import type { Prisma, User, Product, Order } from '@prisma/client'

// Incluir relaciones:
type UserWithOrders = Prisma.UserGetPayload<{
  include: { orders: { include: { items: true } } }
}>

type ProductWithCategory = Prisma.ProductGetPayload<{
  include: { category: true }
}>

// Input types de Prisma:
type CreateUserInput = Prisma.UserCreateInput
type UpdateUserInput = Prisma.UserUpdateInput
type UserWhereInput = Prisma.UserWhereInput

// RESPUESTA ESTÁNDAR de API:
function successResponse<T>(res: Response, data: T, statusCode = 200): void {
  res.status(statusCode).json({
    success: true,
    data,
  })
}

function errorResponse(res: Response, message: string, statusCode = 400, code = 'ERROR'): void {
  res.status(statusCode).json({
    success: false,
    error: message,
    code,
  })
}
```

---

## 🔧 Configuración tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",

    // STRICT MODE — siempre activar:
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,

    // PATH ALIASES:
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/components/*"],
      "@/lib/*": ["./src/lib/*"],
      "@/types/*": ["./src/types/*"],
      "@/hooks/*": ["./src/hooks/*"],
      "@/utils/*": ["./src/utils/*"]
    },

    // NEXT.JS específico:
    "plugins": [{ "name": "next" }],
    "skipLibCheck": true
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

---

## 🎭 Tipos Avanzados — Cuando se Necesitan

```ts
// CONDITIONAL TYPES:
type IsString<T> = T extends string ? true : false
type Flatten<T> = T extends Array<infer U> ? U : T

// Flatten<string[]> → string
// Flatten<number> → number

// MAPPED TYPES:
// Hacer todas las props opcionales y de solo lectura:
type DeepReadonly<T> = {
  readonly [K in keyof T]: T[K] extends object ? DeepReadonly<T[K]> : T[K]
}

// Cambiar tipo de todas las props:
type Nullable<T> = { [K in keyof T]: T[K] | null }
type Optional<T> = { [K in keyof T]?: T[K] }

// TEMPLATE LITERAL TYPES:
type EventName = 'click' | 'focus' | 'blur'
type OnEvent = `on${Capitalize<EventName>}`
// 'onClick' | 'onFocus' | 'onBlur'

type CSSProperty = `${string}-${string}`
type EnvVar = `NEXT_PUBLIC_${string}`

// INFER — extraer tipos de estructuras:
type UnpackPromise<T> = T extends Promise<infer U> ? U : T
type FirstArg<T> = T extends (first: infer F, ...rest: any[]) => any ? F : never

// DISCRIMINATED UNION exhaustiva:
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'rect'; width: number; height: number }
  | { kind: 'triangle'; base: number; height: number }

function getArea(shape: Shape): number {
  switch (shape.kind) {
    case 'circle': return Math.PI * shape.radius ** 2
    case 'rect': return shape.width * shape.height
    case 'triangle': return 0.5 * shape.base * shape.height
    default: {
      const _exhaustive: never = shape  // TypeScript error si falta un caso
      return _exhaustive
    }
  }
}
```

---

## 🚫 Errores Comunes a Evitar

```ts
// ❌ 1. Usar any:
function process(data: any) { }  // MAL
// ✅:
function process(data: unknown) {
  if (typeof data === 'string') { /* OK */ }
}

// ❌ 2. Aserciones innecesarias:
const name = (user as any).name  // MAL
// ✅:
const name = user?.name

// ❌ 3. Ignorar el resultado de nullish:
const user = users.find(u => u.id === id)
console.log(user.name)  // Error: user puede ser undefined
// ✅:
const user = users.find(u => u.id === id)
if (!user) throw new NotFoundError('User')
console.log(user.name)  // OK

// ❌ 4. Tipar como object cuando se puede ser más específico:
function save(data: object): void { }  // MAL
// ✅:
function save(data: Record<string, unknown>): void { }

// ❌ 5. Function type muy amplio:
interface Handler { fn: Function }  // MAL
// ✅:
interface Handler { fn: (event: Event) => void }

// ❌ 6. Ignorar errores de TypeScript con @ts-ignore:
// @ts-ignore
user.nonExistentMethod()
// ✅: Corregir el tipo o usar @ts-expect-error con explicación
// @ts-expect-error: librería sin tipos actualizados
user.nonExistentMethod()
```
