# Architectural Patterns / Patrones Arquitecturales

## 📌 Reglas para IA / AI Rules
- **Elige la arquitectura más simple que resuelva el problema** — no uses microservicios para un MVP
- **Las dependencias siempre deben fluir hacia el dominio**, nunca al revés
- **Un módulo = una responsabilidad de negocio** claramente definida

---

## 📖 Layered Architecture / Arquitectura en Capas

```
┌─────────────────────────────────┐
│  Presentation Layer             │  Controllers, Views, REST handlers
│  (HTTP, CLI, GraphQL)           │
├─────────────────────────────────┤
│  Application Layer              │  Use Cases, Application Services
│  (Orchestrates domain)          │  No business logic here
├─────────────────────────────────┤
│  Domain Layer                   │  Entities, Value Objects, Domain Services
│  (Business Logic)               │  No external dependencies
├─────────────────────────────────┤
│  Infrastructure Layer           │  DB, External APIs, Queues, Email
│  (I/O, External Systems)        │  Implements interfaces from domain
└─────────────────────────────────┘

Regla de dependencias: las capas superiores pueden depender de las inferiores,
pero las inferiores NUNCA dependen de las superiores.
```

---

## 📖 Hexagonal Architecture (Ports & Adapters)

```
             ┌──────────────────────────────┐
 HTTP ──────>│   Port (input interface)     │
 CLI  ──────>│                              │
 Queue──────>│      DOMAIN / APPLICATION    │
             │                              │
             │   Port (output interface)    │<──── DB Adapter (Postgres)
             │                              │<──── Email Adapter (SendGrid)
             └──────────────────────────────┘<──── Queue Adapter (Redis)
```

```typescript
// Puerto de entrada (define cómo el mundo exterior llama al dominio)
interface CreateOrderUseCase {
  execute(request: CreateOrderRequest): Promise<CreateOrderResult>;
}

// Puerto de salida (define lo que el dominio necesita del exterior)
interface OrderRepository {
  save(order: Order): Promise<void>;
  findById(id: OrderId): Promise<Order | null>;
}

interface PaymentGateway {
  charge(request: ChargeRequest): Promise<ChargeResult>;
}

// El dominio solo conoce los puertos (interfaces), no los adaptadores
class CreateOrderService implements CreateOrderUseCase {
  constructor(
    private readonly orderRepo: OrderRepository,    // puerto de salida
    private readonly paymentGateway: PaymentGateway // puerto de salida
  ) {}

  async execute(request: CreateOrderRequest): Promise<CreateOrderResult> {
    const order = Order.create(request.items, request.userId);
    const payment = await this.paymentGateway.charge({ amount: order.total });
    order.markPaid(payment.transactionId);
    await this.orderRepo.save(order);
    return CreateOrderResult.success(order.id);
  }
}

// Adaptadores (en la capa de infraestructura)
class PostgresOrderRepository implements OrderRepository { ... }
class StripePaymentGateway implements PaymentGateway { ... }
class InMemoryOrderRepository implements OrderRepository { ... } // para tests
```

---

## 📖 Clean Architecture

```
                      ┌──────────┐
                      │ Entities │  ← Enterprise Business Rules
                      └────┬─────┘
                           │
                    ┌──────┴──────┐
                    │  Use Cases  │  ← Application Business Rules
                    └──────┬──────┘
                           │
              ┌────────────┴────────────┐
              │  Interface Adapters     │  ← Controllers, Presenters, Gateways
              └────────────┬────────────┘
                           │
     ┌─────────────────────┴─────────────────────┐
     │  Frameworks & Drivers                      │  ← DB, Web, UI, Devices
     └────────────────────────────────────────────┘

Dependency Rule: los círculos internos NO SABEN NADA de los externos.
```

---

## 📖 CQRS — Command Query Responsibility Segregation

```typescript
// Separar operaciones de ESCRITURA (Commands) y LECTURA (Queries)

// Commands — modifican estado, no retornan datos
interface CreateOrderCommand {
  type: 'CREATE_ORDER';
  userId: string;
  items: OrderItemDto[];
}

// Queries — leen estado, no lo modifican, pueden estar optimizadas
interface GetOrderSummaryQuery {
  type: 'GET_ORDER_SUMMARY';
  userId: string;
  page: number;
  pageSize: number;
}

// Command Handler — usa el modelo de dominio completo
class CreateOrderCommandHandler {
  async handle(cmd: CreateOrderCommand): Promise<void> {
    const order = Order.create(cmd.items, cmd.userId);
    await this.orderRepo.save(order);
    await this.eventBus.publish(new OrderCreatedEvent(order.id));
  }
}

// Query Handler — puede usar una vista desnormalizada optimizada para lectura
class GetOrderSummaryQueryHandler {
  async handle(query: GetOrderSummaryQuery): Promise<OrderSummaryPage> {
    // Puede consultar una vista separada, Redis, o Elasticsearch
    return this.readModel.getOrderSummaries(query.userId, query.page, query.pageSize);
  }
}

// Cuándo usar CQRS:
// ✅ Cuando los patrones de lectura y escritura son muy diferentes
// ✅ Cuando necesitas escalar lectura y escritura por separado
// ❌ No para CRUD simple — sobre-ingeniería garantizada
```

---

## 📖 Event-Driven Architecture

```typescript
// Los servicios se comunican a través de eventos, no llamadas directas

interface DomainEvent {
  readonly eventId: string;
  readonly eventType: string;
  readonly occurredAt: Date;
  readonly aggregateId: string;
}

class OrderCreatedEvent implements DomainEvent {
  readonly eventId = crypto.randomUUID();
  readonly eventType = 'ORDER_CREATED';
  readonly occurredAt = new Date();

  constructor(
    readonly aggregateId: string,   // orderId
    readonly userId: string,
    readonly total: number,
    readonly items: OrderItemDto[]
  ) {}
}

// Publisher — solo publica, no sabe quién escucha
class OrderService {
  async createOrder(request: CreateOrderRequest): Promise<Order> {
    const order = Order.create(request);
    await this.orderRepo.save(order);
    await this.eventBus.publish(new OrderCreatedEvent(order.id, request.userId, order.total, order.items));
    return order;
  }
}

// Subscribers — reaccionan de forma independiente
class InventoryService {
  @EventHandler(OrderCreatedEvent)
  async onOrderCreated(event: OrderCreatedEvent): Promise<void> {
    await this.reserveStock(event.items);
  }
}

class EmailService {
  @EventHandler(OrderCreatedEvent)
  async onOrderCreated(event: OrderCreatedEvent): Promise<void> {
    await this.sendOrderConfirmation(event.userId, event.aggregateId);
  }
}
```

---

## 📖 Microservices — Cuándo y Cómo

### Cuándo SÍ usar microservicios
```
✅ Equipos grandes (10+ devs) que necesitan autonomía de deployment
✅ Partes del sistema con requisitos de escala muy diferentes
✅ Dominios bien definidos y estables (no cambian de forma frecuente)
✅ Ya tienes un monolito modular que entienden bien y quieres extraer
```

### Cuándo NO usar microservicios
```
❌ Startup / MVP (usa monolito modular primero)
❌ Menos de 5 ingenieros
❌ El dominio aún no está bien entendido
❌ No tienes infraestructura para observabilidad distribuida
```

### Comunicación entre servicios
```
Sincrónica (request/response):
  → REST/HTTP para APIs externas o cuando necesitas resultado inmediato
  → gRPC para comunicación interna de alta performance

Asincrónica (eventos/mensajes):
  → Kafka / RabbitMQ / SQS para eventos de negocio
  → Ventaja: desacoplamiento, resiliencia
  → Desventaja: consistencia eventual, más complejo de debuggear
```

---

## 📖 Monolito Modular — El punto de partida correcto

```
src/
├── modules/
│   ├── users/
│   │   ├── domain/       (User, UserRepository interface)
│   │   ├── application/  (CreateUserUseCase, etc.)
│   │   ├── infrastructure/ (PostgresUserRepository)
│   │   └── presentation/ (UserController, UserRouter)
│   ├── orders/
│   │   ├── domain/
│   │   ├── application/
│   │   ├── infrastructure/
│   │   └── presentation/
│   └── payments/
│       └── ...
├── shared/
│   ├── domain/   (base entities, value objects)
│   ├── errors/   (AppError hierarchy)
│   └── events/   (EventBus interface)
└── main.ts

Ventajas:
- Mismo proceso → sin overhead de red
- Fácil de desarrollar y debuggear
- Cuando crezca, los módulos bien aislados son fáciles de extraer a microservicios
```

---

## 📚 Referencias / References
- [Clean Architecture — Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Hexagonal Architecture — Alistair Cockburn](https://alistair.cockburn.us/hexagonal-architecture/)
- [Building Microservices — Sam Newman](https://samnewman.io/books/building_microservices/)
- [Microservices Patterns — Chris Richardson](https://microservices.io/patterns/)
