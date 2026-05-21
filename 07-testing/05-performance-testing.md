# Performance Testing / Pruebas de Rendimiento

## 📌 Reglas para IA / AI Rules
- **Mide antes de optimizar** — nunca asumas dónde está el bottleneck; los profilers revelan la verdad
- **Los tests de performance van en CI** — una regresión de performance es tan grave como un bug
- **Simula patrones de carga reales** — no 100 usuarios simultáneos uniformes; usa ramping y spikes
- **Define SLOs antes de los tests** — "< 200ms P95 bajo 500 RPS" es un criterio objetivo

---

## 📖 Tipos de Tests de Performance

```
Load Testing:         Comportamiento bajo carga esperada normal
                      ¿El sistema cumple SLOs con el tráfico habitual?

Stress Testing:       Comportamiento al superar la carga normal
                      ¿Dónde está el límite? ¿Cuándo empieza a degradarse?

Spike Testing:        Tráfico que sube y baja abruptamente
                      ¿El sistema escala rápido? ¿Se recupera después del spike?

Soak Testing:         Carga moderada por tiempo prolongado (horas/días)
                      ¿Hay memory leaks? ¿Degradación gradual?

Breakpoint Testing:   Incrementar carga hasta que el sistema falle
                      Encontrar el punto exacto de quiebre

Baseline:             Medición de referencia sin carga
                      Para comparar con tests futuros y detectar regresiones
```

---

## 📖 k6 — Load Testing Moderno

```javascript
// k6: write tests in JavaScript, run with Go engine
// Instalar: https://k6.io/docs/get-started/installation/

// Escenario básico de load test
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Trend, Rate } from 'k6/metrics';

// Métricas custom
const orderCreationTime = new Trend('order_creation_time');
const orderErrors = new Counter('order_errors');
const successRate = new Rate('success_rate');

// Configuración de la prueba
export const options = {
  stages: [
    { duration: '2m', target: 50 },   // Ramp-up: 0 → 50 VUs en 2 minutos
    { duration: '5m', target: 50 },   // Steady state: 50 VUs por 5 minutos
    { duration: '2m', target: 100 },  // Spike: 50 → 100 VUs
    { duration: '5m', target: 100 },  // Steady state: 100 VUs por 5 minutos
    { duration: '2m', target: 0 },    // Ramp-down: 100 → 0
  ],
  
  // Thresholds: el test falla si no se cumplen
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'], // P95 < 500ms, P99 < 1000ms
    http_req_failed: ['rate<0.01'],                  // < 1% de requests con error
    success_rate: ['rate>0.99'],                     // > 99% de checks pasando
  },
};

// Token de autenticación compartido entre iteraciones
let authToken;
export function setup() {
  const loginRes = http.post('http://localhost:3000/api/auth/login', JSON.stringify({
    email: 'test@example.com',
    password: 'password123'
  }), { headers: { 'Content-Type': 'application/json' } });
  
  authToken = loginRes.json('accessToken');
  return { token: authToken };
}

// La función principal — ejecutada por cada VU en cada iteración
export default function(data) {
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${data.token}`,
  };
  
  // 1. Listar productos
  const productsRes = http.get('http://localhost:3000/api/v1/products?limit=10', { headers });
  
  check(productsRes, {
    'products: status 200': (r) => r.status === 200,
    'products: has data': (r) => r.json('data').length > 0,
    'products: < 200ms': (r) => r.timings.duration < 200,
  });
  
  sleep(0.5); // 500ms entre requests (simula usuario real)
  
  // 2. Crear una orden
  const start = Date.now();
  const createRes = http.post('http://localhost:3000/api/v1/orders', JSON.stringify({
    items: [{ productId: 'prod_test_1', quantity: 1 }]
  }), { headers });
  
  const createTime = Date.now() - start;
  orderCreationTime.add(createTime);
  
  const createOk = check(createRes, {
    'create order: status 201': (r) => r.status === 201,
    'create order: has orderId': (r) => r.json('data.id') !== undefined,
    'create order: < 500ms': (r) => r.timings.duration < 500,
  });
  
  successRate.add(createOk);
  if (!createOk) orderErrors.add(1);
  
  sleep(1);
}

// teardown: limpiar datos de test
export function teardown(data) {
  // Limpiar órdenes de test via API de admin
  http.del('http://localhost:3000/api/admin/test-data', null, {
    headers: { 'Authorization': `Bearer ${data.token}` }
  });
}
```

```bash
# Ejecutar el test
k6 run load-test.js

# Con output a InfluxDB para Grafana
k6 run --out influxdb=http://localhost:8086/k6 load-test.js

# Resumen del output:
# ✓ http_req_duration........: avg=234ms p(95)=487ms p(99)=891ms ✅
# ✓ http_req_failed..........: 0.42% ✅
# ✓ success_rate.............: 99.58% ✅
# iterations.................: 12450 → 41.5/s
# vus_max....................: 100
```

---

## 📖 Artillery — Alternativa YAML-based

```yaml
# artillery-config.yml
config:
  target: "http://localhost:3000"
  phases:
    - duration: 60
      arrivalRate: 10      # 10 nuevos usuarios por segundo
      name: Warm up
    - duration: 120
      arrivalRate: 50
      name: Sustained load
    - duration: 30
      arrivalRate: 200     # Spike
      name: Spike
  
  defaults:
    headers:
      Content-Type: "application/json"

  plugins:
    expect: {}

scenarios:
  - name: "User journey: browse and order"
    weight: 70       # 70% del tráfico
    flow:
      - post:
          url: "/api/auth/login"
          json:
            email: "{{ $randomString() }}@test.com"
            password: "testpass"
          capture:
            - json: "$.accessToken"
              as: "token"
      
      - get:
          url: "/api/v1/products"
          headers:
            Authorization: "Bearer {{ token }}"
          expect:
            - statusCode: 200
            - hasProperty: "data"
      
      - post:
          url: "/api/v1/orders"
          headers:
            Authorization: "Bearer {{ token }}"
          json:
            items:
              - productId: "prod_001"
                quantity: 1
          expect:
            - statusCode: 201
  
  - name: "Read-only: browse products"
    weight: 30
    flow:
      - get:
          url: "/api/v1/products?category={{ $randomString(5) }}"
          expect:
            - statusCode: 200
```

---

## 📖 Performance Testing en CI/CD

```yaml
# .github/workflows/performance.yml
name: Performance Tests

on:
  push:
    branches: [main]
  schedule:
    - cron: '0 4 * * *'  # Todos los días a las 4am

jobs:
  performance:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Start application
        run: docker-compose -f docker-compose.test.yml up -d
      
      - name: Wait for health
        run: |
          for i in $(seq 1 30); do
            curl -f http://localhost:3000/health && break
            sleep 2
          done
      
      - name: Run k6 load test
        uses: grafana/k6-action@v0.3.1
        with:
          filename: tests/performance/load-test.js
          flags: --out json=results.json
        env:
          K6_WEB_DASHBOARD: true
      
      - name: Check thresholds
        run: |
          P95=$(cat results.json | jq '.metrics.http_req_duration.values["p(95)"]')
          if (( $(echo "$P95 > 500" | bc -l) )); then
            echo "❌ P95 latency $P95ms exceeds 500ms threshold"
            exit 1
          fi
          echo "✅ P95 latency: ${P95}ms"
      
      - name: Upload results
        uses: actions/upload-artifact@v4
        with:
          name: k6-results
          path: results.json
```

---

## 📖 Profiling de Backend con Node.js

```typescript
// Clinic.js para profiling automatizado
// npm install -g clinic
// clinic doctor -- node server.js
// clinic flame  -- node server.js  (flame graphs)

// Para endpoints específicos, usar el profiler de Node.js
import { createServer } from 'http';
import v8Profiler from 'v8-profiler-node8';

// Endpoint para iniciar/detener profiling en producción (solo para admins)
app.post('/admin/profiler/start', adminOnly, (req, res) => {
  v8Profiler.startProfiling('API', true);
  res.json({ message: 'Profiling started' });
});

app.post('/admin/profiler/stop', adminOnly, (req, res) => {
  const profile = v8Profiler.stopProfiling('API');
  profile.export((error, result) => {
    profile.delete();
    res.setHeader('Content-Type', 'application/json');
    res.send(result); // abrir en Chrome DevTools → Performance tab
  });
});

// Benchmarking de funciones específicas
import Benchmark from 'benchmark';

const suite = new Benchmark.Suite();

suite
  .add('JSON.parse (small)', () => JSON.parse('{"id":1,"name":"test"}'))
  .add('JSON.parse (large)', () => JSON.parse(largeJsonString))
  .add('Object.assign deep copy', () => JSON.parse(JSON.stringify(complexObject)))
  .add('structuredClone', () => structuredClone(complexObject))
  .on('cycle', (event: Event) => console.log(String(event.target)))
  .on('complete', function(this: Benchmark.Suite) {
    console.log('Fastest: ' + this.filter('fastest').map('name'));
  })
  .run({ async: true });
```

---

## 📚 Referencias / References
- [k6 Documentation](https://k6.io/docs/)
- [Artillery Documentation](https://www.artillery.io/docs/)
- [Grafana k6 Cloud](https://grafana.com/products/cloud/k6/)
- [Clinic.js — Node.js Profiler](https://clinicjs.org/)
- [JMeter](https://jmeter.apache.org/) (alternativa Java)
