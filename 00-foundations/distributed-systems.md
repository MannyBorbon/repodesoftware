# Distributed Systems / Sistemas Distribuidos

## 📌 Reglas para IA / AI Rules
- **Asume que todo falla** — red, discos, relojes, procesos; el código defensivo no es opcional
- **CAP theorem obliga a elegir** — en una partición de red, eliges consistencia O disponibilidad
- **Idempotencia es el contrato correcto para operaciones distribuidas** — los retries son inevitables
- **Los relojes distribuidos no son confiables** — para ordering usa Lamport clocks o vector clocks, no timestamps

---

## 📖 CAP Theorem

```
CAP Theorem (Brewer, 2000):
  En presencia de una Partición de red (P), debes elegir entre:
  
  Consistency (C):    Todos los nodos ven el mismo dato al mismo tiempo
  Availability (A):   Todo request recibe una respuesta (sin garantía de que sea la más reciente)
  Partition Tolerance (P): El sistema opera aunque haya comunicación entre nodos

  En la práctica: la partición de red SIEMPRE puede ocurrir en sistemas distribuidos
  → La elección real es CP vs. AP

  CP (Consistency + Partition Tolerance):
    → Responde con error si no puede garantizar consistencia
    → Ejemplos: HBase, Zookeeper, etcd, MongoDB (con w:majority)
    → Usar para: transacciones financieras, inventario, cualquier dato donde la
                 inconsistencia tiene consecuencias graves

  AP (Availability + Partition Tolerance):
    → Siempre responde, puede estar desactualizado temporalmente
    → Ejemplos: DynamoDB (eventual consistency), Cassandra, CouchDB, DNS
    → Usar para: perfiles de usuario, catálogos de productos, contadores aproximados,
                 feeds de actividad

PACELC (extensión de CAP):
  Even without partition (E), trade-off between Latency (L) and Consistency (C)
  → Sistemas reales siempre están eligiendo entre latencia y consistencia
```

---

## 📖 Consistencia — Niveles

```
LINEARIZABILITY (más fuerte):
  Toda operación parece ocurrir instantáneamente en algún punto entre
  su invocación y su respuesta.
  → Como si hubiera un solo servidor atómico
  → Costo: alta latencia, baja disponibilidad
  → Ejemplo: etcd, Zookeeper

SEQUENTIAL CONSISTENCY:
  El resultado de cualquier ejecución es como si las operaciones de todos
  los nodos se ejecutaran en algún orden secuencial, respetando el orden
  de cada proceso individual.
  → Más débil que linearizability

CAUSAL CONSISTENCY:
  Las operaciones causalmente relacionadas se ven en el mismo orden
  por todos los procesos. Operaciones concurrentes pueden verse en orden diferente.
  → MongoDB causal consistency sessions

EVENTUAL CONSISTENCY (más débil):
  Si no se hacen nuevas escrituras, eventualmente todos los nodos
  convergen al mismo valor.
  → DNS, DynamoDB, Cassandra (por defecto)
  → Alto performance, alta disponibilidad

READ YOUR OWN WRITES:
  Garantiza que después de una escritura, el mismo cliente ve sus cambios
  → No garantiza que otros clientes los vean
  → Sticky sessions o session tokens
```

---

## 📖 Consenso — Raft y Paxos

```
Problema del consenso:
  N nodos deben acordar un único valor, incluso si algunos nodos fallan.
  Necesario para: líder election, distributed logs, configuración distribuida

Propiedades del consenso:
  Agreement:   Todos los nodos no faltados acuerdan el mismo valor
  Validity:    El valor acordado fue propuesto por algún nodo
  Termination: Eventualmente todos los nodos no faltados deciden

Raft (más fácil de entender que Paxos):
  1. Elección de líder:
     Todos empiezan como followers. Si un follower no oye del líder
     en un timeout aleatorio, se convierte en candidate y pide votos.
     El primero con mayoría de votos se convierte en líder.
  
  2. Log replication:
     Solo el líder acepta escrituras.
     El líder replica las entradas a los followers.
     Una entrada se "commit" cuando la mayoría la confirma.
  
  3. Safety:
     Un servidor solo vota por un candidate con un log tan actualizado
     como el suyo o más → garantiza que el líder elegido tiene el log más completo.

Implementaciones de Raft:
  etcd:    Kubernetes usa etcd para su estado de cluster
  Consul:  Service discovery y KV store
  TiKV:    Base de datos distribuida

Tolerancia a fallos:
  Con 2f+1 nodos, el sistema tolera f nodos caídos
  3 nodos: tolera 1 fallo
  5 nodos: tolera 2 fallos
  7 nodos: tolera 3 fallos
```

---

## 📖 Relojes Distribuidos

```python
# El problema: cada máquina tiene su propio reloj
# Los relojes se desvían (clock drift) y pueden ir hacia atrás (NTP sync)
# No puedes usar timestamps para ordenar eventos en sistemas distribuidos

# Lamport Clocks — orden causal (no físico)
class LamportClock:
    def __init__(self):
        self.time = 0
    
    def tick(self) -> int:
        """Incrementar antes de enviar un mensaje."""
        self.time += 1
        return self.time
    
    def update(self, received_time: int) -> int:
        """Actualizar al recibir un mensaje."""
        self.time = max(self.time, received_time) + 1
        return self.time

# Uso:
# Proceso A envía mensaje con timestamp 5
# Proceso B (que tenía timestamp 3) recibe el mensaje
# Proceso B actualiza: max(3, 5) + 1 = 6

# Garantía: si A causó B, entonces clock(A) < clock(B)
# NO garantiza: clock(A) < clock(B) implica A causó B (solo causalidad en una dirección)

# Vector Clocks — causalidad completa
class VectorClock:
    def __init__(self, process_id: str, processes: list):
        self.process_id = process_id
        self.clock = {p: 0 for p in processes}
    
    def increment(self) -> dict:
        self.clock[self.process_id] += 1
        return dict(self.clock)
    
    def update(self, received_vector: dict) -> dict:
        for process, time in received_vector.items():
            self.clock[process] = max(self.clock.get(process, 0), time)
        self.clock[self.process_id] += 1
        return dict(self.clock)
    
    @staticmethod
    def happened_before(v1: dict, v2: dict) -> bool:
        """True si el evento con v1 ocurrió antes que el evento con v2."""
        return (all(v1[p] <= v2[p] for p in v1) and
                any(v1[p] < v2[p] for p in v1))

# Alternativa moderna: Hybrid Logical Clocks (HLC)
# Combina NTP time con logical clock
# Implementado en CockroachDB, YugabyteDB
```

---

## 📖 Patrones de Resiliencia

```typescript
// Circuit Breaker — evitar cascade failures
enum CircuitState { CLOSED, OPEN, HALF_OPEN }

class CircuitBreaker {
  private state = CircuitState.CLOSED;
  private failureCount = 0;
  private lastFailureTime = 0;
  
  constructor(
    private readonly failureThreshold = 5,
    private readonly timeout = 60_000,  // ms
    private readonly halfOpenRequests = 3
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      if (Date.now() - this.lastFailureTime > this.timeout) {
        this.state = CircuitState.HALF_OPEN;
      } else {
        throw new Error('Circuit breaker is OPEN — request rejected');
      }
    }
    
    try {
      const result = await fn();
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

// Bulkhead — aislar recursos para evitar que un servicio consuma todo
class Bulkhead {
  private activeRequests = 0;
  
  constructor(private readonly maxConcurrent = 20) {}
  
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.activeRequests >= this.maxConcurrent) {
      throw new Error(`Bulkhead limit reached: ${this.maxConcurrent} concurrent requests`);
    }
    
    this.activeRequests++;
    try {
      return await fn();
    } finally {
      this.activeRequests--;
    }
  }
}

// Retry con exponential backoff + jitter
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelayMs = 100
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === maxRetries) break;
      
      // Exponential backoff + jitter: evita thundering herd
      const delay = baseDelayMs * Math.pow(2, attempt) + Math.random() * 100;
      await new Promise(r => setTimeout(r, delay));
    }
  }
  
  throw lastError!;
}
```

---

## 📖 Distributed Tracing

```typescript
// OpenTelemetry — estándar para distributed tracing
import { trace, context, propagation } from '@opentelemetry/api';

const tracer = trace.getTracer('order-service', '1.0.0');

async function processOrder(orderId: string, requestHeaders: Headers): Promise<Order> {
  // Extraer contexto del request upstream (para conectar traces)
  const extractedContext = propagation.extract(context.active(), requestHeaders);
  
  return context.with(extractedContext, async () => {
    const span = tracer.startSpan('processOrder', {
      attributes: {
        'order.id': orderId,
        'service.name': 'order-service'
      }
    });
    
    try {
      // Child span para la BD
      const order = await tracer.startActiveSpan('db.findOrder', async (dbSpan) => {
        try {
          const result = await orderRepo.findById(orderId);
          dbSpan.setAttribute('db.rows_returned', result ? 1 : 0);
          return result;
        } catch (e) {
          dbSpan.recordException(e as Error);
          throw e;
        } finally {
          dbSpan.end();
        }
      });
      
      span.setStatus({ code: SpanStatusCode.OK });
      return order;
    } catch (error) {
      span.recordException(error as Error);
      span.setStatus({ code: SpanStatusCode.ERROR, message: (error as Error).message });
      throw error;
    } finally {
      span.end();
    }
  });
}
```

---

## 📚 Referencias / References
- [Designing Data-Intensive Applications — Martin Kleppmann](https://dataintensive.net/)
- [Distributed Systems — Maarten van Steen](https://www.distributed-systems.net/)
- [The Raft Consensus Algorithm — Diego Ongaro](https://raft.github.io/)
- [Fallacies of Distributed Computing](https://en.wikipedia.org/wiki/Fallacies_of_distributed_computing)
- [CAP Theorem — Brewer's Conjecture](https://dl.acm.org/doi/10.1145/343477.343502)
