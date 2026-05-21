# SOLID Principles / Principios SOLID

## 📌 Reglas para IA / AI Rules
- Aplica SOLID en CADA clase y módulo que diseñes
- Cuando una clase tiene múltiples razones para cambiar, viola SRP — divídela
- Cuando añadir funcionalidad requiere modificar código existente, viola OCP — usa extensión

---

## S — Single Responsibility Principle (Principio de Responsabilidad Única)

> **Una clase debe tener una sola razón para cambiar.**

### ❌ Violación
```typescript
class UserService {
  createUser(data: UserData): User { /* ... */ }
  validateEmail(email: string): boolean { /* ... */ }
  sendWelcomeEmail(user: User): void { /* ... */ } // ← responsabilidad de Email
  saveToDatabase(user: User): void { /* ... */ }   // ← responsabilidad de persistencia
  generatePDFReport(user: User): Buffer { /* ... */ } // ← responsabilidad de reportes
}
```

### ✅ Correcto
```typescript
class UserService {
  constructor(
    private emailService: EmailService,
    private userRepository: UserRepository
  ) {}

  async createUser(data: UserData): Promise<User> {
    const user = new User(data);
    await this.userRepository.save(user);
    await this.emailService.sendWelcome(user);
    return user;
  }
}

class EmailService {
  sendWelcome(user: User): Promise<void> { /* ... */ }
}

class UserRepository {
  save(user: User): Promise<void> { /* ... */ }
}
```

---

## O — Open/Closed Principle (Abierto/Cerrado)

> **El código debe estar abierto para extensión, cerrado para modificación.**

### ❌ Violación — agregar un tipo requiere modificar el switch
```typescript
function calculateDiscount(type: string, price: number): number {
  if (type === 'vip') return price * 0.8;
  if (type === 'member') return price * 0.9;
  if (type === 'student') return price * 0.85; // ← modificación al agregar
  return price;
}
```

### ✅ Correcto — extensión sin modificación
```typescript
interface DiscountStrategy {
  apply(price: number): number;
}

class VIPDiscount implements DiscountStrategy {
  apply(price: number): number { return price * 0.8; }
}

class MemberDiscount implements DiscountStrategy {
  apply(price: number): number { return price * 0.9; }
}

// Agregar StudentDiscount no requiere modificar nada existente
class StudentDiscount implements DiscountStrategy {
  apply(price: number): number { return price * 0.85; }
}

class PriceCalculator {
  calculate(price: number, discount: DiscountStrategy): number {
    return discount.apply(price);
  }
}
```

---

## L — Liskov Substitution Principle (Sustitución de Liskov)

> **Las subclases deben poder reemplazar a su clase base sin alterar el comportamiento correcto del programa.**

### ❌ Violación — Square rompe el contrato de Rectangle
```typescript
class Rectangle {
  setWidth(w: number): void { this.width = w; }
  setHeight(h: number): void { this.height = h; }
  area(): number { return this.width * this.height; }
}

class Square extends Rectangle {
  setWidth(w: number): void {
    this.width = w;
    this.height = w; // ← rompe el contrato de Rectangle
  }
}

// Esto falla con Square aunque debería funcionar con cualquier Rectangle:
function testRectangle(r: Rectangle) {
  r.setWidth(5);
  r.setHeight(3);
  console.log(r.area() === 15); // false para Square!
}
```

### ✅ Correcto — usar composición o interfaces separadas
```typescript
interface Shape {
  area(): number;
}

class Rectangle implements Shape {
  constructor(private width: number, private height: number) {}
  area(): number { return this.width * this.height; }
}

class Square implements Shape {
  constructor(private side: number) {}
  area(): number { return this.side * this.side; }
}
```

---

## I — Interface Segregation Principle (Segregación de Interfaces)

> **Los clientes no deben depender de interfaces que no usan.**

### ❌ Violación — interfaz "gorda"
```typescript
interface Animal {
  eat(): void;
  sleep(): void;
  fly(): void;   // ← un perro no puede volar
  swim(): void;  // ← no todos los animales nadan
}

class Dog implements Animal {
  eat(): void { /* ... */ }
  sleep(): void { /* ... */ }
  fly(): void { throw new Error("Dogs can't fly!"); } // ← forzado
  swim(): void { /* ... */ }
}
```

### ✅ Correcto — interfaces específicas
```typescript
interface Eatable { eat(): void; }
interface Sleepable { sleep(): void; }
interface Flyable { fly(): void; }
interface Swimmable { swim(): void; }

class Dog implements Eatable, Sleepable, Swimmable {
  eat(): void { /* ... */ }
  sleep(): void { /* ... */ }
  swim(): void { /* ... */ }
}

class Eagle implements Eatable, Sleepable, Flyable {
  eat(): void { /* ... */ }
  sleep(): void { /* ... */ }
  fly(): void { /* ... */ }
}
```

---

## D — Dependency Inversion Principle (Inversión de Dependencias)

> **Los módulos de alto nivel no deben depender de módulos de bajo nivel. Ambos deben depender de abstracciones.**

### ❌ Violación — acoplamiento directo a implementación
```typescript
class OrderService {
  private db = new MySQLDatabase(); // ← acoplado a MySQL específicamente

  createOrder(data: OrderData): void {
    this.db.query("INSERT INTO orders ...");
  }
}
```

### ✅ Correcto — depende de abstracción (interfaz)
```typescript
interface DatabaseRepository {
  query(sql: string, params?: unknown[]): Promise<unknown[]>;
  save(entity: Record<string, unknown>): Promise<void>;
}

class OrderService {
  constructor(private db: DatabaseRepository) {} // ← depende de abstracción

  async createOrder(data: OrderData): Promise<void> {
    await this.db.save({ ...data, createdAt: new Date() });
  }
}

// Fácil de cambiar de MySQL a PostgreSQL, o usar mock en tests:
const service = new OrderService(new PostgreSQLRepository());
const testService = new OrderService(new MockRepository());
```

---

## 📚 Referencias / References
- [Clean Architecture — Robert C. Martin](https://www.amazon.com/Clean-Architecture-Craftsmans-Software-Structure/dp/0134494164)
- [SOLID Principles — Digital Ocean Tutorial](https://www.digitalocean.com/community/conceptual-articles/s-o-l-i-d-the-first-five-principles-of-object-oriented-design)
