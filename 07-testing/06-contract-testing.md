# Contract Testing / Tests de Contrato

## 📌 Reglas para IA / AI Rules
- **Contract tests reemplazan los E2E inter-servicio** — más rápidos y menos frágiles que tests que levantan múltiples servicios
- **El consumer define el contrato** — no el proveedor; el consumer dice qué necesita
- **Los contracts se verifican en CI de ambos lados** — el proveedor no puede romper el consumer sin saberlo
- **Pact para REST/GraphQL, Protocol Buffers para gRPC** — la herramienta depende del protocolo

---

## 📖 El Problema que Resuelven

```
Sin contract testing:
  OrderService (consumer) → llama a → ProductService (provider)
  
  Problema 1: ProductService cambia el campo "price" a "unitPrice"
              → OrderService se rompe en producción
              → Nadie lo detectó en QA porque los tests corrían servicios reales
  
  Problema 2: Para testar la integración necesitas levantar ambos servicios
              → Tests lentos, frágiles, difíciles de mantener

Con contract testing (Pact):
  1. OrderService (consumer) escribe un test que define qué espera de ProductService
     → genera un archivo "pact" (el contrato)
  
  2. ProductService (provider) verifica que cumple el contrato en su CI
     → sin necesidad de levantar OrderService
  
  3. Si ProductService quiere cambiar algo que viola el contrato → CI falla
     → Fuerza coordinación entre equipos antes del breaking change
```

---

## 📖 Pact — Consumer Side

```typescript
// order-service/src/tests/product-service.pact.test.ts
import { Pact } from '@pact-foundation/pact';
import { like, term } from '@pact-foundation/pact/src/dsl/matchers';
import path from 'path';
import { ProductServiceClient } from '../clients/ProductServiceClient';

const provider = new Pact({
  consumer: 'OrderService',
  provider: 'ProductService',
  port: 8080,
  log: path.resolve(process.cwd(), 'logs', 'pact.log'),
  dir: path.resolve(process.cwd(), 'pacts'),  // Aquí se guarda el contrato
  logLevel: 'warn',
});

describe('ProductService contract', () => {
  beforeAll(() => provider.setup());
  afterEach(() => provider.verify());
  afterAll(() => provider.finalize());

  describe('GET /api/v1/products/:id', () => {
    it('returns a product with price and availability', async () => {
      // Definir la interacción esperada
      await provider.addInteraction({
        state: 'product prod_001 exists and is in stock',
        uponReceiving: 'a request for product prod_001',
        withRequest: {
          method: 'GET',
          path: '/api/v1/products/prod_001',
          headers: { Accept: 'application/json' },
        },
        willRespondWith: {
          status: 200,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: {
            data: {
              id: 'prod_001',
              name: like('Widget Pro'),        // like: el valor importa el TIPO, no el valor exacto
              price: {
                amount: like(29.99),           // number, no exactamente 29.99
                currency: term({ generate: 'USD', matcher: '^[A-Z]{3}$' })
              },
              inStock: like(true),             // boolean
              stockCount: like(150),           // number
            }
          },
        },
      });

      // El test real usa el cliente real, contra el mock server de Pact
      const client = new ProductServiceClient(`http://localhost:8080`);
      const product = await client.getProduct('prod_001');

      expect(product.id).toBe('prod_001');
      expect(product.price.amount).toBeGreaterThan(0);
      expect(product.price.currency).toMatch(/^[A-Z]{3}$/);
      expect(typeof product.inStock).toBe('boolean');
    });

    it('returns 404 when product does not exist', async () => {
      await provider.addInteraction({
        state: 'product prod_999 does not exist',
        uponReceiving: 'a request for non-existent product',
        withRequest: {
          method: 'GET',
          path: '/api/v1/products/prod_999',
        },
        willRespondWith: {
          status: 404,
          body: {
            error: {
              code: like('NOT_FOUND'),
              message: like('Product not found'),
            }
          },
        },
      });

      const client = new ProductServiceClient(`http://localhost:8080`);
      await expect(client.getProduct('prod_999')).rejects.toThrow('Product not found');
    });
  });
});
```

---

## 📖 Pact — Provider Side Verification

```typescript
// product-service/src/tests/pact-verification.test.ts
import { Verifier } from '@pact-foundation/pact';
import path from 'path';
import { app } from '../app';
import { TestDataFactory } from './helpers/TestDataFactory';

describe('Pact Provider Verification', () => {
  let server: http.Server;

  beforeAll(async () => {
    server = app.listen(3001);
  });

  afterAll(() => server.close());

  it('verifies all contracts from consumers', async () => {
    const verifier = new Verifier({
      provider: 'ProductService',
      providerBaseUrl: 'http://localhost:3001',

      // Opción 1: leer pacts desde el filesystem (desarrollo local)
      pactUrls: [
        path.resolve(__dirname, '../../order-service/pacts/OrderService-ProductService.json'),
      ],

      // Opción 2: Pact Broker (recomendado para producción)
      // pactBrokerUrl: 'https://mybroker.pactflow.io',
      // pactBrokerToken: process.env.PACT_BROKER_TOKEN,
      // consumerVersionSelectors: [{ mainBranch: true }, { deployedOrReleased: true }],

      // Configurar estados del provider (stateHandlers)
      stateHandlers: {
        'product prod_001 exists and is in stock': async () => {
          await TestDataFactory.createProduct({
            id: 'prod_001',
            name: 'Widget Pro',
            price: { amount: 29.99, currency: 'USD' },
            stockCount: 150
          });
        },
        'product prod_999 does not exist': async () => {
          await TestDataFactory.deleteProduct('prod_999');
        },
      },

      publishVerificationResult: process.env.CI === 'true',
      providerVersion: process.env.GIT_SHA ?? 'local',
      providerVersionBranch: process.env.GIT_BRANCH ?? 'local',
    });

    return verifier.verifyProvider();
  });
});
```

---

## 📖 Pact Broker — Gestión Centralizada de Contratos

```yaml
# docker-compose.pact-broker.yml
services:
  pact-broker:
    image: pactfoundation/pact-broker:latest
    ports:
      - "9292:9292"
    environment:
      PACT_BROKER_DATABASE_URL: postgresql://postgres:password@pact-db/pact
      PACT_BROKER_BASIC_AUTH_USERNAME: admin
      PACT_BROKER_BASIC_AUTH_PASSWORD: admin
    depends_on:
      - pact-db
  
  pact-db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: pact
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password

# CI/CD con can-i-deploy
# Antes de desplegar ProductService, verificar que no rompe ningún consumer
```

```bash
# package.json scripts del consumer (OrderService)
"pact:publish": "pact-broker publish pacts/ --broker-base-url $PACT_BROKER_URL --broker-token $PACT_BROKER_TOKEN --consumer-app-version $GIT_SHA --branch $GIT_BRANCH"

# package.json scripts del provider (ProductService)  
"pact:verify": "jest pact-verification.test.ts"

# CI: verificar que es seguro deployar
"pact:can-deploy": "pact-broker can-i-deploy --pacticipant ProductService --version $GIT_SHA --to-environment production --broker-base-url $PACT_BROKER_URL"

# Si can-i-deploy falla: ProductService rompe un consumer, no deployar
```

---

## 📖 Schema Contracts — API sin Pact

```typescript
// Alternativa más simple: validar schemas con JSON Schema / Zod

// Shared package: @myapp/contracts
export const ProductResponseSchema = z.object({
  data: z.object({
    id: z.string(),
    name: z.string(),
    price: z.object({
      amount: z.number().positive(),
      currency: z.string().length(3),
    }),
    inStock: z.boolean(),
  }),
});

export type ProductResponse = z.infer<typeof ProductResponseSchema>;

// Consumer (OrderService): valida la respuesta contra el schema compartido
const response = await fetch(`${PRODUCT_SERVICE_URL}/api/v1/products/${productId}`);
const data = ProductResponseSchema.parse(await response.json());

// Provider (ProductService): valida su propio output contra el mismo schema
it('GET /products/:id returns valid schema', async () => {
  const response = await request(app).get('/api/v1/products/prod_001');
  const result = ProductResponseSchema.safeParse(response.body);
  expect(result.success).toBe(true);
});

// Ventaja: simple, zero external tools
// Desventaja: no detecta automáticamente breaking changes en tiempo real
```

---

## 📚 Referencias / References
- [Pact Documentation](https://docs.pact.io/)
- [PactFlow — SaaS Pact Broker](https://pactflow.io/)
- [Contract Testing — Martin Fowler](https://martinfowler.com/bliki/ContractTest.html)
- [Consumer-Driven Contract Testing](https://martinfowler.com/articles/consumerDrivenContracts.html)
