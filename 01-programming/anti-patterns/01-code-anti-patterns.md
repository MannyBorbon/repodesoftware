# Code Anti-Patterns / Anti-Patrones de Código

## 🔴 God Object / Clase Dios
Una clase que sabe demasiado o hace demasiado. Viola SRP.

```typescript
// ❌ God Object — hace todo
class UserManager {
  createUser() {}
  deleteUser() {}
  sendWelcomeEmail() {}
  validateEmail() {}
  hashPassword() {}
  generateJWT() {}
  chargeSubscription() {}
  sendInvoice() {}
  generateReport() {}
  exportToCsv() {}
  logActivity() {}
}

// ✅ Responsabilidades separadas
class UserRepository   { createUser(); deleteUser(); }
class EmailService     { sendWelcomeEmail(); sendInvoice(); }
class AuthService      { hashPassword(); generateJWT(); }
class BillingService   { chargeSubscription(); }
class ReportingService { generateReport(); exportToCsv(); }
```

---

## 🔴 Magic Numbers / Números Mágicos
Valores literales sin nombre que no explican su propósito.

```typescript
// ❌ ¿Qué significan 86400, 3, 0.15?
if (Date.now() - user.lastLogin > 86400000) expireSession();
if (failedAttempts >= 3) lockAccount();
const fee = amount * 0.15;

// ✅ Constantes con nombre descriptivo
const SESSION_EXPIRY_MS       = 24 * 60 * 60 * 1000; // 24 hours
const MAX_FAILED_LOGIN_ATTEMPTS = 3;
const PLATFORM_FEE_RATE       = 0.15; // 15% platform fee

if (Date.now() - user.lastLogin > SESSION_EXPIRY_MS) expireSession();
if (failedAttempts >= MAX_FAILED_LOGIN_ATTEMPTS) lockAccount();
const fee = amount * PLATFORM_FEE_RATE;
```

---

## 🔴 Spaghetti Code
Flujo de control enredado con múltiples niveles de anidamiento (arrow anti-pattern).

```typescript
// ❌ Pyramid of doom / Arrow anti-pattern
async function processOrder(orderId: string) {
  const order = await getOrder(orderId);
  if (order) {
    const user = await getUser(order.userId);
    if (user) {
      if (user.isActive) {
        const payment = await processPayment(order);
        if (payment.success) {
          const email = await sendConfirmation(user, order);
          if (email.sent) {
            return { success: true };
          } else {
            return { success: false, reason: 'email failed' };
          }
        } else {
          return { success: false, reason: 'payment failed' };
        }
      } else {
        return { success: false, reason: 'inactive user' };
      }
    } else {
      return { success: false, reason: 'user not found' };
    }
  } else {
    return { success: false, reason: 'order not found' };
  }
}

// ✅ Early returns / Guard clauses
async function processOrder(orderId: string) {
  const order = await getOrder(orderId);
  if (!order) throw new NotFoundError('Order', orderId);

  const user = await getUser(order.userId);
  if (!user) throw new NotFoundError('User', order.userId);
  if (!user.isActive) throw new ValidationError('user', 'account is inactive');

  const payment = await processPayment(order);
  if (!payment.success) throw new PaymentError(payment.failureReason);

  await sendConfirmation(user, order).catch(err =>
    logger.warn({ err, userId: user.id }, 'Confirmation email failed (non-critical)')
  );

  return { success: true };
}
```

---

## 🔴 Copy-Paste Programming / Código Duplicado
Código idéntico o casi idéntico repetido en múltiples lugares. Viola DRY.

```typescript
// ❌ Validación de email duplicada en 4 lugares
// En UserController:
if (!email || !email.includes('@')) return res.status(400).json({ error: 'Invalid email' });
// En AuthController:
if (!email || !email.includes('@')) return res.status(400).json({ error: 'Invalid email' });

// ✅ Función reutilizable
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
// O mejor, usa una librería validada: zod, yup, class-validator
```

---

## 🔴 Primitive Obsession
Usar tipos primitivos en lugar de objetos del dominio.

```typescript
// ❌ Primitivos para conceptos del dominio
function createOrder(userId: string, amount: number, currency: string): Order {}
function transferFunds(fromId: string, toId: string, amount: number): void {}

// ✅ Value Objects — el tipo expresa el dominio
type UserId    = string & { readonly _brand: 'UserId' };
type Money     = { readonly amount: number; readonly currency: 'USD' | 'EUR' | 'GBP' };
type AccountId = string & { readonly _brand: 'AccountId' };

function createOrder(userId: UserId, price: Money): Order {}
function transferFunds(from: AccountId, to: AccountId, amount: Money): void {}
```

---

## 🔴 Feature Envy
Una función usa más datos de otra clase que de la propia.

```typescript
// ❌ OrderPrinter "envidia" datos de Order
class OrderPrinter {
  print(order: Order): string {
    return `Order #${order.id}: ${order.items.length} items, 
            subtotal: ${order.items.reduce((s, i) => s + i.price * i.qty, 0)}, 
            tax: ${order.items.reduce((s,i) => s+i.price*i.qty,0) * order.taxRate}`;
  }
}

// ✅ La lógica pertenece a Order
class Order {
  getSubtotal(): number { return this.items.reduce((s, i) => s + i.price * i.qty, 0); }
  getTax(): number      { return this.getSubtotal() * this.taxRate; }
  getTotal(): number    { return this.getSubtotal() + this.getTax(); }
  toString(): string    { return `Order #${this.id}: ${this.items.length} items, total: ${this.getTotal()}`; }
}
```

---

## 🔴 Shotgun Surgery
Un cambio pequeño requiere modificar muchas clases/archivos.
**Señal**: "Agregar un campo nuevo al usuario requiere cambiar 12 archivos."
**Solución**: Centralizar el acceso a datos, usar el patrón Repository.

---

## 🔴 Yo-Yo Problem
La lógica rebota entre muchos archivos/clases y es difícil seguirla.
**Señal**: Para entender qué hace una operación, debes abrir 8 archivos.
**Solución**: Cohesión alta — la lógica relacionada debe estar junta.

---

## 🟠 Boolean Parameter Flag
Funciones con parámetros boolean que cambian el comportamiento radicalmente.

```typescript
// ❌ ¿Qué hace el `true`?
renderUser(user, true);

// ✅ Dos funciones con nombres descriptivos
renderUserCard(user);
renderUserModal(user);

// O un objeto de opciones
renderUser(user, { mode: 'modal' });
```

---

## 🟠 Long Parameter List
Funciones con demasiados parámetros (más de 3-4).

```typescript
// ❌ Difícil de llamar, fácil de confundir el orden
createUser('Alice', 'alice@example.com', 'hashed123', 'admin', true, null, 'en-US');

// ✅ Objeto de opciones con tipos
interface CreateUserOptions {
  name: string;
  email: string;
  passwordHash: string;
  role?: 'admin' | 'user';
  isActive?: boolean;
  referrerId?: string | null;
  locale?: string;
}
createUser({ name: 'Alice', email: 'alice@example.com', passwordHash: 'h123' });
```

---

## 🟠 Dead Code / Código Muerto
Código comentado, variables no usadas, funciones que nunca se llaman.

```typescript
// ❌ Código comentado en producción
// const oldMethod = () => { ... };
// function legacyCalculation(x) { return x * 1.2; }

// ❌ Variables declaradas pero no usadas
const unusedConfig = loadConfig();
const result = processItems(items); // result nunca se usa

// ✅ Usa git log si necesitas código anterior — no lo comentes
// ✅ Configura ESLint/TypeScript para detectar código muerto
```

---

## 📚 Referencias
- [Refactoring — Martin Fowler](https://refactoring.com/)
- [Clean Code — Robert C. Martin](https://www.goodreads.com/book/show/3735293-clean-code)
- [SourceMaking — Anti-Patterns](https://sourcemaking.com/antipatterns)
