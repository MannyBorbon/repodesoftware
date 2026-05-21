# Monitoring & Observability / Monitoreo y Observabilidad

## 📌 Reglas para IA / AI Rules
- **Los tres pilares**: Logs (qué pasó), Métricas (cuánto/cuándo), Traces (por qué)
- **Define SLOs antes de alertas** — sin SLOs, no sabes si una alerta importa
- **Alerta sobre síntomas, no causas** — alerta cuando el usuario sufre, no cuando el CPU sube
- **El /health endpoint es obligatorio** en todo servicio

---

## 📖 Health Check Endpoints

```typescript
// ✅ /health endpoint completo
app.get('/health', async (req, res) => {
  const checks = await Promise.allSettled([
    checkDatabase(),
    checkRedis(),
    checkExternalAPIs()
  ]);

  const results = {
    status:    'ok',
    timestamp: new Date().toISOString(),
    version:   process.env.APP_VERSION ?? 'unknown',
    uptime:    process.uptime(),
    checks: {
      database:     checks[0].status === 'fulfilled' ? 'ok' : 'failed',
      redis:        checks[1].status === 'fulfilled' ? 'ok' : 'failed',
      externalAPIs: checks[2].status === 'fulfilled' ? 'ok' : 'degraded'
    }
  };

  const hasFailure = checks.some(c => c.status === 'rejected');
  const statusCode = hasFailure ? 503 : 200;
  results.status = hasFailure ? 'degraded' : 'ok';

  res.status(statusCode).json(results);
});

// Respuesta esperada:
// 200: { status: "ok", checks: { database: "ok", redis: "ok" } }
// 503: { status: "degraded", checks: { database: "failed", redis: "ok" } }
```

---

## 📖 Métricas con Prometheus

```typescript
import { Registry, Counter, Histogram, Gauge } from 'prom-client';

const register = new Registry();

// Contador de HTTP requests
const httpRequestsTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
});

// Duración de requests
const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [register]
});

// Conexiones activas de base de datos
const dbConnectionsActive = new Gauge({
  name: 'db_connections_active',
  help: 'Number of active database connections',
  registers: [register]
});

// Middleware que registra métricas
app.use((req, res, next) => {
  const end = httpRequestDuration.startTimer({
    method: req.method,
    route: req.route?.path ?? req.path
  });
  
  res.on('finish', () => {
    const labels = { method: req.method, route: req.route?.path ?? 'unknown', status_code: res.statusCode };
    httpRequestsTotal.inc(labels);
    end(labels);
  });
  
  next();
});

// Endpoint de métricas para Prometheus
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});
```

---

## 📖 SLOs / SLAs / SLIs

```
SLI (Service Level Indicator): métrica que mides
  → "99.2% de requests completados en < 200ms en los últimos 30 días"

SLO (Service Level Objective): objetivo interno
  → "El SLI de latencia debe ser ≥ 99.5%"

SLA (Service Level Agreement): compromiso contractual con el cliente
  → "Garantizamos 99.9% uptime mensual. Si falla, crédito del 10%"

Error Budget: 100% - SLO = tiempo permitido de incidentes
  → Con SLO 99.9%, tienes 43.8 min/mes de downtime "permitido"
  → Si lo excedes → congela features, enfócate en confiabilidad

SLOs típicos:
  Latencia:      99% de requests < 200ms, 99.9% < 1000ms
  Availability:  99.9% uptime (8.7 hrs/año de downtime máximo)
  Error rate:    < 0.1% de requests con error 5xx
  Throughput:    > 1000 rps sin degradación
```

---

## 📖 Alerting Rules

```yaml
# prometheus/alerts.yml
groups:
  - name: api-alerts
    rules:
      # ✅ Alerta sobre síntomas del usuario, no sobre recursos
      - alert: HighErrorRate
        expr: |
          (
            rate(http_requests_total{status_code=~"5.."}[5m])
            /
            rate(http_requests_total[5m])
          ) > 0.01
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High error rate: {{ $value | humanizePercentage }}"
          description: "More than 1% of requests are failing for 5+ minutes"

      - alert: SlowResponseTime
        expr: |
          histogram_quantile(0.99, rate(http_request_duration_seconds_bucket[5m])) > 2
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "P99 latency above 2s"

      - alert: ServiceDown
        expr: up == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Service {{ $labels.job }} is down"

      # ✅ Predicción: base de datos se llenará en 24h
      - alert: DiskSpacePrediction
        expr: |
          predict_linear(node_filesystem_free_bytes[6h], 24 * 3600) < 0
        labels:
          severity: warning
        annotations:
          summary: "Disk will be full in less than 24h"
```

---

## 📖 Distributed Tracing (OpenTelemetry)

```typescript
import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';

// Inicializar ANTES de importar cualquier otra cosa
const sdk = new NodeSDK({
  traceExporter: new OTLPTraceExporter({
    url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT ?? 'http://jaeger:4318/v1/traces'
  }),
  instrumentations: [getNodeAutoInstrumentations()],
  serviceName: 'orders-api',
});

sdk.start();

// Ahora Express, http, pg, redis son instrumentados automáticamente
// → Cada request tiene un trace ID que puedes buscar en Jaeger/Tempo

// Agregar spans custom
import { trace } from '@opentelemetry/api';
const tracer = trace.getTracer('orders-api');

async function processPayment(orderId: string) {
  const span = tracer.startSpan('processPayment');
  span.setAttributes({ 'order.id': orderId });
  
  try {
    const result = await paymentGateway.charge(orderId);
    span.setAttributes({ 'payment.transactionId': result.transactionId });
    return result;
  } catch (error) {
    span.recordException(error as Error);
    span.setStatus({ code: SpanStatusCode.ERROR });
    throw error;
  } finally {
    span.end();
  }
}
```

---

## 📖 Dashboard de Referencia (Grafana)

```
Panels recomendados para un servicio web:

Row 1: Overview (RED Method)
  - Rate: requests per second (por endpoint)
  - Errors: error rate % (4xx, 5xx separados)
  - Duration: P50, P95, P99 latency

Row 2: Resources
  - CPU usage %
  - Memory usage %
  - Active DB connections
  - Queue depth

Row 3: Business Metrics
  - Orders created per minute
  - Payment success rate
  - Active users

Row 4: Infrastructure
  - Pod/instance count
  - Node health
  - Disk I/O
```

---

## 📚 Referencias / References
- [Google SRE Book — Service Level Objectives](https://sre.google/sre-book/service-level-objectives/)
- [OpenTelemetry](https://opentelemetry.io/docs/)
- [Prometheus Best Practices](https://prometheus.io/docs/practices/naming/)
- [Grafana Dashboards](https://grafana.com/grafana/dashboards/)
