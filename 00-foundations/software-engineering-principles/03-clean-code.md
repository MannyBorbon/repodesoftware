# Clean Code / Código Limpio

## 📌 Reglas para IA / AI Rules
- El código se lee muchas más veces de las que se escribe — optimiza para legibilidad
- Si necesitas un comentario para explicar QUÉ hace el código, es que el código no es lo suficientemente claro
- Funciones cortas (≤ 20 líneas), nombres descriptivos, cero efectos secundarios ocultos

---

## 📖 Nombres / Naming

### Reglas de nomenclatura
```typescript
// ❌ Nombres que no comunican intención
const d = 86400;
const lst = [];
function calc(a: number, b: number): number { return a * b; }
const x = users.filter(u => u.a === true);

// ✅ Nombres que se explican solos
const SECONDS_PER_DAY = 86400;
const activeUsers: User[] = [];
function calculateTotalPrice(unitPrice: number, quantity: number): number {
  return unitPrice * quantity;
}
const premiumUsers = users.filter(user => user.isPremium === true);
```

### Convenciones por contexto
```
Funciones:
  → verbo + sustantivo: getUserById(), calculateTotal(), validateEmail()
  → booleanos: isValid(), hasPermission(), canProceed(), shouldRetry()

Clases/Interfaces:
  → sustantivo: UserRepository, PaymentService, OrderValidator

Constantes:
  → SCREAMING_SNAKE_CASE: MAX_RETRIES, DEFAULT_TIMEOUT_MS

Variables de loop:
  → Usa nombres descriptivos cuando el cuerpo es > 3 líneas: user, item, order
  → i, j, k solo en algoritmos matemáticos cortos

Evitar:
  → Abreviaciones no estándar: mgr, proc, calc (excepto estándar del dominio)
  → Nombres genéricos: data, info, manager, helper, utils (sé más específico)
  → Prefijos como 'I' para interfaces: IUser → User
  → Tipo en el nombre: userList → users, nameString → name
```

---

## 📖 Funciones / Functions

### Reglas de oro
1. **Haz una sola cosa** — si necesitas un "y" para describir qué hace, divídela
2. **Máximo 20 líneas** — si es más larga, probablemente hace demasiado
3. **Máximo 3 parámetros** — más parámetros = API confusa; usa un objeto
4. **Sin efectos secundarios ocultos** — no modifiques estado que no se anuncia
5. **Command-Query Separation** — una función modifica estado O retorna valor, no ambos

```typescript
// ❌ Demasiados parámetros
function createUser(
  name: string,
  email: string,
  age: number,
  role: string,
  isActive: boolean,
  createdBy: string
): User { /* ... */ }

// ✅ Objeto como parámetro
interface CreateUserParams {
  name: string;
  email: string;
  age: number;
  role: string;
  isActive: boolean;
  createdBy: string;
}

function createUser(params: CreateUserParams): User { /* ... */ }
```

```typescript
// ❌ Efecto secundario oculto — nombre no sugiere que modifica estado
function getUser(id: string): User {
  const user = this.db.find(id);
  this.lastAccessLog.push({ userId: id, time: new Date() }); // ← oculto!
  return user;
}

// ✅ Sin efectos ocultos — nombrado honestamente
function getUser(id: string): User {
  return this.db.find(id);
}

function logUserAccess(userId: string): void {
  this.lastAccessLog.push({ userId, time: new Date() });
}
```

### Guard Clauses (Cláusulas de Guarda)
```typescript
// ❌ Anidamiento profundo (Pyramid of Doom)
function processPayment(payment: Payment) {
  if (payment) {
    if (payment.amount > 0) {
      if (payment.user) {
        if (payment.user.isActive) {
          // lógica real aquí — enterrada en 4 niveles
          chargeCard(payment);
        }
      }
    }
  }
}

// ✅ Guard clauses — falla rápido, código plano
function processPayment(payment: Payment): void {
  if (!payment) throw new Error('Payment is required');
  if (payment.amount <= 0) throw new Error('Payment amount must be positive');
  if (!payment.user) throw new Error('Payment must have an associated user');
  if (!payment.user.isActive) throw new Error('User account is not active');
  
  chargeCard(payment); // lógica real — clara y sin anidamiento
}
```

---

## 📖 Clases / Classes

```typescript
// ✅ Clase bien estructurada
class OrderProcessor {
  // 1. Variables de instancia al inicio
  private readonly logger: Logger;
  private readonly paymentService: PaymentService;
  
  // 2. Constructor con inyección de dependencias
  constructor(logger: Logger, paymentService: PaymentService) {
    this.logger = logger;
    this.paymentService = paymentService;
  }
  
  // 3. Métodos públicos primero
  async processOrder(order: Order): Promise<ProcessResult> {
    this.validateOrder(order);
    const payment = await this.processPayment(order);
    return this.buildResult(order, payment);
  }
  
  // 4. Métodos privados después
  private validateOrder(order: Order): void {
    if (!order.items.length) {
      throw new Error('Order must have at least one item');
    }
  }
  
  private async processPayment(order: Order): Promise<Payment> {
    return this.paymentService.charge(order.total, order.userId);
  }
  
  private buildResult(order: Order, payment: Payment): ProcessResult {
    return { orderId: order.id, paymentId: payment.id, status: 'success' };
  }
}
```

---

## 📖 Comentarios / Comments

```typescript
// ✅ Comentarios que explican el POR QUÉ, no el QUÉ

// Usamos SHA-256 y no MD5 porque el sistema externo de pagos rechaza MD5 desde 2024
const hash = crypto.createHash('sha256').update(data).digest('hex');

// El delay de 100ms es intencional — el servicio externo tiene rate limit de 10 req/s
await sleep(100);

// HACK: El proveedor de emails devuelve 200 aunque haya error; verificamos el body
if (response.body.includes('error')) {
  throw new Error('Email provider returned error in 200 response');
}

// ❌ Comentarios que solo describen el código (inútiles)
// Incrementar contador
i++;

// Verificar si el usuario es admin
if (user.role === 'admin') { /* ... */ }

// ❌ Código comentado — usa Git para esto
// const oldImplementation = () => { ... }
```

---

## 📖 Manejo de Errores / Error Handling

```typescript
// ✅ Errores específicos y con contexto
class UserNotFoundError extends Error {
  constructor(userId: string) {
    super(`User with ID "${userId}" was not found`);
    this.name = 'UserNotFoundError';
  }
}

class InsufficientFundsError extends Error {
  constructor(available: number, required: number) {
    super(`Insufficient funds: available ${available}, required ${required}`);
    this.name = 'InsufficientFundsError';
  }
}

// Manejo diferenciado por tipo
async function processOrder(orderId: string): Promise<void> {
  try {
    const order = await orderRepository.findById(orderId);
    await paymentService.charge(order);
  } catch (error) {
    if (error instanceof UserNotFoundError) {
      logger.warn('Order processing: user not found', { orderId, error });
      throw error; // re-lanza para que el caller maneje
    }
    if (error instanceof InsufficientFundsError) {
      logger.info('Payment declined: insufficient funds', { orderId });
      throw error;
    }
    // Error inesperado — loguear con stack trace completo
    logger.error('Unexpected error processing order', { orderId, error });
    throw new Error(`Failed to process order ${orderId}: ${(error as Error).message}`);
  }
}
```

---

## 📚 Referencias / References
- [Clean Code — Robert C. Martin](https://www.amazon.com/Clean-Code-Handbook-Software-Craftsmanship/dp/0132350882)
- [The Art of Readable Code — Boswell & Foucher](https://www.oreilly.com/library/view/the-art-of/9781449318482/)
- [Refactoring — Martin Fowler](https://refactoring.com/)
