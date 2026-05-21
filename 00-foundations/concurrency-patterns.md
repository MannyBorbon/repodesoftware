# Concurrency Patterns / Patrones de Concurrencia

## 📌 Reglas para IA / AI Rules
- **Race conditions son bugs silenciosos** — no producen excepciones, producen resultados incorrectos intermitentes
- **Inmutabilidad elimina la mayoría de los problemas de concurrencia** — los datos que no cambian no necesitan locks
- **Promise.all para paralelismo, await para secuencia** — no usar await en un loop si las operaciones son independientes
- **Los mutex/locks deben ser lo más granulares posible** — un lock grande reduce la concurrencia; deadlocks ocurren cuando A espera a B y B espera a A

---

## 📖 Modelos de Concurrencia

```
THREAD-BASED (Java, C#, C++):
  Múltiples threads comparten memoria
  Sincronización: mutex, semaphores, monitors
  Problemas: race conditions, deadlocks, memory visibility
  Escalabilidad: limitada por el costo de OS threads (~1MB stack cada uno)

EVENT LOOP (Node.js, Python asyncio, JavaScript):
  Un solo thread, I/O no bloqueante
  "Concurrencia" sin paralelismo real (a menos que uses Worker Threads)
  El event loop nunca se debe bloquear
  Escalabilidad: muy alta para I/O-bound; mala para CPU-bound

GOROUTINES (Go):
  Threads muy ligeras (~2KB stack, crece dinámicamente)
  Comunicación via channels (CSP: Communicating Sequential Processes)
  El runtime Go multiplexa goroutines en OS threads
  Escalabilidad: millones de goroutines concurrentes

ACTOR MODEL (Erlang/Elixir, Akka):
  Cada actor es una unidad de computación con estado aislado
  Comunicación solo por mensajes (no shared memory)
  Tolerante a fallos: actores pueden morir y ser supervisados
  Escalabilidad: millones de actores; distribuido por diseño

ASYNC/AWAIT (JavaScript, Python, Rust, C#):
  Sintaxis sobre event loop o futures
  "Cooperative multitasking" — el programador decide cuándo ceder el control
  Ventaja: código asíncrono que se lee como síncrono
```

---

## 📖 JavaScript/Node.js — Event Loop y Async Patterns

```typescript
// ❌ await en loop secuencial (lento — espera uno por uno)
async function fetchUsersSequential(ids: string[]): Promise<User[]> {
  const users: User[] = [];
  for (const id of ids) {
    users.push(await fetchUser(id)); // Espera a que termine antes del siguiente
  }
  return users;
  // 10 users × 100ms = 1000ms total
}

// ✅ Promise.all — paralelismo real (lanza todos al mismo tiempo)
async function fetchUsersParallel(ids: string[]): Promise<User[]> {
  return Promise.all(ids.map(id => fetchUser(id)));
  // 10 users × 100ms = ~100ms total (limitado por el más lento)
}

// ✅ Con control de concurrencia (cuando el servidor limita las requests)
async function fetchUsersWithLimit(ids: string[], concurrency = 5): Promise<User[]> {
  const results: User[] = [];
  
  // Procesar en batches de N
  for (let i = 0; i < ids.length; i += concurrency) {
    const batch = ids.slice(i, i + concurrency);
    const batchResults = await Promise.all(batch.map(id => fetchUser(id)));
    results.push(...batchResults);
  }
  
  return results;
}

// ✅ Promise.allSettled — cuando quieres TODOS los resultados aunque algunos fallen
async function fetchUsersResilient(ids: string[]): Promise<(User | null)[]> {
  const results = await Promise.allSettled(ids.map(id => fetchUser(id)));
  return results.map(result => {
    if (result.status === 'fulfilled') return result.value;
    logger.error({ error: result.reason }, 'Failed to fetch user');
    return null;
  });
}

// ✅ Promise.race — timeout pattern
async function fetchWithTimeout<T>(
  fn: () => Promise<T>,
  timeoutMs: number
): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error(`Timeout after ${timeoutMs}ms`)), timeoutMs)
  );
  return Promise.race([fn(), timeoutPromise]);
}

// Worker Threads — CPU-bound work (no bloquea el event loop)
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';

// main.ts
async function computeInWorker(data: number[]): Promise<number> {
  return new Promise((resolve, reject) => {
    const worker = new Worker('./heavy-computation.js', { workerData: data });
    worker.on('message', resolve);
    worker.on('error', reject);
    worker.on('exit', code => {
      if (code !== 0) reject(new Error(`Worker exited with code ${code}`));
    });
  });
}

// heavy-computation.js (corre en worker thread)
if (!isMainThread) {
  const data = workerData as number[];
  const result = data.reduce((sum, n) => sum + n, 0); // CPU intensivo
  parentPort!.postMessage(result);
}
```

---

## 📖 Go — Goroutines y Channels

```go
// Goroutines: lightweight threads
package main

import (
    "fmt"
    "sync"
    "time"
)

// Worker pool pattern — limitar concurrencia
func processItems(items []Item, workers int) []Result {
    jobs := make(chan Item, len(items))
    results := make(chan Result, len(items))
    
    // Lanzar N workers
    var wg sync.WaitGroup
    for i := 0; i < workers; i++ {
        wg.Add(1)
        go func() {
            defer wg.Done()
            for item := range jobs {
                result := processItem(item)
                results <- result
            }
        }()
    }
    
    // Enviar trabajo
    for _, item := range items {
        jobs <- item
    }
    close(jobs) // Señalizar que no hay más trabajo
    
    // Cerrar results cuando todos los workers terminen
    go func() {
        wg.Wait()
        close(results)
    }()
    
    // Recolectar resultados
    var allResults []Result
    for result := range results {
        allResults = append(allResults, result)
    }
    return allResults
}

// Select — multiplexar múltiples channels con timeout
func fetchWithTimeout(id string, timeout time.Duration) (User, error) {
    resultCh := make(chan User, 1)
    errCh := make(chan error, 1)
    
    go func() {
        user, err := fetchUser(id)
        if err != nil {
            errCh <- err
        } else {
            resultCh <- user
        }
    }()
    
    select {
    case user := <-resultCh:
        return user, nil
    case err := <-errCh:
        return User{}, err
    case <-time.After(timeout):
        return User{}, fmt.Errorf("timeout fetching user %s", id)
    }
}

// Mutex para shared state cuando channels no son apropiados
type SafeCounter struct {
    mu sync.RWMutex
    counts map[string]int
}

func (c *SafeCounter) Increment(key string) {
    c.mu.Lock()
    defer c.mu.Unlock()
    c.counts[key]++
}

func (c *SafeCounter) Get(key string) int {
    c.mu.RLock()  // Read lock — permite múltiples lectores concurrentes
    defer c.mu.RUnlock()
    return c.counts[key]
}
```

---

## 📖 Race Conditions — Detección y Prevención

```typescript
// Race condition clásica: check-then-act
// ❌ Vulnerable: dos requests pueden pasar el check antes de que alguno actualice
async function deductBalance(userId: string, amount: number): Promise<void> {
  const user = await userRepo.findById(userId);
  if (user.balance < amount) throw new Error('Insufficient funds');
  
  // PELIGRO: otro request puede ejecutar hasta aquí simultáneamente
  // Si user.balance = 100 y hay dos deductions de 100 concurrentes:
  // Ambas pasan el check (100 >= 100), ambas deducen → balance = -100
  
  await userRepo.update(userId, { balance: user.balance - amount });
}

// ✅ Solución 1: Operación atómica en BD (optimistic locking)
async function deductBalanceSafe(userId: string, amount: number): Promise<void> {
  const result = await db.$executeRaw`
    UPDATE users
    SET balance = balance - ${amount}
    WHERE id = ${userId}::uuid
      AND balance >= ${amount}
    RETURNING id
  `;
  
  if (result.length === 0) {
    throw new Error('Insufficient funds or user not found');
  }
}

// ✅ Solución 2: Database-level locking (SELECT FOR UPDATE)
async function deductBalanceWithLock(userId: string, amount: number): Promise<void> {
  await db.$transaction(async (tx) => {
    const [user] = await tx.$queryRaw<User[]>`
      SELECT id, balance FROM users
      WHERE id = ${userId}::uuid
      FOR UPDATE  -- ← Lock row until transaction commits
    `;
    
    if (!user || user.balance < amount) throw new Error('Insufficient funds');
    
    await tx.$executeRaw`
      UPDATE users SET balance = balance - ${amount} WHERE id = ${userId}::uuid
    `;
  });
}

// ✅ Solución 3: Distributed lock con Redis (para múltiples instancias)
async function deductBalanceDistributed(userId: string, amount: number): Promise<void> {
  const lockKey = `lock:user:${userId}`;
  const lockValue = generateId();
  
  // Obtener lock (SET NX EX = Set if Not eXists with EXpiry)
  const acquired = await redis.set(lockKey, lockValue, 'NX', 'EX', 10); // 10s max
  if (!acquired) throw new Error('Could not acquire lock — retry');
  
  try {
    await deductBalance(userId, amount);
  } finally {
    // Liberar lock solo si soy el dueño (evitar liberar el lock de otro)
    const luaScript = `
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("del", KEYS[1])
      else return 0 end
    `;
    await redis.eval(luaScript, 1, lockKey, lockValue);
  }
}
```

---

## 📚 Referencias / References
- [The Art of Multiprocessor Programming — Herlihy & Shavit](https://dl.acm.org/doi/book/10.5555/2385452)
- [Java Concurrency in Practice — Brian Goetz](https://jcip.net/)
- [Go Concurrency Patterns — Google I/O](https://go.dev/talks/2012/concurrency.slide)
- [Node.js Worker Threads](https://nodejs.org/en/docs/guides/worker-threads-with-azure)
- [Erlang/OTP — Actor Model](https://www.erlang.org/)
