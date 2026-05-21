# Object-Oriented Programming / Programación Orientada a Objetos

## 📌 Reglas para IA / AI Rules
- Preferir composición sobre herencia siempre que sea posible
- Los 4 pilares de OOP deben aplicarse con propósito, no mecánicamente
- Una clase = una responsabilidad (SRP)
- Encapsula el estado — minimiza getters/setters que solo exponen internos

---

## 📖 Los 4 Pilares de OOP / The 4 Pillars

### 1. Encapsulación / Encapsulation
```typescript
// ❌ Datos expuestos directamente
class BankAccount {
  balance: number = 0; // público — cualquiera puede modificarlo
}
account.balance = -1000; // ¡válido! — esto es un bug esperando pasar

// ✅ Estado encapsulado con lógica de negocio que lo protege
class BankAccount {
  #balance: number;
  #owner: string;

  constructor(owner: string, initialBalance: number) {
    if (initialBalance < 0) throw new Error('Initial balance cannot be negative');
    this.#owner = owner;
    this.#balance = initialBalance;
  }

  deposit(amount: number): void {
    if (amount <= 0) throw new Error('Deposit amount must be positive');
    this.#balance += amount;
  }

  withdraw(amount: number): void {
    if (amount <= 0) throw new Error('Withdrawal amount must be positive');
    if (amount > this.#balance) throw new Error('Insufficient funds');
    this.#balance -= amount;
  }

  get balance(): number { return this.#balance; }
  get owner(): string { return this.#owner; }
}
```

### 2. Herencia / Inheritance
```typescript
// ✅ Herencia cuando existe relación "es un" real
abstract class Shape {
  abstract area(): number;
  abstract perimeter(): number;
  
  toString(): string {
    return `${this.constructor.name}: area=${this.area().toFixed(2)}`;
  }
}

class Circle extends Shape {
  constructor(private radius: number) { super(); }
  area(): number { return Math.PI * this.radius ** 2; }
  perimeter(): number { return 2 * Math.PI * this.radius; }
}

class Rectangle extends Shape {
  constructor(private width: number, private height: number) { super(); }
  area(): number { return this.width * this.height; }
  perimeter(): number { return 2 * (this.width + this.height); }
}

// Polimorfismo en acción
const shapes: Shape[] = [new Circle(5), new Rectangle(4, 6)];
shapes.forEach(s => console.log(s.toString()));
```

### 3. Polimorfismo / Polymorphism
```typescript
// Polimorfismo por interfaz — el tipo más común y útil
interface NotificationSender {
  send(message: string, recipient: string): Promise<void>;
}

class EmailSender implements NotificationSender {
  async send(message: string, recipient: string): Promise<void> {
    console.log(`Sending email to ${recipient}: ${message}`);
  }
}

class SMSSender implements NotificationSender {
  async send(message: string, recipient: string): Promise<void> {
    console.log(`Sending SMS to ${recipient}: ${message}`);
  }
}

class PushNotificationSender implements NotificationSender {
  async send(message: string, recipient: string): Promise<void> {
    console.log(`Sending push to ${recipient}: ${message}`);
  }
}

// El servicio no sabe NI le importa qué implementación usa
class NotificationService {
  constructor(private sender: NotificationSender) {}
  
  async notify(message: string, recipient: string): Promise<void> {
    await this.sender.send(message, recipient);
  }
}
```

### 4. Abstracción / Abstraction
```typescript
// La abstracción oculta complejidad y expone solo lo necesario
class PaymentProcessor {
  // Interfaz pública simple:
  async processPayment(amount: number, cardToken: string): Promise<PaymentResult> {
    await this.validateCard(cardToken);
    const authorization = await this.authorizeCharge(amount, cardToken);
    return this.capturePayment(authorization);
  }
  
  // Complejidad oculta en métodos privados:
  private async validateCard(token: string): Promise<void> { /* ... */ }
  private async authorizeCharge(amount: number, token: string): Promise<Authorization> { /* ... */ }
  private async capturePayment(auth: Authorization): Promise<PaymentResult> { /* ... */ }
}
```

---

## 📖 Composición vs Herencia / Composition vs Inheritance

```typescript
// ❌ Herencia para reutilizar comportamiento (frágil)
class Animal { eat() {} sleep() {} }
class FlyingAnimal extends Animal { fly() {} }
class SwimmingAnimal extends Animal { swim() {} }
// ¿Pato? Hereda de cuál? Problema del diamante.

// ✅ Composición para reutilizar comportamiento (flexible)
interface Flyable { fly(): void; }
interface Swimmable { swim(): void; }

const canFly: Flyable = { fly() { console.log('Flying!'); } };
const canSwim: Swimmable = { swim() { console.log('Swimming!'); } };

class Duck {
  constructor(
    private flying: Flyable = canFly,
    private swimming: Swimmable = canSwim
  ) {}
  
  fly() { this.flying.fly(); }
  swim() { this.swimming.swim(); }
}
```

---

## 📖 Value Objects (Objetos de Valor)

```typescript
// ❌ Primitive Obsession
function createOrder(email: string, price: number, currency: string) {}

// ✅ Value Objects — auto-documentados y validados
class Email {
  readonly value: string;
  
  constructor(email: string) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error(`Invalid email: ${email}`);
    }
    this.value = email.toLowerCase();
  }
  
  equals(other: Email): boolean {
    return this.value === other.value;
  }
}

class Money {
  constructor(
    readonly amount: number,
    readonly currency: 'USD' | 'EUR' | 'MXN'
  ) {
    if (amount < 0) throw new Error('Money amount cannot be negative');
  }
  
  add(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error('Cannot add different currencies');
    }
    return new Money(this.amount + other.amount, this.currency);
  }
}
```

---

## ❌ Anti-Patrones OOP / OOP Anti-Patterns

- 🔴 **Anemic Domain Model** — clases con solo getters/setters y sin lógica de negocio real
- 🔴 **God Class** — una clase con 20+ métodos que hace todo
- 🔴 **Herencia profunda (>3 niveles)** — frágil, difícil de seguir
- 🟠 **Setter injection** — estado modificable desde cualquier parte
- 🟠 **`instanceof` en lógica de negocio** — señal de polimorfismo faltante
- 🟡 **Getters/setters para todos los campos** — rompe la encapsulación

---

## 📚 Referencias / References
- [Head First Design Patterns](https://www.oreilly.com/library/view/head-first-design/0596007124/)
- [Clean Architecture — Robert C. Martin](https://www.amazon.com/Clean-Architecture-Craftsmans-Software-Structure/dp/0134494164)
- [Domain-Driven Design — Eric Evans](https://www.dddcommunity.org/book/evans_2003/)
