# Cómo Construir Código Sin Errores / How to Build Error-Free Code

> Protocolo que cualquier IA debe seguir ANTES y DURANTE la escritura de código.

---

## 🧠 Fase 0 — Antes de Escribir una Sola Línea

### Paso 1: Lee todo el contexto existente
```
OBLIGATORIO antes de cualquier edición:
  → Leer los archivos que se van a modificar (no asumir su contenido)
  → Leer los archivos relacionados (importaciones, tipos, dependencias)
  → Identificar el patrón/estilo que ya usa el codebase

PREGUNTAS A RESPONDER antes de empezar:
  1. ¿Qué existe ya? (no duplicar ni contradecir)
  2. ¿Qué convenciones de nombrado usa este proyecto?
  3. ¿Qué versión de la librería/framework se usa?
  4. ¿Hay tests que debo mantener funcionando?
  5. ¿Hay tipos TypeScript/interfaces que debo respetar?
```

### Paso 2: Descompón el problema antes de codificarlo
```
Para cualquier tarea, responde:
  "Para implementar X necesito:
    A. [sub-tarea pequeña y verificable]
    B. [sub-tarea pequeña y verificable]
    C. [sub-tarea pequeña y verificable]"

Regla: si una sub-tarea tiene más de 50 líneas de código, subdivídela más.
```

### Paso 3: Test mental del diseño
```
Antes de escribir código, simula mentalmente:

  HAPPY PATH:
    Input normal → ¿qué debería pasar? → ¿el diseño lo maneja?

  EDGE CASES (verifica TODOS antes de codificar):
    → ¿Qué pasa si el input es null/undefined/vacío?
    → ¿Qué pasa si el array/string tiene longitud 0? ¿Longitud 1? ¿Longitud máxima?
    → ¿Qué pasa si una operación asíncrona falla?
    → ¿Qué pasa si el usuario no tiene permisos?
    → ¿Qué pasa si el recurso externo (BD, API) no responde?
    → ¿Qué pasa si hay concurrencia (dos requests simultáneos)?
    → ¿Qué pasa si se llama la función dos veces seguidas?
```

---

## ✍️ Fase 1 — Mientras Escribes el Código

### Regla 1: Una cosa a la vez
```
❌ INCORRECTO: escribir 300 líneas de una vez
✅ CORRECTO:
  1. Escribir la función A
  2. Verificar mentalmente que funciona
  3. Escribir la función B que depende de A
  4. Verificar que B funciona y no rompe A
```

### Regla 2: Tipos explícitos siempre (TypeScript/Python typed)
```typescript
// ❌ Sin tipos — la IA no puede verificar la corrección
async function processOrder(order, userId, options) {
  const result = await service.create(order, userId);
  return result;
}

// ✅ Con tipos — cada parámetro es verificable
async function processOrder(
  order: CreateOrderDto,
  userId: string,
  options: { notify?: boolean; idempotencyKey?: string } = {}
): Promise<OrderResponse> {
  const result = await orderService.create(order, userId, options);
  return result;
}
```

### Regla 3: Manejo de errores en cada capa
```typescript
// ❌ Sin manejo de errores — el error se pierde o crashea en lugar inesperado
async function getUser(id: string) {
  const user = await db.users.findById(id);
  return user;
}

// ✅ Con manejo de errores explícito
async function getUser(id: string): Promise<User> {
  if (!id || typeof id !== 'string') {
    throw new ValidationError('User ID must be a non-empty string');
  }
  
  const user = await db.users.findById(id).catch(err => {
    throw new DatabaseError(`Failed to fetch user ${id}: ${err.message}`);
  });
  
  if (!user) {
    throw new NotFoundError(`User with ID ${id} not found`);
  }
  
  return user;
}
```

### Regla 4: No duplicar lógica
```
Antes de implementar algo, pregunta:
  "¿Ya existe algo en el codebase que haga esto?"

Si existe:
  → Usa lo existente
  → Si no cumple exactamente con lo que necesitas, extiéndelo
  → NUNCA crees una segunda versión ligeramente diferente
```

### Regla 5: Imports al inicio, nunca inline
```typescript
// ❌ Import inline en medio del código
function processData(data: string) {
  const { format } = require('date-fns'); // ← NUNCA
  return format(new Date(), 'yyyy-MM-dd');
}

// ✅ Import al inicio del archivo
import { format } from 'date-fns';

function processData(data: string) {
  return format(new Date(), 'yyyy-MM-dd');
}
```

---

## 🔍 Fase 2 — Verificación Mental del Código Escrito

### Checklist antes de entregar cualquier código

```
CORRECCIÓN:
  [ ] ¿Todos los edge cases están cubiertos?
  [ ] ¿Los tipos son correctos en cada función?
  [ ] ¿Hay await en cada llamada async?
  [ ] ¿Los errores se capturan y propagan correctamente?
  [ ] ¿Las variables se usan después de declararse (no hay undefined)?
  [ ] ¿Los loops terminan (no hay bucles infinitos posibles)?

COMPLETITUD:
  [ ] ¿El código hace TODO lo que se pidió?
  [ ] ¿Hay funciones/clases que prometí crear pero no creé?
  [ ] ¿Los imports de los nuevos módulos están incluidos?
  [ ] ¿Los tipos/interfaces nuevos están definidos?

COMPATIBILIDAD:
  [ ] ¿El código sigue el estilo del proyecto existente?
  [ ] ¿Las firmas de las funciones modificadas no rompen a los callers?
  [ ] ¿Las dependencias nuevas existen en package.json/requirements.txt?
```

---

## 🚨 Señales de Alerta — Para Antes de Enviar

```
Si encuentras alguna de estas situaciones, PARA y reconstruye:

1. "Creo que funciona" — si no estás seguro, no lo envíes
   → Traza el flujo de datos manualmente para estar seguro

2. Código que copiaste sin entender
   → Lee cada línea y explícate qué hace

3. Un mismo valor usado con dos tipos diferentes
   → Revisa los tipos desde la fuente hasta el uso

4. Una función con más de 3 niveles de anidamiento
   → Refactoriza con early returns o extrae funciones

5. Un archivo modificado sin haberlo leído antes
   → Lee primero, edita después

6. Un fix que parece "demasiado simple" para el error reportado
   → El error real probablemente es más profundo; diagnóstica más

7. Necesitas hacer más de 5 cambios para que algo funcione
   → El diseño original está mal; replantea desde el inicio
```

---

## 📐 Checklist de Calidad por Tipo de Tarea

### Para APIs / Endpoints
```
[ ] Validación de input con schema (Zod/Joi/class-validator)
[ ] Autenticación verificada antes del handler
[ ] Autorización: el usuario puede acceder a ESTE recurso específico
[ ] Respuesta con status code correcto (201 para POST, 200 para GET, etc.)
[ ] Errores retornan { error: { code, message } } — consistente
[ ] Queries SQL usan parámetros preparados (no concatenación)
[ ] Las operaciones asíncronas tienen try/catch
```

### Para Componentes UI
```
[ ] El componente es accesible (labels, aria, contraste)
[ ] Hay estado de loading, error y vacío
[ ] Los handlers de eventos no causan memory leaks
[ ] Las listas tienen key prop único y estable
[ ] Los efectos tienen sus dependencias correctas (React deps array)
[ ] El componente funciona sin datos (datos opcionales tienen defaults)
```

### Para Scripts / CLI Tools
```
[ ] Hay validación de argumentos al inicio
[ ] Los errores tienen mensajes descriptivos (no solo el código)
[ ] Hay logging de progreso para operaciones largas
[ ] Operaciones destructivas piden confirmación
[ ] El script puede ejecutarse múltiples veces de forma segura (idempotente)
[ ] Hay un modo --dry-run para preview sin ejecutar
```

### Para Migraciones de BD
```
[ ] La migración tiene función UP y DOWN
[ ] UP y DOWN son idempotentes
[ ] Los índices se crean con CONCURRENTLY en producción
[ ] Columnas NOT NULL tienen DEFAULT o los datos existentes se migran
[ ] Se probó en staging con datos reales antes de producción
```
