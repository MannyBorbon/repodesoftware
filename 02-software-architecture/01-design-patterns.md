# Design Patterns / Patrones de Diseño

> Fuente: GoF (Gang of Four) — "Design Patterns: Elements of Reusable Object-Oriented Software"

## 📌 Reglas para IA / AI Rules
- **Usa patrones para comunicar intención**, no para mostrar sofisticación
- **No fuerces un patrón** — si el código simple funciona, úsalo
- **Nombra las clases con el patrón** cuando apliques uno (`UserFactory`, `OrderObserver`, `PaymentStrategy`)

---

## 📖 Patrones Creacionales / Creational Patterns

### Factory Method
```typescript
// Crea objetos sin especificar la clase exacta

interface Logger {
  log(message: string): void;
}

class ConsoleLogger implements Logger {
  log(msg: string) { console.log(`[Console] ${msg}`); }
}

class FileLogger implements Logger {
  log(msg: string) { fs.appendFileSync('app.log', msg + '\n'); }
}

class CloudLogger implements Logger {
  log(msg: string) { cloudService.send(msg); }
}

// Factory — decide qué implementación crear
function createLogger(env: 'development' | 'production' | 'test'): Logger {
  switch (env) {
    case 'development': return new ConsoleLogger();
    case 'production':  return new CloudLogger();
    case 'test':        return new ConsoleLogger(); // o un mock
  }
}

const logger = createLogger(process.env.NODE_ENV as any);
```

### Abstract Factory
```typescript
// Familia de objetos relacionados

interface UIFactory {
  createButton(): Button;
  createInput(): Input;
  createModal(): Modal;
}

class MaterialUIFactory implements UIFactory {
  createButton() { return new MaterialButton(); }
  createInput()  { return new MaterialInput(); }
  createModal()  { return new MaterialModal(); }
}

class TailwindUIFactory implements UIFactory {
  createButton() { return new TailwindButton(); }
  createInput()  { return new TailwindInput(); }
  createModal()  { return new TailwindModal(); }
}
```

### Builder
```typescript
// Construcción paso a paso de objetos complejos

class QueryBuilder {
  private table = '';
  private conditions: string[] = [];
  private orderByCol = '';
  private limitVal = 0;

  from(table: string): this    { this.table = table; return this; }
  where(cond: string): this    { this.conditions.push(cond); return this; }
  orderBy(col: string): this   { this.orderByCol = col; return this; }
  limit(n: number): this       { this.limitVal = n; return this; }

  build(): string {
    let query = `SELECT * FROM ${this.table}`;
    if (this.conditions.length) query += ` WHERE ${this.conditions.join(' AND ')}`;
    if (this.orderByCol) query += ` ORDER BY ${this.orderByCol}`;
    if (this.limitVal)   query += ` LIMIT ${this.limitVal}`;
    return query;
  }
}

const query = new QueryBuilder()
  .from('orders')
  .where('status = \'pending\'')
  .where('created_at > NOW() - INTERVAL \'7 days\'')
  .orderBy('created_at DESC')
  .limit(50)
  .build();
```

### Singleton
```typescript
// ⚠️ Usar con cuidado — dificulta el testing. Preferir DI.
class DatabaseConnection {
  private static instance: DatabaseConnection;
  private connection: pg.Pool;

  private constructor() {
    this.connection = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  }

  static getInstance(): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }

  query(sql: string, params: unknown[]): Promise<pg.QueryResult> {
    return this.connection.query(sql, params);
  }
}
```

---

## 📖 Patrones Estructurales / Structural Patterns

### Adapter
```typescript
// Hace compatible una interfaz existente con otra esperada

// Librería externa con interfaz diferente
interface LegacyPaymentGateway {
  makePayment(cardNum: string, amount: number, currency: string): boolean;
}

// Tu interfaz interna
interface PaymentProcessor {
  charge(request: ChargeRequest): Promise<ChargeResult>;
}

// Adapter — traduce entre las dos
class LegacyPaymentAdapter implements PaymentProcessor {
  constructor(private legacy: LegacyPaymentGateway) {}

  async charge(request: ChargeRequest): Promise<ChargeResult> {
    const success = this.legacy.makePayment(
      request.cardNumber,
      request.amount.value,
      request.amount.currency
    );
    return { success, transactionId: success ? generateId() : null };
  }
}
```

### Decorator
```typescript
// Añade comportamiento dinámicamente sin modificar la clase original

interface DataSource {
  write(data: string): void;
  read(): string;
}

class FileDataSource implements DataSource {
  constructor(private filename: string) {}
  write(data: string) { fs.writeFileSync(this.filename, data); }
  read(): string      { return fs.readFileSync(this.filename, 'utf8'); }
}

// Decorator base
abstract class DataSourceDecorator implements DataSource {
  constructor(protected wrapped: DataSource) {}
  write(data: string) { this.wrapped.write(data); }
  read(): string      { return this.wrapped.read(); }
}

// Decoradores concretos
class EncryptionDecorator extends DataSourceDecorator {
  write(data: string) { super.write(encrypt(data)); }
  read(): string      { return decrypt(super.read()); }
}

class CompressionDecorator extends DataSourceDecorator {
  write(data: string) { super.write(compress(data)); }
  read(): string      { return decompress(super.read()); }
}

// Composición de decoradores
const source = new CompressionDecorator(
  new EncryptionDecorator(
    new FileDataSource('data.bin')
  )
);
source.write('sensitive data'); // comprime → encripta → escribe
```

### Proxy
```typescript
// Controla el acceso a un objeto

interface UserService {
  getUser(id: string): Promise<User>;
}

// Proxy de caché
class CachedUserService implements UserService {
  private cache = new Map<string, { user: User; expiresAt: number }>();

  constructor(private real: UserService, private ttlMs = 60_000) {}

  async getUser(id: string): Promise<User> {
    const cached = this.cache.get(id);
    if (cached && Date.now() < cached.expiresAt) return cached.user;

    const user = await this.real.getUser(id);
    this.cache.set(id, { user, expiresAt: Date.now() + this.ttlMs });
    return user;
  }
}
```

---

## 📖 Patrones de Comportamiento / Behavioral Patterns

### Observer
```typescript
// Notifica a múltiples objetos sobre cambios de estado

type EventHandler<T> = (data: T) => void;

class EventEmitter<Events extends Record<string, unknown>> {
  private handlers: { [K in keyof Events]?: Set<EventHandler<Events[K]>> } = {};

  on<K extends keyof Events>(event: K, handler: EventHandler<Events[K]>): void {
    if (!this.handlers[event]) this.handlers[event] = new Set();
    this.handlers[event]!.add(handler);
  }

  off<K extends keyof Events>(event: K, handler: EventHandler<Events[K]>): void {
    this.handlers[event]?.delete(handler);
  }

  emit<K extends keyof Events>(event: K, data: Events[K]): void {
    this.handlers[event]?.forEach(h => h(data));
  }
}

// Uso
interface OrderEvents {
  created: { orderId: string; userId: string; total: number };
  completed: { orderId: string };
  cancelled: { orderId: string; reason: string };
}

const orderBus = new EventEmitter<OrderEvents>();
orderBus.on('created', ({ userId, total }) => emailService.sendWelcome(userId, total));
orderBus.on('created', ({ orderId }) => inventoryService.reserve(orderId));
```

### Strategy
```typescript
// Define una familia de algoritmos intercambiables

interface SortStrategy<T> {
  sort(items: T[]): T[];
}

class QuickSort<T> implements SortStrategy<T> {
  sort(items: T[]): T[] { /* quicksort implementation */ return [...items].sort(); }
}

class MergeSort<T> implements SortStrategy<T> {
  sort(items: T[]): T[] { /* mergesort implementation */ return [...items].sort(); }
}

class Sorter<T> {
  constructor(private strategy: SortStrategy<T>) {}

  setStrategy(strategy: SortStrategy<T>): void { this.strategy = strategy; }

  sort(items: T[]): T[] { return this.strategy.sort(items); }
}

// En runtime puedes cambiar la estrategia
const sorter = new Sorter(new QuickSort<number>());
if (items.length > 100_000) sorter.setStrategy(new MergeSort<number>());
```

### Command
```typescript
// Encapsula operaciones como objetos (undo/redo, queue, log)

interface Command {
  execute(): Promise<void>;
  undo(): Promise<void>;
}

class CreateOrderCommand implements Command {
  private createdOrderId?: string;

  constructor(private readonly request: CreateOrderRequest) {}

  async execute(): Promise<void> {
    const order = await orderService.create(this.request);
    this.createdOrderId = order.id;
  }

  async undo(): Promise<void> {
    if (this.createdOrderId) {
      await orderService.cancel(this.createdOrderId, 'Command rolled back');
    }
  }
}

class CommandProcessor {
  private history: Command[] = [];

  async execute(command: Command): Promise<void> {
    await command.execute();
    this.history.push(command);
  }

  async undoLast(): Promise<void> {
    const last = this.history.pop();
    if (last) await last.undo();
  }
}
```

### Repository
```typescript
// Abstrae el acceso a datos del dominio

interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(filters?: UserFilters): Promise<User[]>;
  save(user: User): Promise<User>;
  delete(id: string): Promise<void>;
}

// Implementación con PostgreSQL
class PostgresUserRepository implements UserRepository {
  constructor(private db: Database) {}

  async findById(id: string): Promise<User | null> {
    const row = await this.db.queryOne('SELECT * FROM users WHERE id = $1', [id]);
    return row ? this.mapToUser(row) : null;
  }

  private mapToUser(row: DatabaseRow): User {
    return new User({ id: row.id, name: row.name, email: row.email });
  }
}

// En tests: implementación en memoria
class InMemoryUserRepository implements UserRepository {
  private users = new Map<string, User>();
  async findById(id: string) { return this.users.get(id) ?? null; }
  async save(user: User) { this.users.set(user.id, user); return user; }
  // ...
}
```

---

## 📚 Referencias / References
- [Refactoring.Guru — Design Patterns](https://refactoring.guru/design-patterns)
- [Design Patterns: Elements of Reusable OO Software — GoF](https://www.goodreads.com/book/show/85009.Design_Patterns)
- [Patterns of Enterprise Application Architecture — Martin Fowler](https://martinfowler.com/books/eaa.html)
