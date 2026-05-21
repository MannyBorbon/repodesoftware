# Event Sourcing

## 📌 Reglas para IA / AI Rules
- **Los eventos son inmutables e inamovibles** — nunca se eliminan ni se modifican; es el log de la verdad
- **El estado actual = replay de todos los eventos** — el aggregate se reconstruye aplicando eventos en orden
- **Los eventos se nombran en pasado** — `OrderPlaced`, `PaymentProcessed`, `ItemShipped`
- **Usa snapshots para aggregates con muchos eventos** — evita replays costosos de miles de eventos

---

## 📖 Concepto Core

```
Event Sourcing:
  En lugar de guardar el ESTADO ACTUAL de una entidad,
  guardas la SECUENCIA DE EVENTOS que la llevaron a ese estado.

  Almacenamiento tradicional:
    orders: { id: 1, status: "shipped", total: 99.99, updated_at: ... }

  Event Sourcing:
    events: [
      { id: 1, type: "OrderPlaced",   data: { orderId: 1, userId: 5, total: 99.99 } },
      { id: 2, type: "PaymentConfirmed", data: { orderId: 1, transactionId: "tx_abc" } },
      { id: 3, type: "OrderShipped",  data: { orderId: 1, trackingNumber: "1Z999..." } }
    ]

Beneficios:
  ✅ Audit log completo y automático (sin triggers extra)
  ✅ Time travel: reconstruir el estado en cualquier momento pasado
  ✅ Debugging: entender exactamente cómo llegó a un estado
  ✅ Proyecciones múltiples: el mismo stream genera diferentes read models
  ✅ Event replay: recalcular proyecciones, corregir bugs retroactivamente

Costos:
  ❌ Complejidad significativa vs. CRUD simple
  ❌ Queries directas sobre el estado actual requieren proyecciones
  ❌ Esquema de eventos difícil de cambiar (versioning de eventos)
  ❌ Eventual consistency entre el event store y las proyecciones
```

---

## 📖 Implementación de Event Store

```typescript
// Evento de dominio serializable
interface DomainEvent {
  readonly eventId: string;
  readonly aggregateId: string;
  readonly aggregateType: string;
  readonly eventType: string;
  readonly version: number;     // versión dentro del aggregate (1, 2, 3...)
  readonly occurredAt: Date;
  readonly data: Record<string, unknown>;
  readonly metadata: {
    userId?: string;
    correlationId: string;
    causationId?: string;       // evento que causó este evento
  };
}

// Event Store — persistencia de eventos
interface EventStore {
  append(events: DomainEvent[], expectedVersion: number): Promise<void>;
  loadEvents(aggregateId: string, fromVersion?: number): Promise<DomainEvent[]>;
  loadEventsUpTo(aggregateId: string, version: number): Promise<DomainEvent[]>;
}

// Implementación con PostgreSQL
class PostgresEventStore implements EventStore {
  constructor(private readonly db: Pool) {}

  async append(events: DomainEvent[], expectedVersion: number): Promise<void> {
    await this.db.transaction(async (tx) => {
      // Optimistic concurrency control
      const current = await tx.queryOne<{ max_version: number }>(
        'SELECT COALESCE(MAX(version), 0) AS max_version FROM events WHERE aggregate_id = $1',
        [events[0].aggregateId]
      );

      if (current.max_version !== expectedVersion) {
        throw new ConcurrencyError(
          `Expected version ${expectedVersion}, but current is ${current.max_version}`
        );
      }

      for (const event of events) {
        await tx.query(
          `INSERT INTO events
           (event_id, aggregate_id, aggregate_type, event_type, version, occurred_at, data, metadata)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [event.eventId, event.aggregateId, event.aggregateType,
           event.eventType, event.version, event.occurredAt,
           JSON.stringify(event.data), JSON.stringify(event.metadata)]
        );
      }
    });
  }

  async loadEvents(aggregateId: string, fromVersion = 0): Promise<DomainEvent[]> {
    const rows = await this.db.query(
      `SELECT * FROM events
       WHERE aggregate_id = $1 AND version > $2
       ORDER BY version ASC`,
      [aggregateId, fromVersion]
    );
    return rows.map(this.toEvent);
  }

  private toEvent(row: EventRow): DomainEvent {
    return {
      eventId: row.event_id,
      aggregateId: row.aggregate_id,
      aggregateType: row.aggregate_type,
      eventType: row.event_type,
      version: row.version,
      occurredAt: row.occurred_at,
      data: row.data,
      metadata: row.metadata
    };
  }
}
```

---

## 📖 Aggregate con Event Sourcing

```typescript
abstract class EventSourcedAggregate {
  protected _version = 0;
  private _pendingEvents: DomainEvent[] = [];

  protected apply(event: DomainEvent): void {
    this.handle(event);    // actualizar estado
    this._version = event.version;
    this._pendingEvents.push(event);
  }

  // Reconstrucción desde el event store
  static loadFromHistory<T extends EventSourcedAggregate>(
    instance: T,
    events: DomainEvent[]
  ): T {
    for (const event of events) {
      instance.handle(event);
      instance._version = event.version;
    }
    return instance;
  }

  pullPendingEvents(): DomainEvent[] {
    const events = [...this._pendingEvents];
    this._pendingEvents = [];
    return events;
  }

  get version(): number { return this._version; }

  protected abstract handle(event: DomainEvent): void;
}

// Aggregate Order con Event Sourcing
class Order extends EventSourcedAggregate {
  private _status: OrderStatus = OrderStatus.PENDING;
  private _items: Map<string, OrderItem> = new Map();
  private _userId = '';

  // Solo para reconstitución
  private constructor(readonly id: string) {
    super();
  }

  // Factory — crear nuevo aggregate
  static create(id: string, userId: string): Order {
    const order = new Order(id);
    order.apply(new OrderPlacedEvent({
      eventId: generateId(),
      aggregateId: id,
      aggregateType: 'Order',
      eventType: 'OrderPlaced',
      version: 1,
      occurredAt: new Date(),
      data: { orderId: id, userId },
      metadata: { correlationId: generateId() }
    }));
    return order;
  }

  // Reconstitución desde eventos históricos
  static fromHistory(id: string, events: DomainEvent[]): Order {
    const order = new Order(id);
    return EventSourcedAggregate.loadFromHistory(order, events);
  }

  // Comandos de negocio
  addItem(productId: string, quantity: number, price: Money): void {
    if (this._status !== OrderStatus.PENDING) {
      throw new DomainError('Can only add items to pending orders');
    }
    this.apply({
      eventId: generateId(), aggregateId: this.id, aggregateType: 'Order',
      eventType: 'ItemAdded', version: this._version + 1, occurredAt: new Date(),
      data: { productId, quantity, price: { amount: price.amount, currency: price.currency } },
      metadata: { correlationId: generateId() }
    });
  }

  confirm(): void {
    if (this._items.size === 0) throw new DomainError('Cannot confirm empty order');
    this.apply({
      eventId: generateId(), aggregateId: this.id, aggregateType: 'Order',
      eventType: 'OrderConfirmed', version: this._version + 1, occurredAt: new Date(),
      data: { total: this.calculateTotal() },
      metadata: { correlationId: generateId() }
    });
  }

  // Aplicar eventos al estado (llamado tanto al crear como al reconstituir)
  protected handle(event: DomainEvent): void {
    switch (event.eventType) {
      case 'OrderPlaced':
        this._userId = event.data.userId as string;
        this._status = OrderStatus.PENDING;
        break;
      case 'ItemAdded':
        this._items.set(event.data.productId as string, {
          productId: event.data.productId as string,
          quantity: event.data.quantity as number,
          price: event.data.price as Money
        });
        break;
      case 'OrderConfirmed':
        this._status = OrderStatus.CONFIRMED;
        break;
    }
  }

  private calculateTotal(): number {
    return Array.from(this._items.values())
      .reduce((sum, item) => sum + item.quantity * item.price.amount, 0);
  }
}
```

---

## 📖 Snapshots — Optimización para Aggregates Grandes

```typescript
interface Snapshot {
  aggregateId: string;
  version: number;
  state: Record<string, unknown>;
  takenAt: Date;
}

class OrderRepository {
  private SNAPSHOT_INTERVAL = 50; // Crear snapshot cada 50 eventos

  async load(orderId: string): Promise<Order> {
    const snapshot = await this.snapshotStore.getLatest(orderId);
    const fromVersion = snapshot?.version ?? 0;

    // Cargar solo eventos después del último snapshot
    const events = await this.eventStore.loadEvents(orderId, fromVersion);

    if (snapshot && events.length === 0) {
      return Order.fromSnapshot(snapshot);
    }

    const order = snapshot
      ? Order.fromSnapshot(snapshot)
      : new Order(orderId);
    return EventSourcedAggregate.loadFromHistory(order, events);
  }

  async save(order: Order): Promise<void> {
    const events = order.pullPendingEvents();
    await this.eventStore.append(events, order.version - events.length);

    // Crear snapshot si el aggregate tiene muchos eventos
    if (order.version % this.SNAPSHOT_INTERVAL === 0) {
      await this.snapshotStore.save({
        aggregateId: order.id,
        version: order.version,
        state: order.toSnapshot(),
        takenAt: new Date()
      });
    }
  }
}
```

---

## 📖 Proyecciones — Read Models

```typescript
// Proyección: construye una vista optimizada para lectura desde los eventos
class OrderSummaryProjection {
  async handle(event: DomainEvent): Promise<void> {
    switch (event.eventType) {
      case 'OrderPlaced':
        await this.db.orderSummaries.upsert({
          where: { orderId: event.aggregateId },
          create: {
            orderId: event.aggregateId,
            userId: event.data.userId as string,
            status: 'pending',
            itemCount: 0,
            total: 0,
            createdAt: event.occurredAt
          },
          update: {}
        });
        break;
      case 'ItemAdded':
        await this.db.orderSummaries.update({
          where: { orderId: event.aggregateId },
          data: {
            itemCount: { increment: 1 },
            total: { increment: (event.data.quantity as number) * ((event.data.price as any).amount) }
          }
        });
        break;
      case 'OrderConfirmed':
        await this.db.orderSummaries.update({
          where: { orderId: event.aggregateId },
          data: { status: 'confirmed' }
        });
        break;
    }
  }
}
```

---

## 📚 Referencias / References
- [Event Sourcing — Martin Fowler](https://martinfowler.com/eaaDev/EventSourcing.html)
- [EventStoreDB — Purpose-built Event Store](https://www.eventstore.com/)
- [Greg Young — CQRS and Event Sourcing](https://cqrs.files.wordpress.com/2010/11/cqrs_documents.pdf)
- [Versioning in an Event Sourced System — Greg Young](https://leanpub.com/esversioning)
