# Debugging Tools / Herramientas de Debugging

## 📌 Reglas para IA / AI Rules
- **El debugger > console.log** para bugs de lógica — los breakpoints son más precisos
- **El profiler > la intuición** para bugs de performance — mide antes de optimizar
- **Los logs estructurados > los logs ad-hoc** para bugs en producción
- **Una herramienta de APM es obligatoria** en producción — no puedes debuggear lo que no mides

---

## 📖 Chrome DevTools

### Network Tab
```
Cómo debuggear peticiones HTTP:

1. Abre DevTools → Network → recarga la página
2. Filtra por tipo: XHR/Fetch para API calls

Qué buscar:
  Status code ≠ 200 → request fallida
  "Stalled" o "Waiting (TTFB)" alto → cuello de botella en servidor
  Payload grande → serialización innecesaria
  Muchas requests → N+1 queries o waterfall de requests

Copiar como cURL para reproducir en terminal:
  Click derecho en request → "Copy as cURL"
```

### Console
```javascript
// Más que console.log — herramientas avanzadas

// Tablas para arrays de objetos
console.table(users); // muestra en tabla formateada

// Grupos para organizar output
console.group('Authentication Flow');
console.log('Token:', token?.substring(0, 20) + '...');
console.log('Decoded:', JSON.parse(atob(token.split('.')[1])));
console.groupEnd();

// Timer para performance
console.time('database query');
const results = await db.query(sql);
console.timeEnd('database query'); // "database query: 234ms"

// Contador
console.count('API call'); // "API call: 1", "API call: 2"...

// Assert — solo imprime si la condición es falsa
console.assert(user.role === 'admin', 'Expected admin role', user);

// Condicional (no loguea en producción)
if (process.env.NODE_ENV === 'development') {
  console.debug('Full user object:', user);
}
```

### Sources Tab (Breakpoints)
```
Tipos de breakpoints:

1. Line breakpoint: click en el número de línea
   → Pausa en esa línea específica

2. Conditional breakpoint: click derecho → "Add conditional breakpoint"
   → Condición: `user.id === 'problematic_user_id'`
   → Solo pausa cuando la condición es verdadera

3. Logpoint (sin pausar): click derecho → "Add logpoint"
   → Imprime en consola sin detener ejecución
   → Ideal para producción debugging

4. DOM change breakpoint: en Elements → click derecho en elemento
   → Pausa cuando el DOM cambia

5. XHR/Fetch breakpoint: Sources → Event Listener Breakpoints
   → Pausa en cualquier fetch a una URL específica

Comandos en el debugger:
  F10 → Step Over (siguiente línea, no entra en funciones)
  F11 → Step Into (entra en la función)
  F12 → Step Out  (sale de la función actual)
  F8  → Resume   (continúa hasta el siguiente breakpoint)
```

---

## 📖 Node.js Debugging

### Debugger nativo
```bash
# Iniciar con inspector
node --inspect src/app.js
# → Debugger listening on ws://127.0.0.1:9229/...

# Abrir chrome://inspect en Chrome → "Open dedicated DevTools for Node"
# O usar VS Code con launch.json

# Para tests
node --inspect-brk $(which vitest) run  # pausa al inicio
```

### VS Code launch.json
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug App",
      "runtimeExecutable": "node",
      "runtimeArgs": ["--loader", "ts-node/esm"],
      "program": "${workspaceFolder}/src/main.ts",
      "env": {
        "NODE_ENV": "development",
        "DATABASE_URL": "postgresql://localhost:5432/myapp_dev"
      },
      "sourceMaps": true,
      "console": "integratedTerminal"
    },
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Tests",
      "runtimeExecutable": "${workspaceFolder}/node_modules/.bin/vitest",
      "runtimeArgs": ["--reporter=verbose"],
      "console": "integratedTerminal",
      "sourceMaps": true
    },
    {
      "type": "node",
      "request": "attach",
      "name": "Attach to Process",
      "port": 9229,
      "sourceMaps": true
    }
  ]
}
```

---

## 📖 Performance Profiling

### CPU Profiling (Node.js)
```bash
# Generar CPU profile
node --prof src/app.js
# Genera: isolate-0x...log

# Procesar el profile
node --prof-process isolate-0x...log > profile.txt

# Para scripts específicos
node --cpu-prof --cpu-prof-name=profile.cpuprofile src/script.js
# Abrir en Chrome DevTools → Performance → Load profile
```

### Memory Profiling
```javascript
// Detectar memory leaks
const v8 = require('v8');

function takeHeapSnapshot(name) {
  const snapshot = v8.writeHeapSnapshot(`${name}.heapsnapshot`);
  console.log(`Heap snapshot written to ${snapshot}`);
}

// Tomar snapshot antes y después de la operación sospechosa
takeHeapSnapshot('before');
await suspiciousOperation();
global.gc(); // forzar GC si se ejecuta con --expose-gc
takeHeapSnapshot('after');

// Abrir ambos en Chrome DevTools → Memory → Load snapshot
// Comparar: qué objetos crecieron?
```

### Clinic.js (Node.js performance doctor)
```bash
npm install -g clinic

# Doctor: diagnóstico general
clinic doctor -- node server.js

# Flame: CPU profiling con flame graphs
clinic flame -- node server.js

# Bubbleprof: async profiling
clinic bubbleprof -- node server.js
```

---

## 📖 APM — Application Performance Monitoring

### Sentry (Error tracking)
```typescript
import * as Sentry from '@sentry/node';
import { ProfilingIntegration } from '@sentry/profiling-node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  release: process.env.APP_VERSION,
  
  integrations: [
    new Sentry.Integrations.Http({ tracing: true }),
    new Sentry.Integrations.Express({ app }),
    new ProfilingIntegration(),
  ],
  
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  profilesSampleRate: 0.1,
  
  // Redactar datos sensibles
  beforeSend: (event) => {
    if (event.request?.data) {
      event.request.data = '[FILTERED]';
    }
    return event;
  }
});

// Capturar excepciones manualmente con contexto
try {
  await processPayment(orderId);
} catch (error) {
  Sentry.withScope(scope => {
    scope.setContext('order', { orderId, userId });
    scope.setTag('component', 'payment');
    Sentry.captureException(error);
  });
  throw error;
}
```

### OpenTelemetry (Distributed Tracing)
```typescript
// Buscar requests lentas en producción
// Ver: spans con duración alta, errores en servicios específicos

// Query en Jaeger/Tempo:
// service=orders-api AND duration>1s AND error=true

// Lo que revela un trace:
// → orders-api llama a PostgreSQL: 850ms (cuello de botella)
// → orders-api llama a inventory-service: 120ms
// → orders-api llama a email-service: 50ms
// Total: 1.02s → el 83% es la query SQL → optimizar esa query
```

---

## 📖 Database Query Debugging

```sql
-- PostgreSQL: ver queries lentas en tiempo real
SELECT pid, now() - pg_stat_activity.query_start AS duration,
       query, state
FROM pg_stat_activity
WHERE (now() - pg_stat_activity.query_start) > interval '5 seconds';

-- EXPLAIN ANALYZE para entender el plan de ejecución
EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)
SELECT u.*, COUNT(o.id) as order_count
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.is_active = true
GROUP BY u.id;

-- Buscar: "Seq Scan" en tablas grandes → necesita índice
-- Buscar: "Hash Join" con muchas filas → puede ser lento
-- Buscar: "Actual Rows" muy diferente de "Estimated Rows" → estadísticas desactualizadas
-- Si "Actual Rows" >>> "Estimated Rows": ANALYZE <table>; 

-- pg_stat_statements para queries lentas históricas
SELECT query, calls, mean_exec_time, total_exec_time
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;
```

---

## 📚 Referencias / References
- [Chrome DevTools Documentation](https://developer.chrome.com/docs/devtools/)
- [Node.js Debugging Guide](https://nodejs.org/en/docs/guides/debugging-getting-started)
- [Clinic.js](https://clinicjs.org/)
- [Sentry for Node.js](https://docs.sentry.io/platforms/node/)
