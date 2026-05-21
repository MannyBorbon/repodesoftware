# System Design / Diseño de Sistemas

## 📌 Reglas para IA / AI Rules
- **Estima el scale primero** — los requisitos de un sistema con 1k usuarios son radicalmente distintos a uno con 100M
- **Diseña para fallos** — todo servicio externo, BD y red puede fallar. Usa timeouts, retries y circuit breakers
- **Caching tiene tradeoffs** — consistencia eventual vs performance. Decide explícitamente

---

## 📖 Escalabilidad / Scalability

### Vertical vs Horizontal Scaling
```
Vertical (Scale Up):
  + Más CPU/RAM/disco al mismo servidor
  + Simple de implementar
  - Límite físico, single point of failure
  - Costoso a escala

Horizontal (Scale Out):
  + Múltiples servidores (nodos)
  + Sin límite teórico de escala
  - Requiere load balancer
  - Estado compartido (sessions) más complejo
  - Consistencia de datos más difícil
```

### Load Balancing
```
Algoritmos:
  Round Robin       → distribución uniforme por defecto
  Least Connections → envía al servidor con menos conexiones activas
  IP Hash           → mismo usuario siempre va al mismo servidor (sticky sessions)
  Weighted          → servidores más potentes reciben más tráfico

Implementaciones:
  Nginx, HAProxy    → software, flexible, gratuito
  AWS ALB/NLB       → managed, integrado con AWS
  Cloudflare        → CDN + load balancer + DDoS protection
```

---

## 📖 Caching — Capas y Estrategias

```
L1: In-Process Cache (en memoria del proceso)
    → Fastest (nanoseconds), per-instance, no compartido
    → Herramienta: Map/LRU cache en el código
    → Usar para: configuración, feature flags, lookups frecuentes

L2: Distributed Cache (Redis, Memcached)
    → Fast (1-5ms), compartido entre instancias
    → Usar para: sessions, resultados de queries costosas, rate limiting

L3: CDN (CloudFront, Cloudflare)
    → Geographically distributed, para assets estáticos y respuestas HTTP
    → Usar para: imágenes, JS/CSS, APIs con respuestas que cambian poco

L4: Database Cache (query cache, materialized views)
    → Dentro de la BD misma
```

### Cache Invalidation Strategies
```typescript
// Cache-Aside (Lazy Loading) — más común
async function getUser(id: string): Promise<User> {
  const cached = await redis.get(`user:${id}`);
  if (cached) return JSON.parse(cached);

  const user = await db.users.findById(id);
  await redis.setex(`user:${id}`, 300, JSON.stringify(user)); // TTL 5min
  return user;
}

async function updateUser(id: string, data: Partial<User>): Promise<User> {
  const user = await db.users.update(id, data);
  await redis.del(`user:${id}`); // invalida inmediatamente
  return user;
}

// Write-Through — escribe en cache y BD simultáneamente
async function updateUser(id: string, data: Partial<User>): Promise<User> {
  const [user] = await Promise.all([
    db.users.update(id, data),
    redis.setex(`user:${id}`, 300, JSON.stringify({ ...currentUser, ...data }))
  ]);
  return user;
}
```

---

## 📖 Message Queues & Async Processing

```
Cuándo usar colas:
  ✅ Procesos que toman más de 200ms (email, PDF, video processing)
  ✅ Picos de tráfico que pueden aplanarse
  ✅ Comunicación entre microservicios (desacoplamiento)
  ✅ Tareas que pueden reintentar en caso de fallo

Herramientas:
  Redis Queues (BullMQ)  → simple, bueno para la mayoría de casos
  RabbitMQ               → routing avanzado, AMQP protocol
  Apache Kafka           → event streaming, alta throughput, replay de eventos
  AWS SQS                → managed, simple, integrado con AWS
```

```typescript
// BullMQ example (Node.js)
import { Queue, Worker } from 'bullmq';

const emailQueue = new Queue('emails', { connection: redis });

// Producer — encola el trabajo
async function sendOrderConfirmation(orderId: string, userId: string): Promise<void> {
  await emailQueue.add('order-confirmation', { orderId, userId }, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: 100,
    removeOnFail: 50
  });
}

// Consumer — procesa el trabajo
const worker = new Worker('emails', async (job) => {
  const { orderId, userId } = job.data;
  const [order, user] = await Promise.all([
    orderService.getById(orderId),
    userService.getById(userId)
  ]);
  await emailProvider.send({ to: user.email, template: 'order-confirmation', data: order });
}, { connection: redis, concurrency: 5 });

worker.on('failed', (job, err) => {
  logger.error({ jobId: job?.id, err }, 'Email job failed');
});
```

---

## 📖 CAP Theorem

```
En un sistema distribuido, solo puedes garantizar 2 de las 3 propiedades:

C — Consistency:    todos los nodos ven los mismos datos al mismo tiempo
A — Availability:   el sistema siempre responde (puede no ser el dato más reciente)
P — Partition Tolerance: el sistema funciona aunque haya falla de red entre nodos

CP (Consistency + Partition Tolerance):
  → MongoDB (con write concern majority), HBase, ZooKeeper
  → Sacrifica: disponibilidad durante particiones de red

AP (Availability + Partition Tolerance):
  → Cassandra, DynamoDB, CouchDB
  → Sacrifica: consistencia estricta (consistencia eventual)

CA (sin tolerancia a particiones de red) — NO EXISTE en sistemas distribuidos reales.

Práctica: La mayoría de los sistemas web necesitan AP con consistencia eventual.
La consistencia fuerte solo cuando es requisito de negocio (ej: transacciones financieras).
```

---

## 📖 Database Replication & Sharding

```
Replication (réplicas):
  Primary/Replica:
    → Primary: recibe todas las escrituras
    → Replicas: reciben lecturas (read scaling)
    → Ventaja: escala lecturas, alta disponibilidad
    → Lag de replicación: lecturas pueden ser stale
  
  Multi-Primary:
    → Múltiples nodos aceptan escrituras
    → Conflictos de escritura más complejos

Sharding (particionado horizontal):
  → Divide datos entre múltiples DBs según una clave
  → Shard key: userId, geo-region, tenant
  → Ventaja: escala escrituras
  → Problema: joins entre shards, re-sharding costoso
  → Solo cuando los datos > capacidad de un solo servidor
```

---

## 📖 Rate Limiting

```typescript
// Rate limiting con Redis (Token Bucket)
async function checkRateLimit(
  userId: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number }> {
  const key = `ratelimit:${userId}`;
  const now = Date.now();

  const pipeline = redis.pipeline();
  pipeline.zremrangebyscore(key, '-inf', now - windowSeconds * 1000);
  pipeline.zcard(key);
  pipeline.zadd(key, now, `${now}-${Math.random()}`);
  pipeline.expire(key, windowSeconds);

  const results = await pipeline.exec();
  const currentCount = results![1][1] as number;

  return {
    allowed: currentCount < limit,
    remaining: Math.max(0, limit - currentCount - 1)
  };
}

// Middleware Express
app.use(async (req, res, next) => {
  const { allowed, remaining } = await checkRateLimit(req.userId, 100, 60);
  res.setHeader('X-RateLimit-Remaining', remaining);
  if (!allowed) return res.status(429).json({ error: 'Rate limit exceeded' });
  next();
});
```

---

## 📖 Circuit Breaker Pattern

```typescript
enum CircuitState { CLOSED, OPEN, HALF_OPEN }

class CircuitBreaker {
  private state = CircuitState.CLOSED;
  private failureCount = 0;
  private lastFailureTime = 0;

  constructor(
    private readonly failureThreshold = 5,
    private readonly resetTimeoutMs = 60_000
  ) {}

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      if (Date.now() - this.lastFailureTime > this.resetTimeoutMs) {
        this.state = CircuitState.HALF_OPEN;
      } else {
        throw new Error('Circuit is OPEN — service unavailable');
      }
    }

    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    this.failureCount = 0;
    this.state = CircuitState.CLOSED;
  }

  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();
    if (this.failureCount >= this.failureThreshold) {
      this.state = CircuitState.OPEN;
    }
  }
}
```

---

## 📚 Referencias / References
- [System Design Primer](https://github.com/donnemartin/system-design-primer)
- [Designing Data-Intensive Applications — Martin Kleppmann](https://dataintensive.net/)
- [High Scalability Blog](http://highscalability.com/)
- [AWS Architecture Blog](https://aws.amazon.com/blogs/architecture/)
