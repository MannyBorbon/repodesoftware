# Architecture Anti-Patterns / Anti-Patrones Arquitecturales

## 🔴 Big Ball of Mud
Sistema sin estructura arquitectural definida. Todo depende de todo.

**Síntomas**:
- No hay separación de capas clara
- Un cambio en la UI rompe la base de datos
- Nadie sabe qué hace cada módulo

**Solución**: Aplicar arquitectura en capas (Hexagonal, Clean Architecture) con dependencias que solo fluyen hacia adentro.

---

## 🔴 Distributed Monolith
Microservicios que están tan acoplados que deben desplegarse juntos.

```
❌ "Microservicio" Orders que llama síncronamente a:
   → Users (para validar)
   → Inventory (para verificar stock)
   → Payments (para cobrar)
   → Notifications (para enviar email)
   
Si cualquiera de los 4 falla → Orders falla.
Si Orders cambia su API → los 4 deben actualizarse.
→ Esto NO es microservicios, es un monolito con overhead de red.

✅ Orders produce un evento OrderPlaced →
   Inventory, Payments, Notifications reaccionan de forma asíncrona.
   Orders solo necesita saber que el evento fue publicado.
```

---

## 🔴 Anemic Domain Model
Clases de dominio que son solo contenedores de datos sin comportamiento (violación de OOP).

```typescript
// ❌ Anemic Model — solo getters/setters, lógica en servicios
class Order {
  id: string;
  status: string;
  items: OrderItem[];
  total: number;
  getTotal() { return this.total; }
  setTotal(t: number) { this.total = t; }
}

// Lógica de negocio esparcida en servicios
class OrderService {
  calculateTotal(order: Order): void {
    order.setTotal(order.items.reduce(...));
  }
  canCancel(order: Order): boolean {
    return order.status === 'pending';
  }
  cancel(order: Order): void {
    if (!this.canCancel(order)) throw new Error('...');
    order.status = 'cancelled';
  }
}

// ✅ Rich Domain Model — el objeto tiene comportamiento
class Order {
  private constructor(
    private readonly id: OrderId,
    private status: OrderStatus,
    private items: readonly OrderItem[]
  ) {}

  static create(items: OrderItem[]): Order {
    if (items.length === 0) throw new DomainError('Order must have at least one item');
    return new Order(OrderId.generate(), OrderStatus.PENDING, items);
  }

  getTotal(): Money {
    return this.items.reduce((sum, item) => sum.add(item.getSubtotal()), Money.ZERO);
  }

  cancel(): void {
    if (this.status !== OrderStatus.PENDING) {
      throw new DomainError(`Cannot cancel order in status: ${this.status}`);
    }
    this.status = OrderStatus.CANCELLED;
  }

  isCompleted(): boolean { return this.status === OrderStatus.COMPLETED; }
}
```

---

## 🔴 Premature Optimization Architecture
Diseñar para escala masiva cuando el sistema tiene 10 usuarios.

```
❌ Un MVP con 100 usuarios usando:
   - 12 microservicios
   - Kafka para mensajería
   - Redis Cluster
   - Kubernetes con auto-scaling
   - 3 bases de datos distintas
   
→ Costo: $3000/mes, 3 meses de setup, 2 devs solo para infra.

✅ MVP con 100 usuarios usando:
   - Un monolito modular bien estructurado
   - PostgreSQL
   - Caché en memoria
   - Un solo servidor
   
→ Cuando llegues a 100k usuarios, tendrás datos reales para optimizar.
```

---

## 🔴 Golden Hammer
Usar la misma solución para todos los problemas porque "siempre la hemos usado".

```
❌ Usar una base de datos relacional para:
   - Datos de sesión (→ Redis es mejor)
   - Búsqueda full-text (→ Elasticsearch es mejor)
   - Grafos de relaciones sociales (→ Neo4j es mejor)
   - Cola de tareas (→ Redis Queue / RabbitMQ son mejores)

✅ Selecciona la herramienta correcta para cada problema.
```

---

## 🔴 Accidental Complexity / Complejidad Accidental
Complejidad introducida por decisiones técnicas, no por el problema en sí.

```
Señales de complejidad accidental:
- "Necesitamos 3 reuniones para entender cómo desplegar un cambio"
- "Agregar un campo requiere tocar 8 capas de abstracción"
- "El sistema de logging tiene más código que la lógica de negocio"
- "Nadie entiende completamente el sistema, solo partes de él"

Principio: La complejidad debe ser solo la necesaria para el problema del dominio.
```

---

## 🔴 Leaky Abstraction
Una abstracción que expone detalles de implementación que debería ocultar.

```typescript
// ❌ UserRepository filtra detalles de SQL
interface UserRepository {
  findByQuery(sql: string): Promise<User[]>; // expone que usa SQL
}

// ❌ Retorna error específico de la BD
async function getUser(id: string): Promise<User> {
  try {
    return await db.users.findOne({ id });
  } catch (error) {
    throw error; // ← expone errores de PostgreSQL al dominio
  }
}

// ✅ La abstracción oculta el mecanismo
interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findActiveByRole(role: UserRole): Promise<User[]>;
}

// ✅ Traduce errores de infraestructura a errores de dominio
async function getUser(id: string): Promise<User> {
  try {
    return await db.users.findOne({ id });
  } catch (error) {
    throw new RepositoryError('Failed to fetch user', { cause: error });
  }
}
```

---

## 🟠 Cargo Cult Architecture
Copiar patrones de arquitectura de empresas grandes sin entender por qué los usan.

```
Netflix usa microservicios porque tiene 200 millones de usuarios, 
1000 ingenieros, y necesita deploys independientes por dominio.

Si tienes 2 ingenieros y 1000 usuarios → un monolito modular 
es más apropiado. Los microservicios son una solución a un 
problema de escala organizacional, no solo técnico.
```

---

## 🟠 Service Locator (Anti-Pattern DI)
Un registro global del que cualquier clase puede pedir dependencias. Oculta dependencias.

```typescript
// ❌ Service Locator — dependencias ocultas
class OrderService {
  createOrder(items: Item[]): Order {
    const db = ServiceLocator.get('database');    // dependencia oculta
    const mailer = ServiceLocator.get('mailer');  // dependencia oculta
    // ...
  }
}

// ✅ Inyección de dependencias — dependencias explícitas y testeables
class OrderService {
  constructor(
    private readonly orderRepo: OrderRepository, // explícita
    private readonly mailer: EmailSender          // explícita
  ) {}
}
```

---

## 📚 Referencias
- [Enterprise Integration Patterns — Hohpe & Woolf](https://www.enterpriseintegrationpatterns.com/)
- [Architecture Patterns — Martin Fowler](https://martinfowler.com/architecture/)
- [Building Microservices — Sam Newman](https://samnewman.io/books/building_microservices/)
