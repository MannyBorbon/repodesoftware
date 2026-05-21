# Logging & Observability / Logging y Observabilidad

## 📌 Reglas para IA / AI Rules
- **Nunca uses `console.log` en producción** — usa un logger estructurado (JSON)
- **Cada log debe tener contexto suficiente** para debuggear sin conectarse al servidor
- **No loguees datos sensibles** — passwords, tokens, tarjetas, PII sin enmascarar
- **Los logs son para máquinas Y humanos** — estructura JSON + mensaje legible

---

## 📖 Niveles de log / Log Levels

| Nivel | Cuándo usarlo |
|-------|--------------|
| `ERROR` | Error irrecuperable que requiere atención inmediata |
| `WARN` | Situación inesperada pero el sistema puede continuar |
| `INFO` | Eventos importantes del ciclo de vida (inicio, parada, operaciones clave) |
| `DEBUG` | Información detallada para debugging (desactivado en producción) |
| `TRACE` | Información muy granular (solo en desarrollo) |

---

## 📖 Logging Estructurado / Structured Logging

### Node.js / TypeScript con Pino
```typescript
import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  formatters: {
    level: (label) => ({ level: label }),
  },
  base: {
    service: 'orders-api',
    version: process.env.APP_VERSION,
    environment: process.env.NODE_ENV,
  },
});

export default logger;

// Uso correcto
logger.info({ userId, orderId, total }, 'Order created successfully');
logger.warn({ userId, attemptCount }, 'Failed login attempt');
logger.error({ err: error, orderId, stage: 'payment' }, 'Order payment failed');

// ✅ Child logger para agregar contexto a una operación
async function processOrder(orderId: string, userId: string): Promise<void> {
  const log = logger.child({ orderId, userId, operation: 'processOrder' });
  
  log.info('Starting order processing');
  
  try {
    const order = await orderRepository.findById(orderId);
    log.debug({ order }, 'Order loaded from database');
    
    await paymentService.charge(order);
    log.info({ total: order.total }, 'Payment charged successfully');
    
    await orderRepository.markCompleted(orderId);
    log.info('Order processing completed');
  } catch (error) {
    log.error({ err: error }, 'Order processing failed');
    throw error;
  }
}
```

### Python con structlog
```python
import structlog

logger = structlog.get_logger()

# Configurar una vez en la inicialización de la app
structlog.configure(
    processors=[
        structlog.contextvars.merge_contextvars,
        structlog.processors.add_log_level,
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.JSONRenderer(),
    ]
)

# Uso
log = logger.bind(service="orders-api", version="1.0.0")

def process_order(order_id: str, user_id: str) -> None:
    bound_log = log.bind(order_id=order_id, user_id=user_id)
    
    bound_log.info("starting_order_processing")
    
    try:
        order = order_repository.find_by_id(order_id)
        bound_log.debug("order_loaded", total=order.total)
        
        payment_service.charge(order)
        bound_log.info("payment_charged", total=order.total)
        
        order_repository.mark_completed(order_id)
        bound_log.info("order_processing_completed")
    except Exception as e:
        bound_log.error("order_processing_failed", error=str(e), exc_info=True)
        raise
```

---

## 📖 Qué loguear / What to Log

### ✅ Loguear siempre
```typescript
// Inicio y parada de la aplicación
logger.info({ port: 3000, env: 'production' }, 'Server started');

// Operaciones importantes del negocio
logger.info({ userId, orderId, amount }, 'Payment processed');
logger.info({ userId, planId }, 'Subscription created');

// Errores recuperables
logger.warn({ userId, attemptCount, maxAttempts: 5 }, 'Login attempt failed');
logger.warn({ cacheKey }, 'Cache miss, falling back to database');

// Errores no recuperables
logger.error({ err: error, requestId, userId }, 'Database connection failed');

// Llamadas externas (con duración)
const start = Date.now();
const result = await externalApi.call(params);
logger.info({ 
  service: 'stripe', 
  duration: Date.now() - start,
  statusCode: result.status 
}, 'External API call completed');
```

### ❌ Nunca loguear
```typescript
// 🔴 Datos sensibles
logger.info({ password, token, creditCard }, 'User data'); // ← NUNCA

// ✅ Enmascara datos sensibles
logger.info({ 
  email: maskEmail(email),           // alice@e***.com
  creditCard: maskCard(creditCard),  // ****-****-****-1234
  hasToken: !!token                  // solo indica si existe
}, 'User authenticated');

// 🔴 Objetos enteros sin filtrar (pueden contener datos sensibles)
logger.info({ user }, 'User loaded'); // ← user puede tener password, etc.

// ✅ Solo los campos necesarios
logger.info({ userId: user.id, role: user.role }, 'User loaded');
```

---

## 📖 Correlation IDs — Traceabilidad

```typescript
import { AsyncLocalStorage } from 'async_hooks';
import { randomUUID } from 'crypto';

const requestContext = new AsyncLocalStorage<{ requestId: string }>();

// Middleware Express — asigna ID único a cada request
app.use((req, res, next) => {
  const requestId = req.headers['x-request-id'] as string ?? randomUUID();
  res.setHeader('x-request-id', requestId);
  
  requestContext.run({ requestId }, next);
});

// Logger con contexto automático
function getLogger(module: string) {
  return {
    info: (data: object, msg: string) => {
      const ctx = requestContext.getStore();
      logger.info({ ...data, requestId: ctx?.requestId, module }, msg);
    },
    // ... error, warn, debug
  };
}

// Ahora TODOS los logs de un request tienen el mismo requestId
// → puedes buscar en Kibana/CloudWatch: requestId="abc-123" y ver toda la cadena
```

---

## ❌ Anti-Patrones / Anti-Patterns

```typescript
// 🔴 console.log en producción
console.log('User created:', userId);

// 🔴 Log sin contexto suficiente
logger.error('Something went wrong'); // ← ¿qué? ¿dónde? ¿cuándo?

// 🔴 Log dentro de loops sin control
for (const item of items) {
  logger.debug({ item }, 'Processing item'); // → 100k logs en segundos
}

// ✅ Log de resumen en lugar de cada item
logger.info({ count: items.length }, 'Starting batch processing');
for (const item of items) { process(item); }
logger.info({ count: items.length, durationMs: Date.now() - start }, 'Batch complete');

// 🔴 Interpolación de strings en lugar de objetos estructurados
logger.info(`User ${userId} created order ${orderId}`); // → no searchable en ELK

// ✅ Objetos estructurados
logger.info({ userId, orderId }, 'Order created'); // → searchable, filtrable
```

---

## 📚 Referencias / References
- [Pino (Node.js)](https://getpino.io/)
- [Structlog (Python)](https://www.structlog.org/)
- [Slog (Go, stdlib 1.21+)](https://pkg.go.dev/log/slog)
- [OpenTelemetry — distributed tracing](https://opentelemetry.io/)
- [The Twelve-Factor App — Logs](https://12factor.net/logs)
