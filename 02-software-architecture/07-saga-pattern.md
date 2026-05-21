# Saga Pattern — Distributed Transactions

## 📌 Reglas para IA / AI Rules
- **Las transacciones distribuidas son el problema más difícil en microservicios** — la Saga es la solución estándar
- **Choreography para flujos simples, Orchestration para flujos complejos** — no combinar sin razón
- **Cada transacción compensatoria debe ser idempotente** — puede ejecutarse N veces con el mismo resultado
- **Los Sagas son eventualmente consistentes** — diseña la UI para manejar estados intermedios

---

## 📖 El Problema: Transacciones Multi-Servicio

```
En una BD relacional: todo o nada (ACID)
BEGIN;
  UPDATE inventory SET stock = stock - 1 WHERE product_id = $1;
  INSERT INTO orders (user_id, total) VALUES ($2, $3);
  UPDATE billing SET balance = balance - $3 WHERE user_id = $2;
COMMIT; ← si falla cualquier línea, se revierte todo

En microservicios: 3 servicios independientes, 3 BDs
  OrderService    → crea la orden      (BD_orders)
  InventoryService → reserva el stock  (BD_inventory)
  BillingService  → cobra el pago      (BD_billing)

¿Qué pasa si BillingService falla después de que Inventory ya reservó?
→ Inconsistencia: stock reservado pero sin orden ni cobro.

Solución: SAGA PATTERN
  Secuencia de transacciones locales, donde cada una publica un evento.
  Si una falla, se ejecutan TRANSACCIONES COMPENSATORIAS en orden inverso.
```

---

## 📖 Choreography Saga (basada en eventos)

```typescript
// Sin coordinador central — cada servicio reacciona a eventos y publica el siguiente
// Ventaja: descentralizado, sin single point of failure
// Desventaja: difícil de seguir el flujo, debugging complejo

// 1. OrderService: crear orden
class OrderCreatedHandler {
  async handle(command: CreateOrderCommand): Promise<void> {
    const order = await orderService.createPendingOrder(command);
    
    // Publicar evento → InventoryService lo escucha
    await eventBus.publish(new OrderCreatedEvent({
      orderId: order.id,
      userId: command.userId,
      items: command.items,
      total: order.total
    }));
  }
}

// 2. InventoryService: reservar stock al recibir OrderCreated
class InventoryService {
  @EventHandler('OrderCreated')
  async handleOrderCreated(event: OrderCreatedEvent): Promise<void> {
    try {
      await inventoryRepo.reserveItems(event.orderId, event.items);
      
      // Éxito → publicar siguiente evento
      await eventBus.publish(new InventoryReservedEvent({
        orderId: event.orderId,
        reservationId: generateId()
      }));
      
    } catch (error) {
      // Fallo → publicar evento de compensación
      await eventBus.publish(new InventoryReservationFailedEvent({
        orderId: event.orderId,
        reason: (error as Error).message
      }));
    }
  }
}

// 3. BillingService: cobrar al recibir InventoryReserved
class BillingService {
  @EventHandler('InventoryReserved')
  async handleInventoryReserved(event: InventoryReservedEvent): Promise<void> {
    const order = await orderRepo.findById(event.orderId);
    
    try {
      const payment = await paymentGateway.charge(order.userId, order.total);
      
      await eventBus.publish(new PaymentProcessedEvent({
        orderId: event.orderId,
        transactionId: payment.transactionId
      }));
      
    } catch (error) {
      // Pago fallido → compensar (liberar el inventario)
      await eventBus.publish(new PaymentFailedEvent({
        orderId: event.orderId,
        reason: (error as Error).message
      }));
    }
  }
}

// 4. InventoryService: compensación — liberar stock si el pago falla
class InventoryService {
  @EventHandler('PaymentFailed')
  async handlePaymentFailed(event: PaymentFailedEvent): Promise<void> {
    // COMPENSACIÓN: liberar el inventario reservado
    await inventoryRepo.releaseReservation(event.orderId);
    
    await eventBus.publish(new InventoryReleasedEvent({ orderId: event.orderId }));
  }
}

// 5. OrderService: marcar orden como fallida
class OrderService {
  @EventHandler('PaymentFailed')
  async handlePaymentFailed(event: PaymentFailedEvent): Promise<void> {
    await orderRepo.updateStatus(event.orderId, 'FAILED', event.reason);
  }

  @EventHandler('PaymentProcessed')
  async handlePaymentProcessed(event: PaymentProcessedEvent): Promise<void> {
    await orderRepo.updateStatus(event.orderId, 'CONFIRMED');
  }
}
```

---

## 📖 Orchestration Saga (con coordinador central)

```typescript
// Un Saga Orchestrator central controla el flujo
// Ventaja: flujo visible en un solo lugar, debugging fácil
// Desventaja: el orchestrator puede ser un SPOF si no es resiliente

class OrderProcessingSaga {
  private state: SagaState = 'STARTED';
  
  constructor(
    private readonly sagaId: string,
    private readonly orderId: string
  ) {}

  async execute(): Promise<void> {
    try {
      // Paso 1: Reservar inventario
      this.state = 'RESERVING_INVENTORY';
      const reservation = await inventoryService.reserve({
        sagaId: this.sagaId,
        items: await this.getOrderItems()
      });

      // Paso 2: Procesar pago
      this.state = 'PROCESSING_PAYMENT';
      const payment = await billingService.charge({
        sagaId: this.sagaId,
        userId: await this.getOrderUserId(),
        amount: await this.getOrderTotal()
      });

      // Paso 3: Confirmar orden
      this.state = 'CONFIRMING_ORDER';
      await orderService.confirm({
        orderId: this.orderId,
        transactionId: payment.transactionId
      });

      this.state = 'COMPLETED';
      await this.persist();

    } catch (error) {
      await this.compensate(error as Error);
    }
  }

  private async compensate(error: Error): Promise<void> {
    logger.error({ sagaId: this.sagaId, state: this.state, error }, 'Saga compensation started');

    try {
      switch (this.state) {
        case 'CONFIRMING_ORDER':
          // El pago ya se procesó → necesitamos refund + liberar inventario
          await billingService.refund({ sagaId: this.sagaId });
          await inventoryService.releaseReservation({ sagaId: this.sagaId });
          break;

        case 'PROCESSING_PAYMENT':
          // El inventario ya fue reservado → solo liberar inventario
          await inventoryService.releaseReservation({ sagaId: this.sagaId });
          break;

        case 'RESERVING_INVENTORY':
          // Nada que compensar, aún no se hizo nada
          break;
      }

      await orderService.markAsFailed({
        orderId: this.orderId,
        reason: error.message
      });

      this.state = 'COMPENSATED';
      await this.persist();

    } catch (compensationError) {
      // La compensación también falló — estado inconsistente
      // Necesita intervención manual
      this.state = 'COMPENSATION_FAILED';
      await this.persist();
      await alertService.sendCriticalAlert({
        sagaId: this.sagaId,
        orderId: this.orderId,
        error: compensationError
      });
    }
  }

  private async persist(): Promise<void> {
    await sagaRepo.save({
      sagaId: this.sagaId,
      orderId: this.orderId,
      state: this.state,
      updatedAt: new Date()
    });
  }
}

// Ejecución del Saga desde el command handler
class CreateOrderHandler {
  async handle(command: CreateOrderCommand): Promise<string> {
    const order = await orderService.createPending(command);
    const sagaId = generateId();
    
    // El saga corre de forma asíncrona
    const saga = new OrderProcessingSaga(sagaId, order.id);
    await saga.execute();
    
    return order.id;
  }
}
```

---

## 📖 Idempotencia — Clave para Sagas Confiables

```typescript
// Cada operación en un saga DEBE ser idempotente
// Si se ejecuta dos veces, el resultado debe ser el mismo

// ✅ Idempotente: usa sagaId como idempotency key
async function reserveInventory(sagaId: string, items: Item[]): Promise<Reservation> {
  // Verificar si ya se procesó este sagaId
  const existing = await reservationRepo.findBySagaId(sagaId);
  if (existing) {
    logger.info({ sagaId }, 'Reservation already exists, returning existing');
    return existing;
  }
  
  // Primera vez → crear la reservación
  return reservationRepo.create({ sagaId, items });
}

// ✅ Idempotente: compensación también debe ser idempotente
async function releaseReservation(sagaId: string): Promise<void> {
  const reservation = await reservationRepo.findBySagaId(sagaId);
  if (!reservation) {
    logger.info({ sagaId }, 'No reservation to release — already compensated or never created');
    return; // No error, idempotente
  }
  
  if (reservation.status === 'RELEASED') {
    logger.info({ sagaId }, 'Reservation already released');
    return; // Ya fue compensado
  }
  
  await reservationRepo.updateStatus(sagaId, 'RELEASED');
}
```

---

## 📖 Diseño de UX para Sagas (Eventual Consistency)

```typescript
// La UI debe manejar estados intermedios del Saga

// En el response del endpoint de creación de orden:
// HTTP 202 Accepted (no 201 Created) — el procesamiento es asíncrono
{
  "orderId": "ORD-123",
  "status": "processing",          // No "confirmed" todavía
  "estimatedCompletionTime": "...", // Cuándo esperamos tener resultado
  "statusUrl": "/api/orders/ORD-123/status"  // Polling endpoint
}

// Endpoint de status para polling / SSE
app.get('/api/orders/:id/status', async (req, res) => {
  const order = await orderRepo.findById(req.params.id);
  res.json({
    orderId: order.id,
    status: order.status,        // pending, processing, confirmed, failed
    message: STATUS_MESSAGES[order.status],
    canRetry: order.status === 'failed'
  });
});

// Server-Sent Events para notificación push
app.get('/api/orders/:id/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  
  const unsubscribe = eventBus.subscribe(`order:${req.params.id}`, (event) => {
    res.write(`data: ${JSON.stringify(event)}\n\n`);
    if (['confirmed', 'failed'].includes(event.status)) {
      res.end();
      unsubscribe();
    }
  });
  
  req.on('close', unsubscribe);
});
```

---

## 📚 Referencias / References
- [Saga Pattern — Microservices.io](https://microservices.io/patterns/data/saga.html)
- [Orchestration-Based Saga — Chris Richardson](https://chrisrichardson.net/post/microservices/2019/07/09/developing-sagas-part-1.html)
- [Temporal.io — Workflow Orchestration](https://temporal.io/)
- [Conductor (Netflix) — Microservice Orchestrator](https://netflix.github.io/conductor/)
