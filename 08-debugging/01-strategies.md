# Debugging Strategies / Estrategias de Debugging

## 📌 Reglas para IA / AI Rules
- **Reproduce el bug primero** — si no puedes reproducirlo, no puedes saber si lo arreglaste
- **Cambia una cosa a la vez** — cambios múltiples simultáneos hacen imposible saber qué funcionó
- **Verifica tus asunciones** — la mayoría de los bugs existen porque asumiste algo que era falso
- **Usa el método científico**: hipótesis → experimento → conclusión

---

## 📖 El Método Científico para Debugging

```
1. OBSERVAR
   ¿Qué comportamiento ves vs. qué esperabas?
   ¿En qué entorno ocurre? ¿Es reproducible?
   ¿Cuándo empezó? ¿Qué cambió?

2. HIPÓTESIS
   "Creo que el problema es X porque Y"
   Específica y verificable — no "algo está mal con el auth"
   Sí: "Creo que el JWT no incluye el campo 'role' porque el middleware
         lo lee del campo equivocado del token"

3. EXPERIMENTO
   ¿Cómo puedo verificar esta hipótesis?
   Log específico, debugger, test mínimo reproducible
   Diseña el experimento para que refute O confirme la hipótesis

4. CONCLUSIÓN
   ¿Confirmó o refutó la hipótesis?
   Si refutó → nueva hipótesis (no insistas en la misma)
   Si confirmó → fix y verificación
```

---

## 📖 Rubber Duck Debugging

```
Explica el bug en voz alta a alguien (o a un pato de goma).

Por qué funciona:
  Al verbalizar el problema, tu cerebro activa un modo diferente
  de procesamiento. A menudo encuentras el bug mientras explicas
  el código, no después.

Proceso:
  1. "Tengo un bug donde..."
  2. "El código hace X cuando debería hacer Y..."
  3. "Aquí está el código que creí que hacía Z..."
  4. "Cuando llega a esta línea, debería... oh. Ahí está."

Variante moderna: explícaselo a un LLM (ChatGPT, Claude).
El proceso de formular la pregunta a menudo revela el bug.
```

---

## 📖 Git Bisect — Encontrar el commit que introdujo el bug

```bash
# Cuando sabes que algo funcionaba antes pero no sabes qué commit lo rompió

# 1. Iniciar bisect
git bisect start

# 2. Marcar el commit actual como "malo" (tiene el bug)
git bisect bad

# 3. Marcar el último commit conocido "bueno" (sin el bug)
git bisect good v1.2.0  # o el hash del commit

# Git hace checkout automático a mitad del rango
# 4. Probar si el bug existe en ese commit
# → Si tiene el bug:
git bisect bad
# → Si NO tiene el bug:
git bisect good

# Git sigue dividiendo hasta encontrar el primer commit malo
# Resultado: "abc1234 is the first bad commit"

# 5. Terminar bisect
git bisect reset

# Variante automatizada con un script de test
git bisect run npm test  # ejecuta el test; exit 0 = good, exit 1 = bad
```

---

## 📖 Divide y Conquista (Binary Search para Bugs)

```
Cuando tienes un problema en un sistema grande:

1. Divide el sistema por la mitad
   ¿El bug ocurre antes o después de este punto?

2. Elimina la mitad donde no está el bug

3. Repite con la mitad restante

Ejemplo — bug en un pipeline de transformación de datos:
  Input → [Step1] → [Step2] → [Step3] → [Step4] → Output (incorrecto)
  
  Agrega log en Step2: ¿el output de Step2 es correcto?
  Si sí: el bug está en Step3 o Step4
  Si no: el bug está en Step1 o Step2
  
  Continúa dividiendo...
```

---

## 📖 Debugging por Categoría de Bug

### Bugs de estado
```typescript
// Síntoma: comportamiento inconsistente, funciona a veces
// Causa: estado mutable compartido, race conditions

// Estrategia de debugging:
// 1. ¿Qué estado cambia antes del bug?
// 2. ¿Hay múltiples threads/requests modificando el mismo estado?

// Agregar logs de estado en los puntos de transición
class OrderStateMachine {
  private transition(from: Status, to: Status, reason: string): void {
    logger.debug({ orderId: this.id, from, to, reason }, 'Order state transition');
    // ... verificar que from === this.status
    if (this.status !== from) {
      logger.error({ 
        orderId: this.id, 
        expected: from, 
        actual: this.status, 
        attemptedTransition: to 
      }, 'Invalid state transition — concurrent modification?');
    }
  }
}
```

### Bugs de tipos y null
```typescript
// Síntoma: TypeError, Cannot read property X of undefined
// Estrategia: trazar de dónde vienen los datos

// ❌ Cadena de optional chaining sin debugging
const price = order?.items?.[0]?.variant?.price?.amount;

// ✅ Con logging para diagnosticar cuál es null
const item = order?.items?.[0];
if (!item) { logger.warn({ orderId: order?.id }, 'Order has no items'); return; }
const variant = item?.variant;
if (!variant) { logger.warn({ itemId: item.id }, 'Item has no variant'); return; }
const price = variant.price?.amount;
```

### Bugs de async/await
```typescript
// Síntoma: datos que llegan vacíos, race conditions

// ❌ Fire-and-forget sin await
updateUserCache(userId);      // ← no esperado
const user = await getUser(userId); // puede ser stale

// ✅ Debugging de async
async function debugAsyncIssue() {
  console.time('getUserById');
  const user = await getUserById(id);
  console.timeEnd('getUserById');
  
  console.time('getUserOrders');
  const orders = await getUserOrders(id); // ¿necesita ser await? ¿falla silenciosamente?
  console.timeEnd('getUserOrders');
}
```

### Bugs de memoria
```typescript
// Síntoma: el proceso crece sin parar, eventual OOM
// Estrategia: buscar referencias que impiden garbage collection

// Causas comunes:
// 1. Event listeners no removidos
eventEmitter.on('data', processData); // ← se agrega en cada request
// Fix: removeListener al final, o usar once()

// 2. Closures que capturan objetos grandes
const cache = new Map();
function processLargeData(data: Buffer) {
  const processed = transform(data);
  cache.set(key, () => processed); // ← closure mantiene 'processed' en memoria
}

// 3. Timers sin limpiar
const interval = setInterval(pollDatabase, 1000);
// Sin: clearInterval(interval)
```

---

## 📖 Checklist de Debugging

```
Antes de escribir una sola línea de fix:

[ ] ¿Puedo reproducir el bug de forma consistente?
[ ] ¿Tengo el caso mínimo de reproducción?
[ ] ¿Sé exactamente qué línea causa el problema?
[ ] ¿Entiendo POR QUÉ esa línea causa el problema?
[ ] ¿He verificado mis asunciones con evidencia (logs, debugger)?
[ ] ¿El fix propuesto aborda la causa raíz, no el síntoma?
[ ] ¿Hay un test que fallará si el bug regresa?
```

---

## 📚 Referencias / References
- [How to Debug — Julia Evans](https://jvns.ca/debugging-zine.pdf)
- [Debugging: The 9 Indispensable Rules — David Agans](https://debuggingrules.com/)
- [Git Bisect Documentation](https://git-scm.com/docs/git-bisect)
