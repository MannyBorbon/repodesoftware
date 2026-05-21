# Anti-Loop Strategies / Estrategias para Evitar Loops de Corrección

> Cómo detectar que estás en un loop, cómo salir, y cómo nunca entrar en uno.

---

## 🔄 Qué es un Loop de Corrección

```
Un loop de corrección ocurre cuando:
  1. Aparece error A
  2. Aplicas fix → ahora aparece error B
  3. Aplicas fix → ahora aparece error C (o regresa error A)
  4. Aplicas fix → error D...
  
Y después de 5+ cambios, el sistema no funciona mejor que al principio.

Señales de que estás en un loop:
  → Llevas más de 3 intentos de fix para el mismo problema conceptual
  → Cada fix introduce un nuevo error inesperado
  → Los archivos que modificas se alejan cada vez más del problema original
  → Tienes cambios no relacionados acumulados en múltiples archivos
  → La solución se vuelve más compleja con cada iteración
```

---

## 🛑 Regla de los 3 Intentos

```
PRIMER intento de fix:
  → Aplica el fix más directo para la causa raíz identificada
  → Verifica mentalmente que resuelve el problema específico

SEGUNDO intento (si el primero no funcionó):
  → PARA completamente
  → Releer el error COMPLETO otra vez (puede haber malentendido)
  → ¿La causa raíz que identificaste era la correcta?
  → Aplica un fix diferente, no una variación del primero

TERCER intento (si el segundo tampoco):
  → RESET TOTAL: revierte TODOS los cambios del loop
  → Analiza el problema desde cero sin asumir nada
  → Lee el código relevante como si fuera la primera vez
  → Si eres una IA, admite incertidumbre: "No entiendo por qué esto falla"

DESPUÉS del tercer intento fallido:
  → El problema requiere información adicional o un enfoque completamente diferente
  → No hacer más cambios hasta tener claridad
```

---

## 🔍 Cómo Detectar Que Estás en un Loop

### Señal 1: El error cambia de mensaje pero la naturaleza es la misma
```
Loop de tipos:
  Intento 1: "TypeError: user is undefined"
  Intento 2: "TypeError: user.id is null"
  Intento 3: "Cannot read property 'name' of null"

→ No es un fix diferente cada vez. Es el mismo problema de null safety
   en diferentes capas. Fix real: resolver por qué user nunca tiene valor.
```

### Señal 2: Los archivos modificados se alejan del error original
```
Loop de propagación:
  Error en: order.service.ts línea 45
  Fix 1: modificas order.service.ts ✓ (correcto)
  Fix 2: ahora modificas user.repository.ts (¿por qué?)
  Fix 3: ahora modificas auth.middleware.ts (¿por qué?)
  Fix 4: ahora modificas app.ts (¿por qué?)

→ Si te alejaste del archivo original, estás siguiendo síntomas
   en lugar de la causa raíz.
```

### Señal 3: Cada fix introduce un nuevo import o dependencia
```
Loop de dependencias:
  Fix 1: agregar librería X para resolver el problema
  Fix 2: X no funciona, agregar Y en su lugar
  Fix 3: Y requiere Z para funcionar
  Fix 4: Z tiene conflicto con W que ya existía

→ El problema no requiere nuevas dependencias. Volver a la solución simple.
```

---

## 🔧 Cómo Salir de un Loop

### Paso 1: Revertir todo y empezar limpio
```bash
# Git: descartar todos los cambios no committeados
git diff --stat  # ver qué cambió

# Opción A: revertir todos los cambios en el working directory
git checkout -- .

# Opción B: revertir archivos específicos
git checkout -- src/services/order.service.ts

# Opción C: si ya commiteaste algunos cambios del loop
git log --oneline -10  # ver los commits recientes
git revert HEAD~3..HEAD  # revertir los últimos 3 commits
```

### Paso 2: Aislar el problema mínimo
```typescript
// En lugar de debuggear el sistema completo, crea un test mínimo:

// Test aislado que reproduce exactamente el error
async function diagnoseIssue() {
  // Simular exactamente las condiciones del error
  const mockUser = { id: '123', role: 'user' };
  const mockOrder = { items: [{ productId: 'p1', qty: 1 }], userId: mockUser.id };
  
  try {
    const result = await orderService.create(mockOrder);
    console.log('SUCCESS:', result);
  } catch (error) {
    console.error('ERROR:', {
      type: error.constructor.name,
      message: error.message,
      stack: error.stack,
    });
  }
}

// Ejecutar el test aislado ANTES de tocar el código de producción
// Esto confirma tu hipótesis de la causa raíz
```

### Paso 3: Pregunta de diagnóstico fundamental
```
Antes de volver a tocar código, responde estas 3 preguntas por escrito:

  1. "El error exacto es: [mensaje, archivo, línea]"
  2. "El error ocurre porque: [causa raíz — explicado en una oración sin tecnicismos]"
  3. "El fix es: [qué cambio específico de una oración va a resolverlo]"

Si no puedes responder la pregunta 2 en una oración clara, NO tienes la causa raíz aún.
Más debugging antes de cualquier fix.
```

---

## 🚫 Anti-Patrones que Generan Loops

### Anti-patrón 1: Fix defensivo sin causa
```typescript
// ❌ Agregar null checks sin entender por qué algo es null
function getOrderTotal(order: Order | undefined | null) {
  if (!order) return 0;
  if (!order.items) return 0;
  if (!order.items.length) return 0;
  if (!order.items[0]) return 0;
  // ... más checks defensivos que ocultan el problema real
  
  return order.items.reduce((sum, item) => {
    if (!item) return sum;  // ← ¿por qué habría un item null?
    if (!item.price) return sum;  // ← ¿por qué no habría precio?
    return sum + (item.price ?? 0) * (item.quantity ?? 0);
  }, 0);
}

// ✅ Entender por qué llegó aquí con datos inválidos y arreglarlo en la fuente
// Si order puede ser undefined, la función no debería recibir undefined
// Si items puede tener nulls, el problema está en la creación de la orden
```

### Anti-patrón 2: Workaround en lugar de fix
```typescript
// ❌ Workaround: tratar el síntoma
// "La función devuelve undefined a veces, así que agrego ?? ''"
const userId = getUserId() ?? 'default-user';  // ← 'default-user' es un dato inválido

// ✅ Fix: entender por qué getUserId() devuelve undefined y arreglarlo
function getUserId(): string {
  const user = authContext.getUser();
  if (!user) throw new UnauthorizedError('No user in context');
  return user.id;
}
```

### Anti-patrón 3: Cambiar múltiples cosas a la vez
```
❌ "El error puede ser A, B o C, así que cambio todo de una vez"
   → Si el error desaparece, no sabes cuál fue la causa real
   → Si el error cambia, no sabes qué cambio lo afectó

✅ "El error probablemente es A. Cambio solo A, verifico. Si no era A, cambio solo B."
   → Un cambio a la vez = causa identificada con certeza
```

### Anti-patrón 4: Confiar en la memoria en lugar de releer el código
```
❌ "Creo que la función X hace Y, así que..."
   → "Creo" introduce suposiciones incorrectas

✅ Leer la función X antes de asumir qué hace
   → El código es la fuente de verdad, no el recuerdo
```

---

## 🧪 Técnica del "Minimum Reproducible Example"

```
Cuando no puedes identificar la causa raíz, construye el ejemplo mínimo:

1. Crea un archivo nuevo: debug-issue.ts
2. Reproduce el error con el mínimo código posible
3. Elimina todo lo que no sea necesario para reproducir el error
4. El ejemplo mínimo revela la causa real (sin el ruido del sistema completo)

Ejemplo:
  Error: "getUserOrders() retorna vacío para el usuario X"
  
  Mínimo ejemplo:
  const user = { id: 'usr_problem_user' };
  const orders = await db.raw(`
    SELECT * FROM orders WHERE user_id = '${user.id}'
  `);
  console.log('count:', orders.length);
  console.log('query:', `SELECT * FROM orders WHERE user_id = '${user.id}'`);
  
  Resultado: la query retorna 5 filas.
  → El problema no está en la query, está en cómo getUserOrders() la construye.
  → Diagnóstico más rápido que revisando toda la cadena de llamadas.
```

---

## ✅ Loop Prevention Checklist

```
Antes de cada fix, verifica:

[ ] ¿Puedo explicar la causa raíz en una oración?
[ ] ¿Este fix cambia SOLO lo relacionado con esa causa?
[ ] ¿Tengo un test/verificación que va a confirmar el fix?
[ ] ¿Es este el primer, segundo o tercer intento? (si es tercero: RESET)
[ ] ¿Los cambios están contenidos en ≤ 3 archivos relacionados?
[ ] ¿El fix simplifica o complica el código? (los buenos fixes simplifican)
```
