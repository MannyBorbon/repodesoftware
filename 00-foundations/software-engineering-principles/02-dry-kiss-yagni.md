# DRY, KISS, YAGNI & Other Principles

## 📌 Reglas para IA / AI Rules
- Si el mismo bloque de código aparece 2+ veces, extráelo inmediatamente a una función
- No añadas funcionalidad que no se necesita HOY — YAGNI
- La solución más simple que funciona es la correcta — KISS

---

## DRY — Don't Repeat Yourself

> **Cada pieza de conocimiento debe tener una representación única, no ambigua y autoritativa en un sistema.**

### ❌ Violación
```typescript
// Lógica de validación duplicada en múltiples lugares
function createUser(email: string, age: number) {
  if (!email.includes('@')) throw new Error('Invalid email');
  if (age < 0 || age > 150) throw new Error('Invalid age');
  // ...
}

function updateUser(email: string, age: number) {
  if (!email.includes('@')) throw new Error('Invalid email'); // DUPLICADO
  if (age < 0 || age > 150) throw new Error('Invalid age');   // DUPLICADO
  // ...
}
```

### ✅ Correcto
```typescript
function validateEmail(email: string): void {
  if (!email.includes('@')) throw new Error('Invalid email');
}

function validateAge(age: number): void {
  if (age < 0 || age > 150) throw new Error('Invalid age');
}

function createUser(email: string, age: number) {
  validateEmail(email);
  validateAge(age);
  // ...
}

function updateUser(email: string, age: number) {
  validateEmail(email);
  validateAge(age);
  // ...
}
```

### DRY en configuración
```typescript
// ❌ Valores mágicos repetidos
const timeoutA = 5000;
const timeoutB = 5000;
setTimeout(fetchData, 5000);

// ✅ Fuente única de verdad
const REQUEST_TIMEOUT_MS = 5000;
const timeoutA = REQUEST_TIMEOUT_MS;
const timeoutB = REQUEST_TIMEOUT_MS;
setTimeout(fetchData, REQUEST_TIMEOUT_MS);
```

---

## KISS — Keep It Simple, Stupid

> **La mayoría de sistemas funcionan mejor si se mantienen simples. La complejidad innecesaria debe evitarse.**

### ❌ Over-engineered
```typescript
// Una función que solo necesita retornar el saludo
class GreetingFactory {
  private strategy: GreetingStrategy;
  
  constructor(strategyType: GreetingStrategyType) {
    this.strategy = GreetingStrategyFactory.create(strategyType);
  }
  
  greet(name: string): string {
    return this.strategy.execute(name);
  }
}
```

### ✅ Simple y claro
```typescript
function greet(name: string): string {
  return `Hello, ${name}!`;
}
```

### Reglas KISS
1. Si puedes resolverlo con una función, no uses una clase
2. Si puedes resolverlo con código simple, no uses un patrón de diseño
3. Si el código necesita un comentario largo para explicarse, simplifica el código
4. No optimices prematuramente — primero hazlo funcionar, luego hazlo rápido

---

## YAGNI — You Aren't Gonna Need It

> **No implementes funcionalidad hasta que la necesites.**

### ❌ Violación
```typescript
// El sistema solo necesita guardar y recuperar usuarios HOY
class UserRepository {
  save(user: User): void { /* ... */ }
  findById(id: string): User { /* ... */ }
  
  // YAGNI violations — nadie lo pidió:
  exportToCSV(users: User[]): string { /* ... */ }
  importFromXML(xml: string): User[] { /* ... */ }
  syncWithLDAPServer(): void { /* ... */ }
  generateMonthlyReport(): Buffer { /* ... */ }
}
```

### ✅ Solo lo necesario hoy
```typescript
class UserRepository {
  save(user: User): Promise<void> { /* ... */ }
  findById(id: string): Promise<User | null> { /* ... */ }
  // Añadir más cuando sea necesario, no antes
}
```

---

## Otros Principios Fundamentales / Other Key Principles

### Composition over Inheritance / Composición sobre Herencia
```typescript
// ❌ Herencia profunda — frágil, difícil de cambiar
class Animal { eat() {} }
class Mammal extends Animal { breathe() {} }
class Dog extends Mammal { bark() {} }
class PoliceDog extends Dog { sniff() {} }

// ✅ Composición — flexible, fácil de cambiar
class Dog {
  constructor(
    private abilities: DogAbility[] // comportamientos compuestos
  ) {}
  
  perform(action: string): void {
    const ability = this.abilities.find(a => a.handles(action));
    ability?.execute();
  }
}
```

### Law of Demeter / Ley de Deméter (Principio de Menor Conocimiento)
```typescript
// ❌ Viola Law of Demeter — "hablas con extraños"
const streetName = user.getAddress().getCity().getStreet().getName();

// ✅ Encapsula la navegación
const streetName = user.getStreetName(); // User sabe cómo obtenerlo
// o usa Optional chaining con cautela:
const streetName = user?.address?.city?.street?.name;
```

### Separation of Concerns / Separación de Preocupaciones
```
UI Layer:       solo presentación, sin lógica de negocio
Business Layer: reglas de negocio, sin detalles de UI o BD
Data Layer:     persistencia, sin lógica de negocio

Ejemplo en React:
  components/   → solo UI, recibe datos via props
  hooks/        → lógica de estado y efectos
  services/     → llamadas API y lógica de negocio
  utils/        → funciones puras reutilizables
```

### Fail Fast / Falla Rápido
```typescript
// ❌ Detecta el error tarde — difícil de debuggear
function processOrder(order: Order | null) {
  const items = order.items; // puede fallar con null pointer aquí
  // ... 100 líneas después se manifiesta el problema
}

// ✅ Falla inmediatamente con mensaje claro
function processOrder(order: Order | null): void {
  if (!order) {
    throw new Error('processOrder: order cannot be null');
  }
  if (!order.items?.length) {
    throw new Error(`processOrder: order ${order.id} has no items`);
  }
  // ... código seguro aquí
}
```

---

## 📚 Referencias / References
- [The Pragmatic Programmer — Hunt & Thomas](https://pragprog.com/titles/tpp20/the-pragmatic-programmer-20th-anniversary-edition/)
- [Refactoring — Martin Fowler](https://martinfowler.com/books/refactoring.html)
- [Clean Code — Robert C. Martin](https://www.amazon.com/Clean-Code-Handbook-Software-Craftsmanship/dp/0132350882)
