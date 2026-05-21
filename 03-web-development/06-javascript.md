# JavaScript Moderno — Referencia Completa ES2020+

> Stack: JavaScript ES2020+ / TypeScript 5.x
> Regla IA: Siempre usar sintaxis moderna. Nunca var, nunca callbacks anidados, nunca == (usar ===).

---

## 📦 Variables y Scope

```js
// REGLAS:
// const → siempre por defecto
// let   → solo cuando el valor cambia
// var   → NUNCA usar

const nombre = 'Ana'          // primitivo inmutable
const usuario = { id: 1 }    // objeto (la referencia es const, el contenido puede cambiar)
let contador = 0              // necesita reasignarse
contador++                    // ✅ OK

// Destructuring de objetos:
const { nombre, edad, direccion: { ciudad } } = usuario

// Con valor por defecto:
const { nombre = 'Anónimo', rol = 'user' } = usuario

// Renombrar al desestructurar:
const { nombre: nombreUsuario, id: userId } = usuario

// Destructuring de arrays:
const [primero, segundo, ...resto] = [1, 2, 3, 4, 5]
const [, , tercero] = [1, 2, 3]  // saltar elementos

// Spread operator:
const copia = { ...usuario, nombre: 'nuevo' }  // copia con override
const arr2 = [...arr1, 4, 5]                   // concatenar arrays
```

---

## 🔤 Template Literals y Strings

```js
// Template literals — SIEMPRE preferir sobre concatenación:
const saludo = `Hola ${nombre}, tienes ${edad} años`

// Multilinea:
const html = `
  <div class="card">
    <h2>${titulo}</h2>
    <p>${descripcion}</p>
  </div>
`

// Tagged templates (avanzado):
const query = sql`SELECT * FROM users WHERE id = ${userId}`

// Métodos de string más usados:
'  texto  '.trim()                    // eliminar espacios
'texto'.toUpperCase()                 // TEXTO
'TEXTO'.toLowerCase()                 // texto
'hola mundo'.includes('mundo')        // true
'hola mundo'.startsWith('hola')       // true
'hola mundo'.endsWith('mundo')        // true
'hola mundo'.replace('mundo', 'todos') // hola todos
'hola mundo'.replaceAll('o', '0')     // h0la mund0
'a,b,c'.split(',')                    // ['a', 'b', 'c']
'hola'.padStart(8, '0')               // '0000hola'
'hola'.padEnd(8, '.')                 // 'hola....'
'abc'.repeat(3)                       // 'abcabcabc'
'Hola Mundo'.slice(0, 4)              // 'Hola'
String(42)                            // '42'
Number('42')                          // 42
parseInt('42px')                      // 42
parseFloat('3.14')                    // 3.14
```

---

## 🔢 Números y Math

```js
// Conversiones seguras:
Number('abc')        // NaN — verificar con isNaN()
Number('')           // 0 — ¡cuidado!
Number(null)         // 0
Number(undefined)    // NaN
Number(true)         // 1
Number(false)        // 0

// Verificar número válido:
const esNumero = (val) => !isNaN(val) && val !== ''

// Math más usados:
Math.round(4.5)      // 5
Math.floor(4.9)      // 4
Math.ceil(4.1)       // 5
Math.abs(-5)         // 5
Math.max(1, 2, 3)    // 3
Math.min(1, 2, 3)    // 1
Math.pow(2, 10)      // 1024
Math.sqrt(16)        // 4
Math.random()        // 0 a 0.999...

// Número aleatorio en rango:
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

// Formateo de moneda:
const formatCurrency = (amount, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)
// formatCurrency(1234.5) → '$1,234.50'

// Formateo de números:
const formatNumber = (n) => new Intl.NumberFormat('es-MX').format(n)
// formatNumber(1234567) → '1,234,567'

// Redondear a N decimales:
const round = (num, decimals) => Number(Math.round(Number(num + 'e' + decimals)) + 'e-' + decimals)
```

---

## 📅 Fechas

```js
// Crear fechas:
const ahora = new Date()
const fecha = new Date('2024-01-15')
const fechaConHora = new Date('2024-01-15T10:30:00')
const timestamp = Date.now()  // milisegundos desde epoch

// Formateo con Intl (nativo, sin librerías):
const formatDate = (date) =>
  new Intl.DateTimeFormat('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
// → '15 de enero de 2024'

const formatDateTime = (date) =>
  new Intl.DateTimeFormat('es-MX', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(date))

// Hace cuánto tiempo (relative time):
const timeAgo = (date) => {
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000)
  const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })
  if (seconds < 60) return rtf.format(-seconds, 'second')
  if (seconds < 3600) return rtf.format(-Math.floor(seconds / 60), 'minute')
  if (seconds < 86400) return rtf.format(-Math.floor(seconds / 3600), 'hour')
  return rtf.format(-Math.floor(seconds / 86400), 'day')
}

// Operaciones con fechas:
const manana = new Date(Date.now() + 86400000)
const enUnaSemana = new Date(Date.now() + 7 * 86400000)
const diferenciaDias = (a, b) => Math.floor((new Date(b) - new Date(a)) / 86400000)

// Usar date-fns si se necesita más:
// import { format, addDays, differenceInDays, isAfter, isBefore } from 'date-fns'
// import { es } from 'date-fns/locale'
// format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: es })
```

---

## 🗃️ Arrays — Métodos Esenciales

```js
const productos = [
  { id: 1, nombre: 'Laptop', precio: 999, categoria: 'tech', activo: true },
  { id: 2, nombre: 'Mouse', precio: 29, categoria: 'tech', activo: false },
  { id: 3, nombre: 'Silla', precio: 299, categoria: 'oficina', activo: true },
]

// MAP — transformar cada elemento:
const nombres = productos.map(p => p.nombre)
// ['Laptop', 'Mouse', 'Silla']

const conDescuento = productos.map(p => ({ ...p, precio: p.precio * 0.9 }))

// FILTER — filtrar elementos:
const activos = productos.filter(p => p.activo)
const tech = productos.filter(p => p.categoria === 'tech')
const economicos = productos.filter(p => p.precio < 100)

// FIND — primer elemento que cumple:
const laptop = productos.find(p => p.nombre === 'Laptop')
const sinResultado = productos.find(p => p.precio > 5000)  // undefined

// FINDINDEX — índice del primero que cumple:
const idx = productos.findIndex(p => p.id === 2)  // 1

// SOME — ¿alguno cumple?
const hayCaros = productos.some(p => p.precio > 500)  // true

// EVERY — ¿todos cumplen?
const todosActivos = productos.every(p => p.activo)  // false

// REDUCE — acumular un valor:
const total = productos.reduce((acc, p) => acc + p.precio, 0)  // 1327
const porCategoria = productos.reduce((acc, p) => {
  acc[p.categoria] = [...(acc[p.categoria] || []), p]
  return acc
}, {})

// SORT — ordenar (MUTA el array, usar con copia):
const porPrecio = [...productos].sort((a, b) => a.precio - b.precio)
const porNombre = [...productos].sort((a, b) => a.nombre.localeCompare(b.nombre))

// INCLUDES:
[1, 2, 3].includes(2)          // true
['a', 'b'].includes('c')       // false

// FLAT y FLATMAP:
[[1, 2], [3, 4]].flat()        // [1, 2, 3, 4]
[[1, 2], [3, [4, 5]]].flat(2)  // [1, 2, 3, 4, 5]

// SLICE (no muta) vs SPLICE (muta):
[1, 2, 3, 4].slice(1, 3)       // [2, 3]  — copia parcial
const arr = [1, 2, 3, 4]
arr.splice(1, 2)               // elimina 2 elementos desde índice 1, retorna [2, 3]

// AGREGAR / ELIMINAR (sin mutar):
const conNuevo = [...arr, nuevoItem]           // agregar al final
const sinPrimero = arr.slice(1)               // eliminar primero
const sinUltimo = arr.slice(0, -1)            // eliminar último
const sinIdx = arr.filter((_, i) => i !== 2)  // eliminar por índice

// AGRUPAR (Object.groupBy — ES2024, verificar soporte):
// Object.groupBy(productos, p => p.categoria)

// ARRAY DESDE:
Array.from({ length: 5 }, (_, i) => i + 1)  // [1, 2, 3, 4, 5]
Array.from('hola')                            // ['h', 'o', 'l', 'a']
[...new Set([1, 2, 2, 3, 3])]                // [1, 2, 3] — deduplicar
```

---

## 🗂️ Objetos — Métodos Esenciales

```js
const usuario = { id: 1, nombre: 'Ana', edad: 30, rol: 'admin' }

// Iterar:
Object.keys(usuario)    // ['id', 'nombre', 'edad', 'rol']
Object.values(usuario)  // [1, 'Ana', 30, 'admin']
Object.entries(usuario) // [['id', 1], ['nombre', 'Ana'], ...]

// Construir desde entries:
const mayusculas = Object.fromEntries(
  Object.entries(usuario).map(([k, v]) => [k, typeof v === 'string' ? v.toUpperCase() : v])
)

// Verificar propiedad:
'nombre' in usuario          // true
usuario.hasOwnProperty('id') // true

// Copia superficial:
const copia = { ...usuario }
const copiaParcial = { nombre: usuario.nombre, rol: usuario.rol }

// Copia profunda (sin dependencias):
const copiaProf = structuredClone(usuario)  // ES2022, disponible en Node 17+

// Merge de objetos:
const merged = { ...obj1, ...obj2 }  // obj2 sobreescribe obj1

// Acceso seguro (optional chaining):
usuario?.direccion?.ciudad    // undefined si direccion no existe
usuario?.hobbies?.[0]         // undefined si hobbies no existe
usuario?.getRole?.()          // undefined si getRole no es función

// Nullish coalescing:
const nombre = usuario.nombre ?? 'Anónimo'     // usa 'Anónimo' solo si es null/undefined
const edad = usuario.edad || 18                // usa 18 si es falsy (0 también!)
const edadSafe = usuario.edad ?? 18            // usa 18 solo si es null/undefined

// Nullish assignment:
usuario.rol ??= 'user'      // asigna solo si es null/undefined
usuario.contador ||= 0      // asigna si es falsy
usuario.contador &&= usuario.contador + 1  // asigna solo si es truthy

// Computed properties:
const campo = 'nombre'
const obj = { [campo]: 'valor' }  // { nombre: 'valor' }
```

---

## ⚡ Async/Await — Patrones Completos

```js
// BÁSICO — siempre try/catch:
async function fetchUsuario(id) {
  try {
    const response = await fetch(`/api/users/${id}`)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error fetching user:', error)
    throw error  // re-throw para que el caller lo maneje
  }
}

// PARALELO — ejecutar múltiples en simultáneo:
async function cargarDashboard(userId) {
  const [usuario, pedidos, notificaciones] = await Promise.all([
    fetchUsuario(userId),
    fetchPedidos(userId),
    fetchNotificaciones(userId),
  ])
  return { usuario, pedidos, notificaciones }
}

// PARALELO CON MANEJO INDIVIDUAL DE ERRORES:
async function cargarConFallbacks(userId) {
  const resultados = await Promise.allSettled([
    fetchUsuario(userId),
    fetchPedidos(userId),
    fetchNotificaciones(userId),
  ])
  
  return resultados.map(r => r.status === 'fulfilled' ? r.value : null)
}

// PRIMERO QUE RESPONDE:
const data = await Promise.race([
  fetch('/api/fast'),
  new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
])

// RETRY con backoff exponencial:
async function fetchConRetry(url, maxIntentos = 3) {
  for (let intento = 1; intento <= maxIntentos; intento++) {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.json()
    } catch (error) {
      if (intento === maxIntentos) throw error
      await new Promise(r => setTimeout(r, Math.pow(2, intento) * 1000))
    }
  }
}

// FETCH completo con todas las opciones:
async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body, token } = options
  
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...(body && { body: JSON.stringify(body) }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }))
    throw new Error(error.message || `Error ${response.status}`)
  }

  if (response.status === 204) return null
  return response.json()
}

// USO:
const user = await apiRequest('/users/1')
const created = await apiRequest('/users', { method: 'POST', body: userData, token })
```

---

## 🔁 Iteración Moderna

```js
// FOR...OF — iterar valores (arrays, strings, Maps, Sets):
for (const producto of productos) {
  console.log(producto.nombre)
}

// FOR...OF con índice:
for (const [i, producto] of productos.entries()) {
  console.log(i, producto.nombre)
}

// FOR...IN — iterar KEYS de objetos:
for (const clave in objeto) {
  if (Object.hasOwn(objeto, clave)) {  // ignorar prototype
    console.log(clave, objeto[clave])
  }
}

// Generadores (para secuencias lazy):
function* range(start, end, step = 1) {
  for (let i = start; i < end; i += step) yield i
}
[...range(0, 10, 2)]  // [0, 2, 4, 6, 8]
```

---

## 🗃️ Map y Set

```js
// MAP — clave/valor con cualquier tipo de clave:
const cache = new Map()
cache.set('user:1', userData)
cache.get('user:1')           // userData
cache.has('user:1')           // true
cache.delete('user:1')
cache.size                    // número de entradas

// Iterar Map:
for (const [clave, valor] of cache) { }
[...cache.entries()]
[...cache.keys()]
[...cache.values()]

// MAP para frecuencias (patrón útil):
const frecuencia = arr.reduce((map, item) => {
  map.set(item, (map.get(item) || 0) + 1)
  return map
}, new Map())

// SET — valores únicos:
const unicos = new Set([1, 2, 2, 3, 3, 3])  // Set {1, 2, 3}
unicos.add(4)
unicos.has(2)     // true
unicos.delete(2)
unicos.size       // 2

// Convertir a array:
[...unicos]       // [1, 3, 4]
Array.from(unicos)

// Deduplicar array:
const sinDuplicados = [...new Set(array)]

// Operaciones de conjunto:
const union = new Set([...setA, ...setB])
const interseccion = new Set([...setA].filter(x => setB.has(x)))
const diferencia = new Set([...setA].filter(x => !setB.has(x)))
```

---

## 🛡️ Manejo de Errores

```js
// CLASES DE ERROR PERSONALIZADAS:
class AppError extends Error {
  constructor(message, statusCode = 500, code) {
    super(message)
    this.name = 'AppError'
    this.statusCode = statusCode
    this.code = code
  }
}

class ValidationError extends AppError {
  constructor(message, fields = {}) {
    super(message, 400, 'VALIDATION_ERROR')
    this.name = 'ValidationError'
    this.fields = fields
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND')
    this.name = 'NotFoundError'
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED')
    this.name = 'UnauthorizedError'
  }
}

// MANEJO TIPADO DE ERRORES:
try {
  await operacion()
} catch (error) {
  if (error instanceof ValidationError) {
    // manejar validación
  } else if (error instanceof NotFoundError) {
    // manejar 404
  } else if (error instanceof AppError) {
    // manejar error de app
  } else {
    // error inesperado
    console.error('Unexpected error:', error)
    throw error
  }
}

// RESULTADO TIPADO (patrón Result/Either):
type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E }

async function safeOperation<T>(fn: () => Promise<T>): Promise<Result<T>> {
  try {
    const data = await fn()
    return { success: true, data }
  } catch (error) {
    return { success: false, error: error as Error }
  }
}

// USO:
const result = await safeOperation(() => fetchUsuario(id))
if (!result.success) {
  console.error(result.error)
  return
}
const usuario = result.data  // TypeScript sabe que es T aquí
```

---

## 🧩 Patrones Funcionales

```js
// COMPOSICIÓN:
const compose = (...fns) => (x) => fns.reduceRight((acc, fn) => fn(acc), x)
const pipe = (...fns) => (x) => fns.reduce((acc, fn) => fn(acc), x)

const procesarTexto = pipe(
  str => str.trim(),
  str => str.toLowerCase(),
  str => str.replace(/\s+/g, '-'),
)
procesarTexto('  Hola Mundo  ')  // 'hola-mundo'

// MEMOIZACIÓN (cachear resultados de funciones puras):
function memoize(fn) {
  const cache = new Map()
  return function(...args) {
    const key = JSON.stringify(args)
    if (cache.has(key)) return cache.get(key)
    const result = fn.apply(this, args)
    cache.set(key, result)
    return result
  }
}

// DEBOUNCE (esperar que el usuario termine de escribir):
function debounce(fn, delay) {
  let timeoutId
  return function(...args) {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn.apply(this, args), delay)
  }
}
const busquedaDebounced = debounce(buscar, 300)

// THROTTLE (máximo 1 llamada cada N ms):
function throttle(fn, limit) {
  let inThrottle
  return function(...args) {
    if (!inThrottle) {
      fn.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// CURRY:
const add = a => b => a + b
const add5 = add(5)
add5(3)  // 8

// PARTIAL APPLICATION:
function partial(fn, ...args) {
  return (...moreArgs) => fn(...args, ...moreArgs)
}
```

---

## 🌐 LocalStorage y SessionStorage

```js
// WRAPPER SEGURO (con serialización JSON y manejo de errores):
const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : fallback
    } catch {
      return fallback
    }
  },
  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error('Storage set error:', error)
    }
  },
  remove(key: string): void {
    localStorage.removeItem(key)
  },
  clear(): void {
    localStorage.clear()
  }
}

// USO:
storage.set('user', { id: 1, nombre: 'Ana' })
const user = storage.get('user', null)
storage.remove('user')
```

---

## 🔍 Expresiones Regulares (Regex) Comunes

```js
// VALIDACIONES más usadas:
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/
const URL_REGEX = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b/
const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
const ONLY_NUMBERS = /^\d+$/
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

// MÉTODOS:
EMAIL_REGEX.test('user@email.com')          // true/false
'hola mundo'.match(/\w+/g)                  // ['hola', 'mundo']
'hola mundo'.replace(/\s+/g, '-')           // 'hola-mundo'
'abc123'.replace(/[^a-z]/gi, '')            // 'abc'

// Crear slug:
const toSlug = (str) => str
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')  // quitar acentos
  .replace(/[^a-z0-9\s-]/g, '')
  .replace(/\s+/g, '-')
  .replace(/-+/g, '-')
  .trim()
```

---

## 🔧 Utilities Helpers (copiar en /lib/utils.ts)

```ts
// Delay:
export const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

// Generar ID único:
export const generateId = () => crypto.randomUUID()

// Capitalizar primera letra:
export const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1)

// Truncar texto:
export const truncate = (str: string, maxLength: number) =>
  str.length > maxLength ? str.slice(0, maxLength) + '...' : str

// Formatear bytes:
export const formatBytes = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Agrupar array por campo:
export const groupBy = <T>(arr: T[], key: keyof T): Record<string, T[]> =>
  arr.reduce((groups, item) => {
    const group = String(item[key])
    groups[group] = [...(groups[group] || []), item]
    return groups
  }, {} as Record<string, T[]>)

// Ordenar array de objetos:
export const sortBy = <T>(arr: T[], key: keyof T, direction: 'asc' | 'desc' = 'asc') =>
  [...arr].sort((a, b) => {
    const valA = a[key], valB = b[key]
    const result = valA < valB ? -1 : valA > valB ? 1 : 0
    return direction === 'asc' ? result : -result
  })

// Clonar profundo:
export const deepClone = <T>(obj: T): T => structuredClone(obj)

// Aplanar objeto anidado:
export const flattenObject = (obj: Record<string, any>, prefix = ''): Record<string, any> =>
  Object.keys(obj).reduce((acc, key) => {
    const newKey = prefix ? `${prefix}.${key}` : key
    if (typeof obj[key] === 'object' && !Array.isArray(obj[key]) && obj[key] !== null) {
      Object.assign(acc, flattenObject(obj[key], newKey))
    } else {
      acc[newKey] = obj[key]
    }
    return acc
  }, {} as Record<string, any>)

// Chunk de array:
export const chunk = <T>(arr: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  )

// Intersección de arrays:
export const intersection = <T>(a: T[], b: T[]): T[] => a.filter(x => b.includes(x))

// Diferencia de arrays:
export const difference = <T>(a: T[], b: T[]): T[] => a.filter(x => !b.includes(x))

// Omitir propiedades de objeto:
export const omit = <T extends object, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> => {
  const result = { ...obj }
  keys.forEach(key => delete result[key])
  return result as Omit<T, K>
}

// Seleccionar propiedades de objeto:
export const pick = <T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> =>
  keys.reduce((acc, key) => ({ ...acc, [key]: obj[key] }), {} as Pick<T, K>)
```
