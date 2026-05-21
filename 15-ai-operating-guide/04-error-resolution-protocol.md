# Protocolo de Resolución de Errores / Error Resolution Protocol

> Qué hacer EXACTAMENTE cuando aparece un error. Paso a paso, sin saltar etapas.

---

## 🚦 El Protocolo en 6 Pasos

```
PASO 1: STOP — No hagas nada todavía
PASO 2: LEE el error completo
PASO 3: REPRODUCE el error
PASO 4: IDENTIFICA la causa raíz
PASO 5: APLICA el fix y VERIFICA
PASO 6: CONFIRMA que no rompiste nada más
```

---

## PASO 1: STOP — No Reacciones de Inmediato

```
NUNCA hagas esto:
  Error aparece → cambias el primer código que ves → error cambia → cambias más código
  → 20 cambios después, no sabes qué estás haciendo

SIEMPRE:
  Error aparece → respira → LEE antes de tocar nada

Tiempo mínimo de análisis antes de tocar código:
  Error simple (typo, import faltante):  30 segundos de análisis
  Error lógico (output incorrecto):      2-3 minutos de análisis
  Error intermitente (race condition):   5+ minutos de análisis y teorías
  Error de arquitectura:                 Replantear el diseño completo
```

---

## PASO 2: LEE el Error Completo

```
La mayoría de los errores se resuelven leyendo EL MENSAJE COMPLETO.

Errores de los que solo se lee la primera línea:
  ❌ "TypeError: Cannot read properties of undefined"
  ✅ La línea que importa: "at OrderService.createOrder (order.service.ts:87:23)"
     → El error está en la LÍNEA 87 del archivo order.service.ts

Cómo leer un stack trace:
  1. Leer el TIPO del error (TypeError, ReferenceError, SyntaxError, etc.)
  2. Leer el MENSAJE del error (qué cosa específica falló)
  3. Leer el STACK TRACE de arriba hacia abajo, ignorando node_modules
     → La primera línea de TU código es donde ocurrió el error real
  4. Leer los DATOS de contexto (si los hay: valores de variables, request body, etc.)
```

### Plantilla de análisis de error
```markdown
## Análisis del Error

**Error type:** TypeError
**Message:** Cannot read properties of undefined (reading 'userId')
**Location:** auth.middleware.ts:34:28
**Stack trace relevant lines:**
  - auth.middleware.ts:34 → at verifyToken
  - orders.controller.ts:12 → at createOrder
  - app.ts:45 → at handler

**Lo que el código hace en esa línea:**
  `const userId = decoded.userId;` — decoded es undefined

**Por qué decoded es undefined:**
  jwt.verify() lanzó una excepción pero está siendo silenciada por un catch vacío en la línea 28

**Fix:**
  Propagar el error del jwt.verify() en lugar de silenciarlo
```

---

## PASO 3: REPRODUCE el Error

```
Un error que no puedes reproducir no puedes resolver.

Para reproducir:
  1. ¿En qué condiciones exactas ocurre? (qué input, qué estado, qué usuario)
  2. ¿Ocurre siempre o solo a veces? (si es intermitente, ver sección de race conditions)
  3. ¿Cuándo empezó? (¿después de qué cambio?)
```

```bash
# Para errores de servidor: revisar los logs en el momento del error
# Buscar el request que causó el error por requestId
grep "requestId: req_abc123" application.log

# Para errores de frontend: reproducir en el browser
# 1. Abrir DevTools → Console
# 2. Replicar exactamente los pasos que causaron el error
# 3. Revisar Network tab para ver qué respuesta llegó del servidor

# Para errores intermitentes: agregar más logging temporalmente
logger.debug({ input, state, config }, 'Before potentially failing operation');
```

---

## PASO 4: IDENTIFICA la Causa Raíz (Root Cause Analysis)

```
La causa raíz es el ORIGEN del problema, no el síntoma.

Técnica de los "5 Whys":
  Error: "La orden no se guardó"
  ¿Por qué? → Hubo un error de BD
  ¿Por qué? → La query falló
  ¿Por qué? → El campo 'userId' es NULL
  ¿Por qué? → El middleware de auth no está asignando req.user
  ¿Por qué? → El token JWT tiene estructura diferente en staging y producción
  
  CAUSA RAÍZ: diferencia en el payload del JWT entre ambientes
  FIX REAL: normalizar el payload del JWT, no "agregar ?? ''" en la query
```

```typescript
// Síntoma: la query falla
// ❌ Fix del síntoma (no resuelve nada, oculta el problema)
await db.createOrder({
  userId: req.user?.id ?? 'unknown',  // ← ocultar null con 'unknown' no es un fix
  ...orderData
});

// ✅ Fix de la causa raíz
// En el middleware de auth:
function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.slice(7);
  if (!token) return res.status(401).json({ error: { code: 'NO_TOKEN' } });
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    
    // Validar que el payload tiene la estructura esperada
    if (!decoded.sub || !decoded.role) {
      throw new Error(`Invalid JWT payload structure: ${JSON.stringify(decoded)}`);
    }
    
    req.user = { id: decoded.sub, role: decoded.role };
    next();
  } catch (err) {
    logger.warn({ err }, 'JWT verification failed');
    return res.status(401).json({ error: { code: 'INVALID_TOKEN' } });
  }
}
```

---

## PASO 5: APLICA el Fix y VERIFICA

```
Un fix no está completo hasta que lo verificas.

Tipos de verificación (en orden de rigor):

NIVEL 1 — Verificación mental:
  Traza el flujo de datos con el fix aplicado
  ¿El error que identificaste ya no puede ocurrir?
  ¿El fix introduce nuevos edge cases?

NIVEL 2 — Test manual:
  Ejecuta el caso que causaba el error
  Confirma que el error desaparece
  Prueba el happy path (que sigue funcionando lo que funcionaba antes)

NIVEL 3 — Test automatizado:
  Agrega un test que hubiera detectado este error antes
  Ejecuta el test suite completo
  Confirma que todos los tests pasan

NIVEL 4 — Revisión de code review:
  Otro desarrollador (o la IA misma releyendo con ojos frescos)
  revisa si el fix es correcto y completo
```

---

## PASO 6: CONFIRMA que No Rompiste Nada Más

```
La regla de "arreglar A y romper B" es el error más costoso.

Checklist post-fix:
  [ ] ¿El fix solo toca el área que causaba el error?
  [ ] Si modifiqué una función shared, ¿revisé todos sus callers?
  [ ] Si modifiqué un tipo/interface, ¿están todos los usos actualizados?
  [ ] Si modifiqué la BD (schema, índices), ¿las queries siguen funcionando?
  [ ] Si cambié una API response, ¿los clientes siguen pudiendo parsearla?
  [ ] Los tests pasan (no solo el nuevo test del error)
```

---

## Árbol de Decisión para Tipos de Error

```
¿El error es un SYNTAX ERROR (SyntaxError, ParseError)?
  → Ir a la línea exacta indicada
  → Verificar: paréntesis desbalanceados, comas faltantes, comillas sin cerrar
  → Fix: corregir la sintaxis

¿El error es un TYPE ERROR (TypeError, AttributeError, NullPointerException)?
  → Encontrar qué valor es null/undefined
  → Entender por qué es null/undefined en ese momento
  → Fix: validación previa, tipo correcto, valor por defecto apropiado

¿El error es un RUNTIME ERROR (network, DB, filesystem)?
  → ¿El servicio externo está disponible?
  → ¿Las credenciales son correctas?
  → ¿El timeout es apropiado?
  → Fix: manejo de error defensivo, retry, fallback

¿El error es un LOGIC ERROR (output incorrecto, comportamiento inesperado)?
  → Trazar el flujo de datos paso a paso
  → Agregar logging temporario para ver valores intermedios
  → Fix: corregir la lógica, no forzar el output esperado

¿El error es INTERMITENTE (race condition, timing)?
  → Revisar acceso concurrente a recursos compartidos
  → Revisar timing de operaciones asíncronas
  → Fix: locks, atomic operations, idempotencia

¿El error ocurre solo en PRODUCCIÓN (no en desarrollo)?
  → Diferencias de configuración (env vars, secrets)
  → Diferencias de datos (datos reales vs. datos de prueba)
  → Diferencias de carga (un único usuario vs. miles)
  → Fix: verificar que staging es idéntico a producción en config
```

---

## Cuándo Pedir Ayuda / Escalar

```
Escalar a un humano o replantar desde cero cuando:

  1. El mismo error persiste después de 3 fixes diferentes
     → Tu modelo mental del problema está incorrecto
     → Necesitas fresh eyes o replantear desde el principio

  2. El fix requiere cambios en más de 5 archivos no relacionados
     → El diseño arquitectónico está fallando, no el código específico

  3. No puedes reproducir el error localmente
     → Necesitas acceso al ambiente donde ocurre, o más logging

  4. El error ocurre de forma no determinística con la misma input
     → Race condition o problema de estado global; diagnóstico especializado

  5. El stack trace apunta a código de terceros (node_modules, librería)
     → Verificar que la versión de la dependencia es correcta
     → Buscar el issue en el GitHub de la librería
     → Considerar downgrade o workaround

Mensaje correcto para escalar:
  "Encontré el error: [tipo]. Ocurre en [archivo:línea] cuando [condición].
   Intenté [fix 1], [fix 2] y [fix 3], pero el error persiste porque [razón].
   Necesito [información específica que falta]."
```
