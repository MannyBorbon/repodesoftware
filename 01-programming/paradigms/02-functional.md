# Functional Programming / Programación Funcional

## 📌 Reglas para IA / AI Rules
- Prefiere funciones puras (mismo input → mismo output, sin side effects)
- Evita mutar datos — crea nuevas copias transformadas
- Usa `map`, `filter`, `reduce` sobre loops imperativos cuando proceses colecciones
- Las funciones son ciudadanos de primera clase — pásalas como argumentos

---

## 📖 Conceptos Fundamentales

### Funciones Puras / Pure Functions
```javascript
// ❌ Impura — depende de estado externo y tiene side effects
let tax = 0.16;
function calculateTotal(price) {
  console.log('calculating...'); // side effect
  return price + (price * tax);  // depende de variable externa
}

// ✅ Pura — mismo input siempre produce mismo output, sin side effects
function calculateTotal(price: number, taxRate: number): number {
  return price + (price * taxRate);
}
// Ventajas: testeable trivialmente, cacheable, paralelizable
```

### Inmutabilidad / Immutability
```typescript
// ❌ Mutación directa
function addUser(users: User[], user: User): User[] {
  users.push(user); // muta el array original
  return users;
}

// ✅ Inmutable — retorna nueva copia
function addUser(users: User[], user: User): User[] {
  return [...users, user];
}

// ❌ Mutación de objeto
function updateUserName(user: User, name: string): User {
  user.name = name; // muta el objeto original
  return user;
}

// ✅ Inmutable
function updateUserName(user: User, name: string): User {
  return { ...user, name };
}

// Con arrays de objetos:
const updatedUsers = users.map(u =>
  u.id === targetId ? { ...u, name: newName } : u
);
```

### Higher-Order Functions / Funciones de Orden Superior
```typescript
// Map: transforma cada elemento
const prices = [10, 20, 30];
const withTax = prices.map(price => price * 1.16);
// [11.6, 23.2, 34.8]

// Filter: conserva elementos que cumplen una condición
const users = [...];
const activeAdmins = users
  .filter(u => u.isActive)
  .filter(u => u.role === 'admin');

// Reduce: acumula un resultado
const total = prices.reduce((sum, price) => sum + price, 0); // 60

// Chaining elegante
const totalRevenue = orders
  .filter(o => o.status === 'completed')
  .map(o => o.total)
  .reduce((sum, total) => sum + total, 0);
```

### Function Composition / Composición de Funciones
```typescript
// Composición: aplicar múltiples transformaciones en secuencia
const compose = <T>(...fns: Array<(x: T) => T>) =>
  (x: T): T => fns.reduceRight((acc, fn) => fn(acc), x);

const pipe = <T>(...fns: Array<(x: T) => T>) =>
  (x: T): T => fns.reduce((acc, fn) => fn(acc), x);

// Funciones simples y reutilizables
const trim = (s: string): string => s.trim();
const lowercase = (s: string): string => s.toLowerCase();
const removeSpaces = (s: string): string => s.replace(/\s+/g, '-');

// Composición — cada función hace una cosa
const slugify = pipe(trim, lowercase, removeSpaces);
console.log(slugify('  Hello World  ')); // 'hello-world'
```

### Currying y Partial Application
```typescript
// Currying: función de múltiples argumentos → cadena de funciones de un argumento
const add = (a: number) => (b: number): number => a + b;
const add5 = add(5); // función parcialmente aplicada
console.log(add5(3)); // 8

// Uso práctico: crear configuraciones reutilizables
const multiply = (factor: number) => (value: number): number => value * factor;
const double = multiply(2);
const triple = multiply(3);

const prices = [10, 20, 30];
const doubled = prices.map(double);  // [20, 40, 60]
const tripled = prices.map(triple);  // [30, 60, 90]
```

---

## 📖 Manejo de Errores Funcional / Functional Error Handling

```typescript
// Option/Maybe type — evita null/undefined explosions
type Option<T> = { kind: 'some'; value: T } | { kind: 'none' };

const some = <T>(value: T): Option<T> => ({ kind: 'some', value });
const none: Option<never> = { kind: 'none' };

function findUser(id: string): Option<User> {
  const user = database.find(u => u.id === id);
  return user ? some(user) : none;
}

// Result type — errores como valores, no excepciones
type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

async function parseJSON<T>(text: string): Promise<Result<T, string>> {
  try {
    return { ok: true, value: JSON.parse(text) as T };
  } catch {
    return { ok: false, error: `Invalid JSON: ${text.substring(0, 50)}` };
  }
}

const result = await parseJSON<User>(rawText);
if (!result.ok) {
  console.error(result.error);
  return;
}
const user = result.value; // TypeScript sabe que es User aquí
```

---

## ❌ Anti-Patrones Funcionales / Functional Anti-Patterns

- 🔴 **Mutar parámetros de funciones** — causa bugs difíciles de rastrear
- 🔴 **Funciones con side effects ocultos** — viola el principio de pure functions
- 🟠 **`reduce` complejo donde `map` + `filter` serían más claros**
- 🟠 **Cadenas de `.then()` sin manejo de errores**
- 🟡 **Sobre-abstracción funcional** — no todo necesita ser una mónada

---

## 📚 Referencias / References
- [Professor Frisby's Mostly Adequate Guide to FP (gratis)](https://mostly-adequate.gitbook.io/mostly-adequate-guide/)
- [Functional-Light JavaScript — Kyle Simpson (gratis)](https://github.com/getify/Functional-Light-JS)
- [RxJS Documentation](https://rxjs.dev/)
