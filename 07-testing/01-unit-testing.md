# Unit Testing / Tests Unitarios

## 📌 Reglas para IA / AI Rules
- **AAA Pattern siempre**: Arrange → Act → Assert — una sección clara para cada parte
- **Un comportamiento por test** — un test, una razón para fallar
- **Nombra el test como una especificación**: `should return null when user is not found`
- **Tests rápidos e independientes** — cada test puede correr solo, sin orden ni estado compartido
- **Prueba comportamiento, no implementación** — si refactorizas sin cambiar el comportamiento, los tests no deben cambiar

---

## 📖 Estructura de un test (AAA)

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { OrderService } from './OrderService';
import { InMemoryOrderRepository } from './test/InMemoryOrderRepository';
import { MockPaymentGateway } from './test/MockPaymentGateway';

describe('OrderService', () => {
  // Setup compartido
  let orderService: OrderService;
  let orderRepository: InMemoryOrderRepository;
  let paymentGateway: MockPaymentGateway;

  beforeEach(() => {
    // Cada test empieza con estado limpio
    orderRepository = new InMemoryOrderRepository();
    paymentGateway  = new MockPaymentGateway();
    orderService    = new OrderService(orderRepository, paymentGateway);
  });

  describe('createOrder', () => {
    it('should create an order with pending status', async () => {
      // Arrange
      const request = {
        userId: 'user_123',
        items: [{ productId: 'prod_1', quantity: 2, unitPrice: 10.00 }]
      };

      // Act
      const order = await orderService.createOrder(request);

      // Assert
      expect(order.status).toBe('pending');
      expect(order.total).toBe(20.00);
      expect(order.userId).toBe('user_123');
    });

    it('should persist the order in the repository', async () => {
      // Arrange
      const request = { userId: 'user_123', items: [{ productId: 'p1', quantity: 1, unitPrice: 5 }] };

      // Act
      const order = await orderService.createOrder(request);

      // Assert
      const found = await orderRepository.findById(order.id);
      expect(found).not.toBeNull();
      expect(found!.id).toBe(order.id);
    });

    it('should throw ValidationError when items list is empty', async () => {
      // Arrange
      const request = { userId: 'user_123', items: [] };

      // Act & Assert
      await expect(orderService.createOrder(request))
        .rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError with specific message for empty items', async () => {
      const request = { userId: 'user_123', items: [] };

      await expect(orderService.createOrder(request))
        .rejects.toMatchObject({
          code: 'VALIDATION_ERROR',
          message: expect.stringContaining('at least one item')
        });
    });
  });

  describe('cancelOrder', () => {
    it('should cancel a pending order', async () => {
      // Arrange
      const order = await orderRepository.save(createPendingOrder({ id: 'order_1' }));

      // Act
      await orderService.cancelOrder('order_1', 'customer_request');

      // Assert
      const updated = await orderRepository.findById('order_1');
      expect(updated!.status).toBe('cancelled');
      expect(updated!.cancellationReason).toBe('customer_request');
    });

    it('should throw when trying to cancel a completed order', async () => {
      // Arrange
      await orderRepository.save(createCompletedOrder({ id: 'order_1' }));

      // Act & Assert
      await expect(orderService.cancelOrder('order_1', 'test'))
        .rejects.toThrow(/Cannot cancel.*completed/i);
    });

    it('should throw NotFoundError when order does not exist', async () => {
      await expect(orderService.cancelOrder('nonexistent', 'test'))
        .rejects.toThrow(NotFoundError);
    });
  });
});
```

---

## 📖 Mocking — Cuándo y Cómo

```typescript
import { vi, expect, describe, it } from 'vitest';

// ✅ Mock de módulos externos (servicios de infraestructura)
vi.mock('../email/EmailService');
vi.mock('../payment/StripeGateway');

// ✅ Spy — observa llamadas sin cambiar la implementación
const sendEmailSpy = vi.spyOn(emailService, 'sendConfirmation');

await orderService.createOrder(request);

expect(sendEmailSpy).toHaveBeenCalledOnce();
expect(sendEmailSpy).toHaveBeenCalledWith(
  expect.objectContaining({ userId: 'user_123' }),
  expect.any(String) // orderId
);

// ✅ Mock function con valor de retorno
const mockPaymentGateway = {
  charge: vi.fn().mockResolvedValue({ success: true, transactionId: 'txn_123' }),
  refund: vi.fn().mockResolvedValue({ success: true }),
};

// ✅ Mock que simula fallo
const failingGateway = {
  charge: vi.fn().mockRejectedValue(new ExternalServiceError('Stripe', new Error('Network timeout'))),
};

// ✅ Mock con implementación condicional
const mockRepo = {
  findById: vi.fn().mockImplementation(async (id: string) => {
    if (id === 'known_id') return createOrder({ id });
    return null;
  })
};

// ❌ No mockees lo que no necesitas controlar
// ❌ No mockees el código bajo prueba
// ❌ Si tienes más de 5 mocks en un test, el código tiene demasiadas dependencias
```

---

## 📖 Test Doubles — Tipos

```typescript
// Stub: retorna valores predefinidos (no verifica llamadas)
class StubUserRepository implements UserRepository {
  async findById(_id: string) { return fakeUser; }
  async findByEmail(_email: string) { return null; }
}

// Mock: verifica interacciones (que fue llamado con los parámetros correctos)
class MockEmailService implements EmailService {
  public sentEmails: Array<{ to: string; template: string }> = [];
  async send(to: string, template: string) {
    this.sentEmails.push({ to, template });
  }
}
// En el test:
expect(mockEmailService.sentEmails).toHaveLength(1);
expect(mockEmailService.sentEmails[0].to).toBe('user@example.com');

// Fake: implementación simplificada pero funcional
class InMemoryUserRepository implements UserRepository {
  private users = new Map<string, User>();
  async findById(id: string) { return this.users.get(id) ?? null; }
  async save(user: User) { this.users.set(user.id, user); return user; }
}

// Spy: envuelve la implementación real y observa
const spy = vi.spyOn(realService, 'expensiveOperation');
await underTest.doSomething();
expect(spy).toHaveBeenCalledWith(expectedArgs);
```

---

## 📖 Testing de Funciones Puras

```typescript
// Funciones puras son las más fáciles de testear — no necesitan mocks
describe('calculateOrderDiscount', () => {
  it.each([
    { code: 'SUMMER20', subtotal: 100, expected: 80 },
    { code: 'HALF50',   subtotal: 100, expected: 50 },
    { code: 'INVALID',  subtotal: 100, expected: 100 },
    { code: null,       subtotal: 100, expected: 100 },
    { code: 'SUMMER20', subtotal: 0,   expected: 0 },
  ])('should return $expected for code $code with subtotal $subtotal', ({ code, subtotal, expected }) => {
    expect(calculateOrderDiscount(code, subtotal)).toBe(expected);
  });
});
```

---

## 📖 Coverage — Qué medir y qué no

```typescript
// vitest.config.ts
export default {
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      thresholds: {
        lines:      80,
        functions:  80,
        branches:   75,
        statements: 80,
      },
      // Excluir archivos que no necesitan tests
      exclude: [
        'src/**/*.d.ts',
        'src/**/index.ts',        // solo re-exports
        'src/**/*.stories.tsx',   // Storybook stories
        'src/test/**',            // helpers de test
        'src/migrations/**',      // migraciones de BD
        'src/seeds/**',           // seeds de BD
      ]
    }
  }
};

// ⚠️ Coverage alto NO garantiza calidad:
// Puedes tener 100% coverage con tests que no verifican nada útil
// Los branches y edge cases son más importantes que los happy paths
```

---

## 📚 Referencias / References
- [Vitest Documentation](https://vitest.dev/)
- [Jest Documentation](https://jestjs.io/)
- [Testing JavaScript — Kent C. Dodds](https://testingjavascript.com/)
- [Unit Testing Principles — Vladimir Khorikov](https://www.manning.com/books/unit-testing)
