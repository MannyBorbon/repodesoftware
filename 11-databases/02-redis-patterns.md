# Redis — Patterns & Data Structures

## 📌 Reglas para IA / AI Rules
- **Redis es un cache, no una base de datos principal** — siempre ten una BD durable como source of truth
- **Establece TTL en todas las claves de caché** — sin TTL, el servidor crece hasta quedarse sin memoria
- **Usa namespacing en claves** — `user:123:profile`, `session:abc123`, `ratelimit:ip:1.2.3.4`
- **Configura maxmemory y eviction policy** — `allkeys-lru` para caché general

---

## 📖 Estructuras de Datos y Casos de Uso

```
String:        Caché simple, contadores, flags, tokens cortos
Hash:          Objetos/entidades (user profile, session data)
List:          Colas FIFO, feeds recientes, historial (ordered by time)
Set:           Tags, permisos únicos, relaciones M:N sin orden
Sorted Set:    Leaderboards, prioridades, rate limiting por score
Bitmap:        Feature flags por usuario (1 bit por usuario), HyperLogLog
Stream:        Event log durable, consumer groups (alternativa ligera a Kafka)
```

---

## 📖 Patrones de Caché

```typescript
import Redis from 'ioredis';

const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: parseInt(process.env.REDIS_PORT ?? '6379'),
  password: process.env.REDIS_PASSWORD,
  retryStrategy: (times) => Math.min(times * 100, 3000), // retry con backoff
});

// Cache-Aside (Lazy Loading) — el patrón más común
async function getUserWithCache(userId: string): Promise<User> {
  const cacheKey = `user:${userId}`;
  
  // 1. Intentar desde caché
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);
  
  // 2. Leer de BD
  const user = await userRepository.findById(userId);
  if (!user) throw new NotFoundError('User', userId);
  
  // 3. Guardar en caché con TTL
  await redis.setex(cacheKey, 300, JSON.stringify(user)); // 5 minutos
  return user;
}

// Invalidación al actualizar
async function updateUser(userId: string, data: Partial<User>): Promise<User> {
  const user = await userRepository.update(userId, data);
  await redis.del(`user:${userId}`); // invalida el caché
  return user;
}

// Cache de resultado de función (memoización distribuida)
async function cachedComputation<T>(
  key: string,
  compute: () => Promise<T>,
  ttlSeconds: number = 3600
): Promise<T> {
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached) as T;
  
  const result = await compute();
  await redis.setex(key, ttlSeconds, JSON.stringify(result));
  return result;
}

// Uso
const stats = await cachedComputation(
  `user:${userId}:stats:${today}`,
  () => analyticsService.computeUserStats(userId),
  3600
);
```

---

## 📖 Rate Limiting con Redis

```typescript
// Sliding Window Rate Limiter — más preciso que fixed window
async function checkRateLimit(
  identifier: string,  // userId, IP, apiKey
  limit: number,       // máximo requests
  windowMs: number     // ventana en ms
): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
  const now = Date.now();
  const windowStart = now - windowMs;
  const key = `ratelimit:${identifier}`;
  
  // Lua script para atomicidad (evita race conditions)
  const luaScript = `
    local key = KEYS[1]
    local now = tonumber(ARGV[1])
    local window_start = tonumber(ARGV[2])
    local limit = tonumber(ARGV[3])
    local window_ms = tonumber(ARGV[4])
    
    -- Eliminar entradas fuera de la ventana
    redis.call('ZREMRANGEBYSCORE', key, '-inf', window_start)
    
    -- Contar requests en la ventana actual
    local count = redis.call('ZCARD', key)
    
    if count >= limit then
      return {0, 0}  -- no permitido
    end
    
    -- Agregar el request actual
    redis.call('ZADD', key, now, now .. '-' .. math.random())
    redis.call('PEXPIRE', key, window_ms)
    
    return {1, limit - count - 1}  -- permitido, remaining
  `;
  
  const [allowed, remaining] = await redis.eval(
    luaScript, 1, key, now, windowStart, limit, windowMs
  ) as [number, number];
  
  return {
    allowed: allowed === 1,
    remaining,
    resetAt: new Date(now + windowMs)
  };
}

// Token Bucket — permite bursts controlados
async function tokenBucket(
  key: string,
  capacity: number,
  refillRate: number,  // tokens por segundo
  tokensNeeded: number = 1
): Promise<boolean> {
  const luaScript = `
    local key = KEYS[1]
    local capacity = tonumber(ARGV[1])
    local refill_rate = tonumber(ARGV[2])
    local tokens_needed = tonumber(ARGV[3])
    local now = tonumber(ARGV[4])
    
    local bucket = redis.call('HMGET', key, 'tokens', 'last_refill')
    local tokens = tonumber(bucket[1]) or capacity
    local last_refill = tonumber(bucket[2]) or now
    
    -- Calcular tokens ganados desde el último refill
    local elapsed = (now - last_refill) / 1000
    tokens = math.min(capacity, tokens + elapsed * refill_rate)
    
    if tokens >= tokens_needed then
      tokens = tokens - tokens_needed
      redis.call('HMSET', key, 'tokens', tokens, 'last_refill', now)
      redis.call('EXPIRE', key, math.ceil(capacity / refill_rate) + 1)
      return 1
    end
    
    return 0
  `;
  
  const result = await redis.eval(luaScript, 1, key, capacity, refillRate, tokensNeeded, Date.now());
  return result === 1;
}
```

---

## 📖 Session Management

```typescript
// Gestión de sesiones con Redis (más eficiente que BD relacional)

interface Session {
  userId: string;
  role: string;
  createdAt: number;
  lastAccessedAt: number;
  metadata: Record<string, unknown>;
}

class RedisSessionStore {
  private prefix = 'session:';
  private ttlSeconds = 86400; // 24 horas
  
  async create(sessionId: string, data: Omit<Session, 'createdAt' | 'lastAccessedAt'>): Promise<void> {
    const session: Session = {
      ...data,
      createdAt: Date.now(),
      lastAccessedAt: Date.now()
    };
    await redis.setex(`${this.prefix}${sessionId}`, this.ttlSeconds, JSON.stringify(session));
    
    // Tracking de sesiones activas por usuario (para invalidación completa)
    await redis.sadd(`user:${data.userId}:sessions`, sessionId);
    await redis.expire(`user:${data.userId}:sessions`, this.ttlSeconds);
  }
  
  async get(sessionId: string): Promise<Session | null> {
    const data = await redis.get(`${this.prefix}${sessionId}`);
    if (!data) return null;
    
    const session = JSON.parse(data) as Session;
    // Renovar TTL en cada acceso (sliding expiration)
    await redis.expire(`${this.prefix}${sessionId}`, this.ttlSeconds);
    return session;
  }
  
  async invalidate(sessionId: string): Promise<void> {
    const data = await redis.get(`${this.prefix}${sessionId}`);
    if (data) {
      const session = JSON.parse(data) as Session;
      await redis.del(`${this.prefix}${sessionId}`);
      await redis.srem(`user:${session.userId}:sessions`, sessionId);
    }
  }
  
  async invalidateAllUserSessions(userId: string): Promise<void> {
    const sessions = await redis.smembers(`user:${userId}:sessions`);
    if (sessions.length) {
      await redis.del(...sessions.map(s => `${this.prefix}${s}`));
      await redis.del(`user:${userId}:sessions`);
    }
  }
}
```

---

## 📖 Pub/Sub y Redis Streams

```typescript
// Pub/Sub — para notificaciones en tiempo real
const publisher = new Redis();
const subscriber = new Redis();

// Publicar eventos
async function publishOrderEvent(event: OrderEvent): Promise<void> {
  await publisher.publish(
    `orders:${event.orderId}`,
    JSON.stringify(event)
  );
}

// Suscribirse
subscriber.subscribe('orders:*', (err) => {
  if (err) logger.error({ err }, 'Redis subscribe error');
});

subscriber.on('message', (channel, message) => {
  const event = JSON.parse(message);
  logger.info({ channel, event }, 'Received order event');
  // Notificar websocket del usuario
  websocketManager.notifyUser(event.userId, event);
});

// Redis Streams — para event sourcing ligero (con consumer groups)
// Más robusto que Pub/Sub: los mensajes persisten, se pueden replay

// Producir evento
await redis.xadd(
  'orders:stream',      // stream name
  '*',                  // ID auto-generado
  'event_type', 'ORDER_CREATED',
  'order_id', orderId,
  'user_id', userId,
  'payload', JSON.stringify(orderData)
);

// Consumir con consumer group (garantiza at-least-once delivery)
await redis.xgroup('CREATE', 'orders:stream', 'order-processors', '$', 'MKSTREAM');

const messages = await redis.xreadgroup(
  'GROUP', 'order-processors', 'worker-1',
  'COUNT', 10, 'BLOCK', 2000,
  'STREAMS', 'orders:stream', '>'
);

for (const [, entries] of messages ?? []) {
  for (const [id, fields] of entries) {
    try {
      await processOrderEvent(Object.fromEntries(pairs(fields)));
      await redis.xack('orders:stream', 'order-processors', id); // ACK = procesado
    } catch (error) {
      logger.error({ id, error }, 'Failed to process stream event');
      // El mensaje vuelve a la pending list → retry
    }
  }
}
```

---

## 📖 Sorted Sets — Leaderboards y Colas de Prioridad

```typescript
// Leaderboard con sorted set (score = puntos)
class Leaderboard {
  private key = 'leaderboard:global';
  
  async addScore(userId: string, points: number): Promise<void> {
    await redis.zincrby(this.key, points, userId); // incrementar score
  }
  
  async getTopN(n: number): Promise<Array<{userId: string; score: number}>> {
    const results = await redis.zrevrangebyscore(
      this.key, '+inf', '-inf',
      'WITHSCORES', 'LIMIT', 0, n
    );
    
    const entries = [];
    for (let i = 0; i < results.length; i += 2) {
      entries.push({ userId: results[i], score: parseFloat(results[i + 1]) });
    }
    return entries;
  }
  
  async getUserRank(userId: string): Promise<number | null> {
    const rank = await redis.zrevrank(this.key, userId);
    return rank !== null ? rank + 1 : null; // 1-indexed
  }
  
  async getUserScore(userId: string): Promise<number> {
    const score = await redis.zscore(this.key, userId);
    return score ? parseFloat(score) : 0;
  }
}

// Priority queue para tareas
class PriorityQueue {
  private key = 'task:queue';
  
  async enqueue(taskId: string, priority: number): Promise<void> {
    await redis.zadd(this.key, priority, taskId);
  }
  
  async dequeue(): Promise<string | null> {
    // ZPOPMAX extrae el elemento de mayor score
    const result = await redis.zpopmax(this.key);
    return result.length ? result[0] : null;
  }
}
```

---

## 📚 Referencias / References
- [Redis Documentation](https://redis.io/docs/)
- [Redis Design Patterns — Salvatore Sanfilippo](https://redis.io/docs/manual/patterns/)
- [ioredis — Node.js Redis Client](https://github.com/redis/ioredis)
- [Redis University — Free Courses](https://university.redis.com/)
