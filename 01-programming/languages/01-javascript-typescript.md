# JavaScript & TypeScript

## 📌 Reglas para IA / AI Rules
- **Siempre usa TypeScript** en proyectos nuevos — los errores de tipos se detectan en compilación
- **Nunca uses `any`** — usa `unknown` si no conoces el tipo, luego type-guard
- **`const` por defecto**, `let` solo cuando necesitas reasignar, **nunca `var`**
- **Siempre maneja rechazos de Promesas** — `try/catch` en async/await o `.catch()` en `.then()`

---

## 📖 TypeScript — Reglas y Patrones

### Sistema de tipos / Type System
```typescript
// ❌ Evitar
const data: any = fetchData();
function process(input: any): any { return input; }

// ✅ Tipos específicos
interface UserResponse {
  id: string;
  name: string;
  email: string;
  createdAt: string; // ISO date string
}

async function fetchUser(id: string): Promise<UserResponse> {
  const response = await fetch(`/api/users/${id}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch user ${id}: HTTP ${response.status}`);
  }
  return response.json() as Promise<UserResponse>;
}

// ✅ unknown + type guard para datos externos
function isUserResponse(data: unknown): data is UserResponse {
  return (
    typeof data === 'object' &&
    data !== null &&
    'id' in data &&
    'name' in data &&
    'email' in data
  );
}
```

### Tipos de utilidad / Utility Types
```typescript
interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'guest';
  createdAt: Date;
}

type UserPreview    = Pick<User, 'id' | 'name'>;         // solo id y name
type UserUpdate     = Partial<Pick<User, 'name' | 'email'>>; // campos opcionales
type ReadonlyUser   = Readonly<User>;                     // inmutable
type UserWithoutId  = Omit<User, 'id' | 'createdAt'>;    // sin esos campos
type UserRole       = User['role'];                       // 'admin' | 'user' | 'guest'
type UserRecord     = Record<string, User>;               // objeto indexado por string
```

### Enums vs Union Types
```typescript
// ❌ Enum — problemas con tree-shaking y serialización
enum Status { Active = 'ACTIVE', Inactive = 'INACTIVE' }

// ✅ Union type literal — más simple y mejor performance
type Status = 'active' | 'inactive' | 'pending';

// ✅ Const object cuando necesitas iterar los valores
const STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  PENDING: 'pending'
} as const;
type Status = typeof STATUS[keyof typeof STATUS];
```

---

## 📖 Async/Await — Patrones Correctos

```typescript
// ✅ Error handling correcto
async function getUserOrders(userId: string): Promise<Order[]> {
  try {
    const [user, orders] = await Promise.all([
      userRepository.findById(userId),
      orderRepository.findByUserId(userId)
    ]);
    
    if (!user) throw new UserNotFoundError(userId);
    return orders;
  } catch (error) {
    if (error instanceof UserNotFoundError) throw error;
    throw new Error(`Failed to get orders for user ${userId}: ${(error as Error).message}`);
  }
}

// ✅ Parallel requests con Promise.all
const [users, products, categories] = await Promise.all([
  fetchUsers(),
  fetchProducts(),
  fetchCategories()
]);

// ✅ Promise.allSettled cuando los fallos individuales son aceptables
const results = await Promise.allSettled([
  fetchUserProfile(id),
  fetchUserOrders(id),
  fetchUserNotifications(id)
]);

results.forEach((result, index) => {
  if (result.status === 'rejected') {
    logger.warn(`Request ${index} failed:`, result.reason);
  }
});
```

---

## 📖 JavaScript — Gotchas y Trampas Comunes

### Comparación de igualdad
```javascript
// ❌ == (loose equality) — coerción de tipos inesperada
0 == false   // true  ← trampa
'' == false  // true  ← trampa
null == undefined // true ← a veces útil, a menudo confuso

// ✅ === (strict equality) — siempre usar esto
0 === false   // false
'' === false  // false
null === undefined // false
```

### Tipos falsy
```javascript
// Valores FALSY en JavaScript:
false, 0, -0, 0n, '', "", ``, null, undefined, NaN

// Trampa con 0 y strings vacíos:
const count = 0;
if (count) { } // NO entra — 0 es falsy!

// ✅ Comparación explícita
if (count !== undefined && count !== null) { } // entra con 0
if (count > 0) { } // más claro según el contexto

// ✅ Nullish coalescing para default values
const displayCount = count ?? 'N/A'; // solo reemplaza null/undefined, no 0
const displayCount2 = count || 'N/A'; // reemplaza CUALQUIER falsy, incluyendo 0
```

### Closures en loops
```javascript
// ❌ var en loops — closure captura referencia, no valor
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100); // imprime 3, 3, 3
}

// ✅ let crea nuevo scope por iteración
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100); // imprime 0, 1, 2
}
```

### Object/Array reference vs value
```javascript
// Los objetos y arrays son pasados por REFERENCIA
const a = { x: 1 };
const b = a;
b.x = 2;
console.log(a.x); // 2 ← a fue modificado!

// ✅ Copia superficial
const c = { ...a }; // spread
const d = Object.assign({}, a);

// ✅ Copia profunda (objetos simples)
const e = JSON.parse(JSON.stringify(a)); // solo para objetos sin funciones/Date

// ✅ Copia profunda moderna
const f = structuredClone(a); // Node 17+, navegadores modernos
```

---

## 📖 Patrones Modernos / Modern Patterns

### Optional Chaining y Nullish Coalescing
```typescript
// ✅ Optional chaining — evita null pointer exceptions
const city = user?.address?.city?.name;
const firstOrder = orders?.[0]?.total;
const result = obj?.method?.();

// ✅ Nullish coalescing con optional chaining
const displayName = user?.profile?.displayName ?? user?.name ?? 'Anonymous';
```

### Destructuring avanzado
```typescript
// Con valores por defecto
const { name = 'Unknown', age = 0 } = user ?? {};

// Renombrando
const { id: userId, name: userName } = user;

// Arrays
const [first, second, ...rest] = items;
const [, , third] = items; // skip elementos

// En parámetros de función
function renderUser({ name, email, role = 'user' }: UserProps): string {
  return `${name} (${email}) - ${role}`;
}
```

---

## ❌ Anti-Patrones JS/TS / Anti-Patterns

- 🔴 **`any` en TypeScript** — deshabilita el type checker
- 🔴 **Promises sin manejo de rechazo** — errores silenciados
- 🔴 **`var`** — scope confuso, hoisting problemático
- 🔴 **Mutar objetos/arrays pasados como parámetros**
- 🟠 **`==` en lugar de `===`**
- 🟠 **Callback hell** — usar async/await
- 🟠 **`!` non-null assertion sin verificación previa** (`user!.name`)
- 🟡 **`console.log` en código de producción** — usar un logger estructurado

---

## 📚 Referencias / References
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/)
- [JavaScript.info — guía completa moderna](https://javascript.info/)
- [MDN Web Docs — JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
- [You Don't Know JS — Kyle Simpson (gratis)](https://github.com/getify/You-Dont-Know-JS)
- [Effective TypeScript — Dan Vanderkam](https://effectivetypescript.com/)
