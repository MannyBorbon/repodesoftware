# Sistema de Logging de Errores / Error Logging System

> Cómo estructurar logs para que CUALQUIER error sea diagnosticable en menos de 5 minutos.

---

## 📖 Los 5 Niveles de Log y Cuándo Usar Cada Uno

```
FATAL   → El proceso va a morir. Requiere intervención inmediata.
          Ejemplo: no puede conectar a la BD al startup, OOM, corrupción de estado crítico
          
ERROR   → Algo falló y requiere atención. El request no se completó.
          Ejemplo: excepción no capturada, BD no responde, servicio externo caído
          
WARN    → Algo inesperado pero el sistema sigue funcionando.
          Ejemplo: retry exitoso, valor fuera de rango aceptable, deprecación usada
          
INFO    → Eventos importantes del negocio. Para auditoría y trazabilidad.
          Ejemplo: usuario creado, orden procesada, pago completado
          
DEBUG   → Detalles para diagnóstico en desarrollo. NUNCA en producción.
          Ejemplo: valor de variable, flujo de decisión, query SQL generada
          
TRACE   → Nivel más detallado. Solo para diagnóstico de performance.
          Ejemplo: entrada/salida de cada función, timing de cada paso

Regla de producción:
  INFO y arriba (WARN, ERROR, FATAL) → siempre habilitados
  DEBUG y TRACE → solo en desarrollo o con flag especial por request
```

---

## 📖 Anatomía de un Log Perfecto

```
Un log útil responde 5 preguntas:
  1. QUÉ pasó  (mensaje claro)
  2. CUÁNDO    (timestamp ISO 8601 con timezone)
  3. DÓNDE     (service, file, function, line)
  4. QUIÉN     (userId, requestId, correlationId)
  5. CÓMO      (contexto del error: input, estado previo, valores relevantes)
```

### Estructura JSON estándar
```json
{
  "timestamp": "2024-01-15T10:30:45.123Z",
  "level": "error",
  "message": "Failed to process payment",
  "service": "payment-service",
  "version": "2.3.1",
  "environment": "production",
  
  "request": {
    "requestId": "req_a1b2c3d4",
    "correlationId": "corr_x9y8z7",
    "method": "POST",
    "path": "/api/v1/payments",
    "userAgent": "Mozilla/5.0..."
  },
  
  "user": {
    "userId": "usr_abc123",
    "role": "customer"
  },
  
  "error": {
    "type": "PaymentGatewayError",
    "message": "Card declined: insufficient funds",
    "code": "CARD_DECLINED",
    "statusCode": 402,
    "stack": "PaymentGatewayError: Card declined...\n  at PaymentService.charge (/app/services/payment.ts:87)"
  },
  
  "context": {
    "orderId": "ord_xyz789",
    "amount": 99.99,
    "currency": "USD",
    "attempt": 1,
    "gatewayResponseTime": 234
  },
  
  "performance": {
    "durationMs": 456,
    "dbQueries": 3,
    "externalCalls": 1
  }
}
```

---

## 📖 Implementación — Node.js con Pino

```typescript
import pino from 'pino';
import { AsyncLocalStorage } from 'async_hooks';

// Context store para correlación de requests
const requestContext = new AsyncLocalStorage<{
  requestId: string;
  correlationId: string;
  userId?: string;
}>();

// Logger base con campos comunes
const baseLogger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  formatters: {
    level: (label) => ({ level: label }),   // "info" en lugar de número
  },
  base: {
    service: process.env.SERVICE_NAME ?? 'unknown',
    version: process.env.APP_VERSION ?? 'unknown',
    environment: process.env.NODE_ENV ?? 'development',
  },
  // En desarrollo: pretty print; en producción: JSON puro
  transport: process.env.NODE_ENV === 'development'
    ? { target: 'pino-pretty', options: { colorize: true } }
    : undefined,
  redact: {
    // NUNCA loguear datos sensibles
    paths: ['*.password', '*.token', '*.secret', '*.creditCard', '*.ssn', 'req.headers.authorization'],
    censor: '[REDACTED]'
  }
});

// Logger con contexto del request actual
export const logger = {
  fatal: (obj: object | string, msg?: string) => log('fatal', obj, msg),
  error: (obj: object | string, msg?: string) => log('error', obj, msg),
  warn:  (obj: object | string, msg?: string) => log('warn', obj, msg),
  info:  (obj: object | string, msg?: string) => log('info', obj, msg),
  debug: (obj: object | string, msg?: string) => log('debug', obj, msg),
};

function log(level: string, obj: object | string, msg?: string) {
  const ctx = requestContext.getStore();
  const enriched = typeof obj === 'string'
    ? { msg: obj, ...ctx }
    : { ...obj, ...ctx };
  
  (baseLogger[level as keyof typeof baseLogger] as Function)(enriched, msg);
}

// Middleware para Express/Fastify
export function requestLoggingMiddleware(req: Request, res: Response, next: NextFunction) {
  const requestId = req.headers['x-request-id'] as string ?? generateId();
  const correlationId = req.headers['x-correlation-id'] as string ?? requestId;
  const startTime = Date.now();
  
  requestContext.run({ requestId, correlationId, userId: req.user?.id }, () => {
    logger.info({
      method: req.method,
      path: req.path,
      query: req.query,
    }, 'Request started');
    
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const level = res.statusCode >= 500 ? 'error'
                  : res.statusCode >= 400 ? 'warn'
                  : 'info';
      
      logger[level]({
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        durationMs: duration,
      }, 'Request completed');
    });
    
    next();
  });
}
```

---

## 📖 Implementación — Python con structlog

```python
import structlog
import logging
from contextvars import ContextVar
from typing import Any

# Context var para correlación
request_context: ContextVar[dict] = ContextVar('request_context', default={})

def get_logger(name: str) -> structlog.BoundLogger:
    return structlog.get_logger(name)

# Configurar structlog una vez al startup
def configure_logging(level: str = "INFO", json_output: bool = True) -> None:
    processors = [
        structlog.contextvars.merge_contextvars,         # Merge context vars
        structlog.stdlib.add_log_level,
        structlog.stdlib.add_logger_name,
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.format_exc_info,
    ]
    
    if json_output:
        processors.append(structlog.processors.JSONRenderer())
    else:
        processors.append(structlog.dev.ConsoleRenderer(colors=True))
    
    structlog.configure(
        processors=processors,
        context_class=dict,
        logger_factory=structlog.stdlib.LoggerFactory(),
        wrapper_class=structlog.stdlib.BoundLogger,
        cache_logger_on_first_use=True,
    )
    
    logging.basicConfig(
        format="%(message)s",
        level=getattr(logging, level.upper()),
    )

# Uso correcto del logger
logger = get_logger(__name__)

# ✅ Log estructurado con contexto
async def process_payment(order_id: str, amount: float, user_id: str) -> PaymentResult:
    log = logger.bind(order_id=order_id, user_id=user_id, amount=amount)
    log.info("payment_processing_started")
    
    try:
        result = await payment_gateway.charge(amount=amount, currency="USD")
        log.info("payment_processed_successfully", 
                 transaction_id=result.transaction_id,
                 gateway_response_ms=result.response_time)
        return result
        
    except InsufficientFundsError as e:
        log.warning("payment_declined", 
                    reason="insufficient_funds",
                    gateway_code=e.code)
        raise
        
    except PaymentGatewayError as e:
        log.error("payment_gateway_error",
                  error_type=type(e).__name__,
                  error_message=str(e),
                  gateway_status=e.status_code,
                  exc_info=True)
        raise
        
    except Exception as e:
        log.critical("unexpected_payment_error",
                     error_type=type(e).__name__,
                     error_message=str(e),
                     exc_info=True)
        raise
```

---

## 📖 Qué NUNCA Loguear

```
DATOS SENSIBLES — JAMÁS en logs:
  ❌ Contraseñas (ni hasheadas)
  ❌ Tokens de sesión o JWT completos
  ❌ Números de tarjeta de crédito (ni parciales si no tienes PCI DSS)
  ❌ SSN, números de pasaporte, documentos de identidad
  ❌ Claves de API externas
  ❌ Datos biométricos
  ❌ Información médica (PHI)

SI necesitas identificar una tarjeta en logs:
  ✅ últimos 4 dígitos: "card ending in 4242"
  ✅ ID de la transacción: "transaction_id: txn_abc123"
  ✅ Tipo de tarjeta: "VISA"

SI necesitas identificar un token en logs:
  ✅ Primeros 8 chars: "Bearer eyJhbGci..."
  ✅ Hash del token: SHA256(token)[:16]

DATOS VOLUMINOSOS — evitar:
  ❌ Cuerpos de request completos en producción (usar sampling)
  ❌ Respuestas completas de APIs externas
  ❌ Arrays de más de 100 elementos
  ❌ Imágenes o archivos binarios
```

---

## 📖 Alertas — Cuándo Notificar a un Humano

```python
# Configuración de alertas por nivel de error
ALERT_THRESHOLDS = {
    "error_rate": {
        "warning": 0.01,    # 1% de requests con error → warning
        "critical": 0.05,   # 5% de requests con error → página al on-call
    },
    "p95_latency_ms": {
        "warning": 500,
        "critical": 2000,
    },
    "payment_failures_per_minute": {
        "warning": 5,
        "critical": 20,     # Posible problema del gateway
    },
    "db_connection_errors": {
        "warning": 3,       # BD podría estar teniendo problemas
        "critical": 10,     # BD probablemente down
    }
}

# En Sentry: configurar alertas automáticas
# import sentry_sdk
# sentry_sdk.init(
#     dsn=SENTRY_DSN,
#     traces_sample_rate=0.1,      # 10% de transacciones para performance
#     profiles_sample_rate=0.1,
#     environment=ENVIRONMENT,
#     release=f"{SERVICE_NAME}@{VERSION}",
# )
```

---

## 📖 Correlación de Logs — Trazar un Request de Principio a Fin

```
Un request pasa por múltiples servicios y funciones.
El correlationId permite unir todos los logs de un solo request.

Ejemplo de búsqueda en Kibana/Loki:
  correlationId: "corr_abc123"
  → Muestra TODOS los logs relacionados en TODOS los servicios

En logs aparece:
  10:30:45.001 [INFO]  api-gateway     "Request received" {correlationId: "corr_abc123"}
  10:30:45.050 [INFO]  order-service   "Order created"    {correlationId: "corr_abc123", orderId: "ord_xyz"}
  10:30:45.120 [INFO]  inventory       "Stock reserved"   {correlationId: "corr_abc123", items: 3}
  10:30:45.234 [ERROR] payment-service "Card declined"    {correlationId: "corr_abc123", reason: "insufficient_funds"}
  10:30:45.250 [INFO]  order-service   "Order cancelled"  {correlationId: "corr_abc123", reason: "payment_failed"}

→ El desarrollador puede seguir exactamente qué pasó, en qué orden, en qué servicio.
```
