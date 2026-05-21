# Integration Testing / Tests de Integración

## 📌 Reglas para IA / AI Rules
- **Tests de integración prueban múltiples unidades juntas** — incluyendo la BD real, no mocks
- **Base de datos de test aislada** — nunca en producción, nunca compartida entre tests en paralelo
- **Limpia el estado entre tests** — usa transacciones que se hacen rollback o seeds
- **Prueba los happy paths Y los error paths** de las integraciones reales

---

## 📖 API Integration Tests (Supertest + Jest/Vitest)

```typescript
import request from 'supertest';
import { app } from '../app';
import { db } from '../infrastructure/database';
import { createTestUser, createTestOrder } from './fixtures';

describe('POST /api/v1/orders', () => {
  let authToken: string;
  let userId: string;

  beforeAll(async () => {
    // Crear usuario de test y obtener token real
    const user = await createTestUser({ email: 'test@example.com', role: 'user' });
    userId = user.id;
    authToken = generateTestToken(user.id, user.role);
  });

  afterAll(async () => {
    // Limpiar datos de test
    await db.users.delete({ where: { email: 'test@example.com' } });
    await db.$disconnect();
  });

  beforeEach(async () => {
    // Limpiar órdenes antes de cada test
    await db.orders.deleteMany({ where: { userId } });
  });

  it('should create an order and return 201 with the new order', async () => {
    const response = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        items: [{ productId: 'prod_test_1', quantity: 2 }]
      });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      status: 'pending',
      userId,
      items: expect.arrayContaining([
        expect.objectContaining({ productId: 'prod_test_1', quantity: 2 })
      ])
    });
    expect(response.headers['x-request-id']).toBeDefined();

    // Verificar que realmente se guardó en la BD
    const orderInDb = await db.orders.findUnique({ where: { id: response.body.data.id } });
    expect(orderInDb).not.toBeNull();
    expect(orderInDb!.status).toBe('pending');
  });

  it('should return 400 when items array is empty', async () => {
    const response = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ items: [] });

    expect(response.status).toBe(400);
    expect(response.body.error).toMatchObject({
      code: 'VALIDATION_ERROR',
      details: expect.arrayContaining([
        expect.objectContaining({ field: 'items' })
      ])
    });
  });

  it('should return 401 when no auth token provided', async () => {
    const response = await request(app)
      .post('/api/v1/orders')
      .send({ items: [{ productId: 'p1', quantity: 1 }] });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('should return 403 when user tries to create order for another user', async () => {
    const otherUser = await createTestUser({ email: 'other@example.com' });
    const response = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ userId: otherUser.id, items: [{ productId: 'p1', quantity: 1 }] });

    expect(response.status).toBe(403);
  });
});

describe('GET /api/v1/orders/:id', () => {
  it('should return the order for the authenticated owner', async () => {
    const { user, token } = await createAuthenticatedUser();
    const order = await createTestOrder({ userId: user.id });

    const response = await request(app)
      .get(`/api/v1/orders/${order.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.id).toBe(order.id);
  });

  it('should return 404 for a non-existent order', async () => {
    const { token } = await createAuthenticatedUser();
    const response = await request(app)
      .get('/api/v1/orders/non-existent-id')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(404);
  });
});
```

---

## 📖 Database Integration Tests

```typescript
// Usar una BD de test real (no mocks) con datos aislados
import { PrismaClient } from '@prisma/client';

// Configuración para tests
const testDb = new PrismaClient({
  datasources: { db: { url: process.env.TEST_DATABASE_URL } }
});

describe('UserRepository', () => {
  const repo = new PostgresUserRepository(testDb);

  afterEach(async () => {
    // Limpiar en orden correcto (respetando foreign keys)
    await testDb.order.deleteMany();
    await testDb.user.deleteMany();
  });

  afterAll(() => testDb.$disconnect());

  describe('findById', () => {
    it('should return user when it exists', async () => {
      // Arrange — crear dato directamente en BD de test
      const created = await testDb.user.create({
        data: { email: 'test@example.com', name: 'Test User', passwordHash: 'hash' }
      });

      // Act
      const found = await repo.findById(created.id);

      // Assert
      expect(found).not.toBeNull();
      expect(found!.email).toBe('test@example.com');
      expect(found!.name).toBe('Test User');
    });

    it('should return null when user does not exist', async () => {
      const found = await repo.findById('00000000-0000-0000-0000-000000000000');
      expect(found).toBeNull();
    });
  });

  describe('save (upsert)', () => {
    it('should create a new user', async () => {
      const user = User.create({ email: 'new@example.com', name: 'New User' });
      await repo.save(user);

      const inDb = await testDb.user.findUnique({ where: { email: 'new@example.com' } });
      expect(inDb).not.toBeNull();
    });

    it('should update an existing user', async () => {
      const existing = await testDb.user.create({
        data: { email: 'existing@example.com', name: 'Old Name', passwordHash: 'hash' }
      });

      const user = User.fromRecord({ ...existing, name: 'New Name' });
      await repo.save(user);

      const updated = await testDb.user.findUnique({ where: { id: existing.id } });
      expect(updated!.name).toBe('New Name');
    });
  });
});
```

---

## 📖 Test con Transacciones (rollback automático)

```typescript
// Patrón: cada test corre dentro de una transacción que se hace rollback
// → Más rápido que truncar tablas, datos nunca se persisten

describe('OrderService Integration', () => {
  let tx: PrismaClient;

  beforeEach(async () => {
    // Iniciar transacción de test
    tx = new PrismaClient();
    await tx.$executeRaw`BEGIN`;
  });

  afterEach(async () => {
    // Rollback → ningún dato persiste
    await tx.$executeRaw`ROLLBACK`;
    await tx.$disconnect();
  });

  it('should handle concurrent orders correctly', async () => {
    const service = new OrderService(new PostgresOrderRepository(tx), mockPaymentGateway);
    // test con datos que se limpian solos
  });
});
```

---

## 📖 Configuración de Base de Datos de Test

```bash
# package.json scripts
{
  "scripts": {
    "test": "vitest",
    "test:integration": "cross-env NODE_ENV=test DATABASE_URL=$TEST_DATABASE_URL vitest run --project integration",
    "db:test:setup": "cross-env DATABASE_URL=$TEST_DATABASE_URL prisma migrate deploy",
    "db:test:reset": "cross-env DATABASE_URL=$TEST_DATABASE_URL prisma migrate reset --force"
  }
}

# .env.test
TEST_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/myapp_test
```

```yaml
# docker-compose.test.yml — BD de test separada
services:
  test-db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: myapp_test
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5433:5432"  # puerto diferente para no conflictar con la BD de dev
    tmpfs:
      - /var/lib/postgresql/data  # en memoria → tests más rápidos, no persiste
```

---

## 📚 Referencias / References
- [Supertest](https://github.com/ladjs/supertest)
- [Testing with Prisma](https://www.prisma.io/docs/guides/testing)
- [Integration Testing Best Practices](https://martinfowler.com/bliki/IntegrationTest.html)
