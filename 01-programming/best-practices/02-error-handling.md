# Error Handling / Manejo de Errores

## 📌 Reglas para IA / AI Rules
- **Nunca silencies un error** — un catch vacío `catch(e){}` oculta bugs críticos
- **Falla rápido y explícitamente** — valida precondiciones al inicio de una función
- **Distingue errores recuperables de bugs irrecuperables** — manéjalos diferente
- **Incluye contexto en los mensajes de error** — "User not found" es inútil; "User '123' not found in users table during order checkout" es accionable

---

## 📖 Jerarquía de errores / Error Hierarchy

### TypeScript / JavaScript
```typescript
// ✅ Errores de dominio específicos
class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number = 500,
    public readonly context?: Record<string, unknown>
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

class NotFoundError extends AppError {
  constructor(resource: string, id: string) {
    super(`${resource} '${id}' not found`, 'NOT_FOUND', 404, { resource, id });
  }
}

class ValidationError extends AppError {
  constructor(field: string, reason: string) {
    super(`Validation failed for '${field}': ${reason}`, 'VALIDATION_ERROR', 400, { field, reason });
  }
}

class UnauthorizedError extends AppError {
  constructor(action: string) {
    super(`Not authorized to perform: ${action}`, 'UNAUTHORIZED', 401, { action });
  }
}

class ExternalServiceError extends AppError {
  constructor(service: string, originalError: Error) {
    super(
      `External service '${service}' failed: ${originalError.message}`,
      'EXTERNAL_SERVICE_ERROR',
      502,
      { service, originalMessage: originalError.message }
    );
  }
}
```

### Python
```python
class AppError(Exception):
    def __init__(self, message: str, code: str, status_code: int = 500):
        super().__init__(message)
        self.code = code
        self.status_code = status_code

class NotFoundError(AppError):
    def __init__(self, resource: str, resource_id: str):
        super().__init__(
            f"{resource} '{resource_id}' not found",
            code="NOT_FOUND",
            status_code=404
        )
        self.resource = resource
        self.resource_id = resource_id

class ValidationError(AppError):
    def __init__(self, field: str, reason: str):
        super().__init__(
            f"Validation failed for '{field}': {reason}",
            code="VALIDATION_ERROR",
            status_code=400
        )
```

---

## 📖 Patrones de manejo de errores

### Fail Fast — Validación al inicio
```typescript
// ✅ Valida todas las precondiciones al inicio, no en medio de la lógica
async function transferFunds(
  fromAccountId: string,
  toAccountId: string,
  amount: number
): Promise<Transfer> {
  // Validaciones al inicio
  if (!fromAccountId) throw new ValidationError('fromAccountId', 'cannot be empty');
  if (!toAccountId)   throw new ValidationError('toAccountId', 'cannot be empty');
  if (amount <= 0)    throw new ValidationError('amount', 'must be greater than 0');
  if (fromAccountId === toAccountId) {
    throw new ValidationError('toAccountId', 'cannot be same as fromAccountId');
  }

  // Lógica de negocio (sabemos que los inputs son válidos)
  const [from, to] = await Promise.all([
    accountRepository.findById(fromAccountId),
    accountRepository.findById(toAccountId)
  ]);

  if (!from) throw new NotFoundError('Account', fromAccountId);
  if (!to)   throw new NotFoundError('Account', toAccountId);
  if (from.balance < amount) {
    throw new AppError('Insufficient funds', 'INSUFFICIENT_FUNDS', 422, {
      available: from.balance,
      requested: amount
    });
  }

  return transactionService.execute({ from, to, amount });
}
```

### Manejo en capas / Layered Error Handling
```typescript
// CAPA DE REPOSITORIO: envuelve errores de infraestructura
class UserRepository {
  async findById(id: string): Promise<User | null> {
    try {
      return await this.db.users.findOne({ id });
    } catch (error) {
      // Convierte error de BD en error de dominio con contexto
      throw new ExternalServiceError('PostgreSQL', error as Error);
    }
  }
}

// CAPA DE SERVICIO: maneja lógica de negocio
class UserService {
  async getUser(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) throw new NotFoundError('User', id);
    return user;
  }
}

// CAPA DE CONTROLADOR: traduce a respuesta HTTP
class UserController {
  async getUser(req: Request, res: Response): Promise<void> {
    try {
      const user = await this.userService.getUser(req.params.id);
      res.json(user);
    } catch (error) {
      if (error instanceof NotFoundError) {
        res.status(404).json({ error: error.message, code: error.code });
      } else if (error instanceof AppError) {
        res.status(error.statusCode).json({ error: error.message, code: error.code });
      } else {
        this.logger.error('Unexpected error', { error, userId: req.params.id });
        res.status(500).json({ error: 'Internal server error', code: 'INTERNAL_ERROR' });
      }
    }
  }
}
```

### Result Pattern — Para errores esperados
```typescript
// Cuando un error es parte del flujo normal, usa Result<T, E> en lugar de throw
type Result<T, E = Error> =
  | { ok: true;  value: T }
  | { ok: false; error: E };

function parseEmail(input: string): Result<string, ValidationError> {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed.includes('@')) {
    return { ok: false, error: new ValidationError('email', 'must contain @') };
  }
  return { ok: true, value: trimmed };
}

const result = parseEmail(userInput);
if (!result.ok) {
  return res.status(400).json({ error: result.error.message });
}
const email = result.value; // TypeScript sabe que es string aquí
```

---

## 📖 Manejo de errores asíncronos

```typescript
// ✅ async/await con try/catch explícito
async function processOrder(orderId: string): Promise<void> {
  try {
    const order = await orderService.findById(orderId);
    await paymentService.charge(order.userId, order.total);
    await orderService.markCompleted(orderId);
    await emailService.sendConfirmation(order.userId, orderId);
  } catch (error) {
    if (error instanceof InsufficientFundsError) {
      await orderService.markFailed(orderId, 'insufficient_funds');
      throw error; // re-lanzar para que la capa superior decida
    }
    logger.error('Order processing failed', { orderId, error });
    throw error;
  }
}

// ✅ Promise.allSettled cuando los fallos individuales son aceptables
async function notifyAll(userIds: string[]): Promise<void> {
  const results = await Promise.allSettled(
    userIds.map(id => emailService.sendNotification(id))
  );

  const failures = results.filter(r => r.status === 'rejected');
  if (failures.length > 0) {
    logger.warn(`${failures.length}/${userIds.length} notifications failed`, {
      failures: failures.map(f => (f as PromiseRejectedResult).reason)
    });
  }
}

// ❌ No hagas esto — promesa sin manejo de rechazo
emailService.sendConfirmation(userId, orderId); // ← si falla, nadie lo sabe

// ✅ Si no necesitas await, al menos maneja el error
emailService.sendConfirmation(userId, orderId).catch(error => {
  logger.error('Failed to send confirmation email', { userId, orderId, error });
});
```

---

## ❌ Anti-Patrones / Anti-Patterns

```typescript
// 🔴 Catch vacío — el peor anti-patrón
try {
  await riskyOperation();
} catch (e) {} // ← bug silenciado para siempre

// 🔴 Atrapar todo y retornar null
try {
  return await findUser(id);
} catch (e) {
  return null; // ← no sabes si fue 404 o error de servidor
}

// 🔴 Mensaje de error sin contexto
throw new Error('Not found'); // ← ¿qué no se encontró?

// 🔴 Usar console.error en producción en lugar de logger estructurado
console.error('Something went wrong', error);

// 🔴 Capturar Error pero no relanzar errores de sistema
try {
  await operation();
} catch (error) {
  if (error instanceof Error) handleIt(error);
  // ← OutOfMemoryError o similar se pierde silenciosamente
}

// ✅ Siempre re-lanza errores que no sabes manejar
try {
  await operation();
} catch (error) {
  if (error instanceof ValidationError) {
    return res.status(400).json({ error: error.message });
  }
  throw error; // ← deja que la capa superior maneje lo inesperado
}
```

---

## 📚 Referencias / References
- [Node.js Error Handling Best Practices](https://www.joyent.com/node-js/production/design/errors)
- [Python Exception Handling — Real Python](https://realpython.com/python-exceptions/)
- [Rust Error Handling — The Book](https://doc.rust-lang.org/book/ch09-00-error-handling.html)
