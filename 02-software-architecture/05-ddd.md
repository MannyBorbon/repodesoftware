# Domain-Driven Design (DDD)

## 📌 Reglas para IA / AI Rules
- **El ubiquitous language es el corazón de DDD** — el código debe reflejar exactamente los términos del negocio
- **Aggregate Root es el guardián del invariante** — toda modificación al aggregate pasa por él
- **Los Value Objects son inmutables** — si necesitas un valor diferente, creas uno nuevo
- **Los Domain Events comunican cambios entre Bounded Contexts** — sin acoplamientos directos

---

## 📖 Building Blocks de DDD

```
Entity:         Identidad única, estado mutable
                Ejemplo: Order (id=ORD-123), User (id=USR-456)

Value Object:   Sin identidad, definido por sus atributos, inmutable
                Ejemplo: Money(100, "USD"), Address("123 Main St", "NYC"), Email("user@example.com")

Aggregate:      Cluster de Entities + Value Objects con un Aggregate Root
                El Aggregate Root controla el acceso y mantiene invariantes
                Ejemplo: Order (root) contiene OrderItems

Domain Event:   Algo importante que ocurrió en el dominio
                Nombrado en pasado: OrderPlaced, PaymentProcessed, UserRegistered

Repository:     Abstracción de persistencia para Aggregates
                Solo existe un repository por Aggregate Root

Domain Service: Lógica de dominio que no pertenece a ninguna entidad
                Ejemplo: calcular el precio con descuentos entre múltiples productos

Application Service: Orquesta casos de uso, no contiene lógica de dominio
                Ejemplo: CreateOrderCommandHandler

Bounded Context: Límite dentro del cual un modelo de dominio es consistente
                 Ejemplo: "Order Management", "Inventory", "Payment"
```

---

## 📖 Implementación de Aggregate

```typescript
// Value Object — inmutable, igualdad por valor
class Money {
  private constructor(
    readonly amount: number,
    readonly currency: string
  ) {
    if (amount < 0) throw new DomainError('Amount cannot be negative');
    if (!['USD', 'EUR', 'GBP'].includes(currency)) throw new DomainError('Invalid currency');
  }

  static of(amount: number, currency: string): Money {
    return new Money(Math.round(amount * 100) / 100, currency);
  }

  add(other: Money): Money {
    if (this.currency !== other.currency) throw new DomainError('Cannot add different currencies');
    return Money.of(this.amount + other.amount, this.currency);
  }

  multiply(factor: number): Money {
    return Money.of(this.amount * factor, this.currency);
  }

  equals(other: Money): boolean {
    return this.amount === other.amount && this.currency === other.currency;
  }

  toString(): string {
    return `${this.amount} ${this.currency}`;
  }
}

// Entity con identidad
class OrderItem {
  constructor(
    readonly id: string,
    readonly productId: string,
    readonly quantity: number,
    readonly unitPrice: Money
  ) {
    if (quantity <= 0) throw new DomainError('Quantity must be positive');
  }

  get total(): Money {
    return this.unitPrice.multiply(this.quantity);
  }
}

// Aggregate Root — mantiene invariantes
class Order {
  private _status: OrderStatus = OrderStatus.PENDING;
  private _items: OrderItem[] = [];
  private _events: DomainEvent[] = [];

  private constructor(
    readonly id: string,
    readonly userId: string,
    private _discount: number = 0
  ) {}

  // Factory method — el único punto de creación válido
  static create(userId: string, id: string = generateId()): Order {
    const order = new Order(id, userId);
    order.addEvent(new OrderCreatedEvent(id, userId));
    return order;
  }

  // Reconstitución desde persistencia (sin emitir eventos)
  static reconstitute(
    id: string, userId: string, status: OrderStatus,
    items: OrderItem[], discount: number
  ): Order {
    const order = new Order(id, userId, discount);
    order._status = status;
    order._items = [...items];
    return order;
  }

  // Métodos de comando — cambian el estado y emiten eventos
  addItem(productId: string, quantity: number, unitPrice: Money): void {
    this.guardNotCancelled();
    this.guardNotCompleted();

    const existing = this._items.find(i => i.productId === productId);
    if (existing) {
      // Reemplazar con nuevo item (recordar: OrderItem es inmutable)
      const idx = this._items.indexOf(existing);
      this._items[idx] = new OrderItem(existing.id, productId, existing.quantity + quantity, unitPrice);
    } else {
      this._items.push(new OrderItem(generateId(), productId, quantity, unitPrice));
    }

    this.addEvent(new OrderItemAddedEvent(this.id, productId, quantity));
  }

  applyDiscount(percentage: number): void {
    if (percentage < 0 || percentage > 100) throw new DomainError('Invalid discount percentage');
    this._discount = percentage;
  }

  confirm(): void {
    if (this._items.length === 0) throw new DomainError('Cannot confirm empty order');
    this.guardNotCancelled();
    if (this._status !== OrderStatus.PENDING) throw new DomainError('Order is not pending');

    this._status = OrderStatus.CONFIRMED;
    this.addEvent(new OrderConfirmedEvent(this.id, this.total));
  }

  cancel(reason: string): void {
    if (this._status === OrderStatus.COMPLETED) throw new DomainError('Cannot cancel completed order');
    if (this._status === OrderStatus.CANCELLED) throw new DomainError('Order already cancelled');

    this._status = OrderStatus.CANCELLED;
    this.addEvent(new OrderCancelledEvent(this.id, reason));
  }

  // Queries — acceso de solo lectura
  get status(): OrderStatus { return this._status; }
  get items(): ReadonlyArray<OrderItem> { return [...this._items]; }

  get subtotal(): Money {
    return this._items.reduce((sum, item) => sum.add(item.total), Money.of(0, 'USD'));
  }

  get total(): Money {
    if (this._discount === 0) return this.subtotal;
    return this.subtotal.multiply(1 - this._discount / 100);
  }

  // Domain Events — recolectados y publicados después del commit
  pullEvents(): DomainEvent[] {
    const events = [...this._events];
    this._events = [];
    return events;
  }

  private addEvent(event: DomainEvent): void {
    this._events.push(event);
  }

  private guardNotCancelled(): void {
    if (this._status === OrderStatus.CANCELLED) throw new DomainError('Order is cancelled');
  }

  private guardNotCompleted(): void {
    if (this._status === OrderStatus.COMPLETED) throw new DomainError('Order is completed');
  }
}
```

---

## 📖 Repository — Persistencia

```typescript
// Interfaz en la capa de dominio (sin dependencias de infraestructura)
interface OrderRepository {
  findById(id: string): Promise<Order | null>;
  findByUserId(userId: string): Promise<Order[]>;
  save(order: Order): Promise<void>;
  delete(id: string): Promise<void>;
}

// Implementación en la capa de infraestructura
class PostgresOrderRepository implements OrderRepository {
  constructor(private readonly db: PrismaClient) {}

  async findById(id: string): Promise<Order | null> {
    const record = await this.db.order.findUnique({
      where: { id },
      include: { items: true }
    });
    if (!record) return null;
    return this.toDomain(record);
  }

  async save(order: Order): Promise<void> {
    await this.db.$transaction(async (tx) => {
      await tx.order.upsert({
        where: { id: order.id },
        create: this.toRecord(order),
        update: this.toRecord(order),
      });

      // Publicar domain events
      const events = order.pullEvents();
      for (const event of events) {
        await tx.outboxEvent.create({
          data: {
            aggregateId: order.id,
            type: event.constructor.name,
            payload: JSON.stringify(event),
          }
        });
      }
    });
  }

  private toDomain(record: OrderRecord & { items: OrderItemRecord[] }): Order {
    const items = record.items.map(i =>
      new OrderItem(i.id, i.productId, i.quantity, Money.of(i.unitPrice, i.currency))
    );
    return Order.reconstitute(
      record.id, record.userId,
      record.status as OrderStatus,
      items, record.discount
    );
  }

  private toRecord(order: Order) {
    return {
      id: order.id,
      userId: order.userId,
      status: order.status,
      discount: order.discount,
      items: {
        deleteMany: {},
        create: order.items.map(i => ({
          id: i.id,
          productId: i.productId,
          quantity: i.quantity,
          unitPrice: i.unitPrice.amount,
          currency: i.unitPrice.currency,
        }))
      }
    };
  }
}
```

---

## 📖 Application Service — Orquestación

```typescript
// Comandos y Handlers (CQRS)
class CreateOrderCommand {
  constructor(
    readonly userId: string,
    readonly items: Array<{ productId: string; quantity: number }>
  ) {}
}

class CreateOrderHandler {
  constructor(
    private readonly orderRepo: OrderRepository,
    private readonly productService: ProductService,
    private readonly eventBus: EventBus
  ) {}

  async execute(command: CreateOrderCommand): Promise<string> {
    // 1. Crear el aggregate
    const order = Order.create(command.userId);

    // 2. Consultar precios (domain service o llamada a otro contexto)
    for (const item of command.items) {
      const price = await this.productService.getPrice(item.productId);
      order.addItem(item.productId, item.quantity, price);
    }

    // 3. Guardar (incluye domain events en outbox)
    await this.orderRepo.save(order);

    return order.id;
  }
}
```

---

## 📖 Bounded Contexts y Context Map

```
Ejemplo: E-commerce con 4 Bounded Contexts

  ┌─────────────────┐     ┌─────────────────────┐
  │  Order Mgmt     │────▶│  Inventory           │
  │  - Order        │     │  - Product           │
  │  - OrderItem    │     │  - StockLevel        │
  └────────┬────────┘     └─────────────────────┘
           │ Domain Events (OrderPlaced)
           ▼
  ┌─────────────────┐     ┌─────────────────────┐
  │  Payment        │     │  Notification        │
  │  - Payment      │◀────│  - Notification      │
  │  - Refund       │     │  - Template          │
  └─────────────────┘     └─────────────────────┘

Relaciones entre contextos:
  Shared Kernel:    Ambos contextos comparten un modelo común
  Customer-Supplier: Un contexto es cliente del otro
  Conformist:       El downstream adopta el modelo del upstream
  Anticorruption Layer: El downstream traduce el modelo del upstream
  Open Host Service: API pública bien definida (REST, gRPC)
  Published Language: Formato compartido (JSON Schema, Protobuf)
```

---

## 📚 Referencias / References
- [Domain-Driven Design — Eric Evans (el libro azul)](https://www.domainlanguage.com/ddd/)
- [Implementing Domain-Driven Design — Vaughn Vernon](https://www.informit.com/store/implementing-domain-driven-design-9780321834577)
- [DDD Reference — Eric Evans](https://www.domainlanguage.com/ddd/reference/)
- [Awesome DDD — GitHub](https://github.com/heynickc/awesome-ddd)
