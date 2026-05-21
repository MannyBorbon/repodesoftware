# Task Decomposition / Descomposición de Tareas

> Cómo dividir tareas grandes cuando hay límite de tokens, contexto o tiempo.
> Cómo llegar a los mismos resultados de calidad sin importar el tamaño de la tarea.

---

## 🧩 Por Qué Descomponer las Tareas

```
Los límites que obligan a descomponer:

  LÍMITE DE TOKENS / CONTEXTO:
    → Un modelo tiene un context window finito (~200K tokens para Claude Sonnet)
    → Un proyecto grande tiene millones de tokens
    → Solución: trabajar en secciones, mantener contexto relevante

  LÍMITE DE COMPLEJIDAD:
    → Una tarea con más de 5 partes interdependientes es propensa a errores
    → Si tratas de hacer todo de una vez, el riesgo de inconsistencia aumenta
    → Solución: dividir en unidades verificables independientemente

  LÍMITE DE TIEMPO:
    → Una tarea grande no entregada no tiene valor
    → Un incremento funcional pequeño tiene valor inmediato
    → Solución: entregar en incrementos funcionales completos

  LÍMITE DE INCERTIDUMBRE:
    → Al inicio de una tarea compleja, no conoces todos los detalles
    → Intentar planear todo de antemano produce un plan incorrecto
    → Solución: iterar con feedback en cada etapa
```

---

## 📐 El Marco de Descomposición

### Nivel 1: Identificar los Entregables Independientes

```
Para cualquier tarea grande, identifica las partes que:
  A) Tienen valor por sí solas (son funcionales sin el resto)
  B) Pueden verificarse de forma independiente
  C) Tienen dependencias claras entre sí

Ejemplo: "Construir un sistema de e-commerce"

  Entregables independientes:
    1. Sistema de autenticación (login, registro, JWT)     → funcional solo
    2. Catálogo de productos (CRUD de productos)           → funcional solo
    3. Carrito de compras (add/remove/total)               → necesita (2)
    4. Sistema de pagos (checkout, Stripe)                 → necesita (3)
    5. Sistema de órdenes (historial, status)              → necesita (4)
    6. Notificaciones (email de confirmación)              → necesita (5)

  Orden correcto: 1 → 2 → 3 → 4 → 5 → 6
```

### Nivel 2: Definir el Tamaño Correcto de Cada Tarea

```
Una tarea bien dimensionada:
  → Puede completarse en UNA sesión de trabajo
  → Produce un resultado verificable
  → Cabe en el context window sin sacrificar calidad
  → Si falla, el rollback es simple

Métricas de tamaño:
  PEQUEÑA:  1-2 archivos nuevos, < 100 líneas de código total
  MEDIANA:  2-5 archivos, 100-300 líneas
  GRANDE:   5-10 archivos, 300-500 líneas → considerar dividir
  MUY GRANDE: > 10 archivos → SIEMPRE dividir

Si una tarea es "MUY GRANDE":
  → Dividirla en 2-3 tareas MEDIANAS
  → Cada tarea mediana debe tener sentido sola
  → Documentar las interfaces entre tareas antes de empezar
```

---

## 🗺️ Protocolo de Descomposición — Paso a Paso

### Paso 1: El mapa completo (antes de empezar)
```markdown
## Tarea: [Nombre de la tarea grande]

### Objetivo final:
[Una oración que describe el resultado completo]

### Entregables en orden:

**Fase 1: [Nombre]** ← Empezar aquí
  - Archivos a crear: [lista]
  - Archivos a modificar: [lista]
  - Resultado verificable: [qué puedo probar cuando termina]
  - Dependencias: ninguna (o: Fase X)

**Fase 2: [Nombre]**
  - Archivos a crear: [lista]
  - Resultado verificable: [qué puedo probar]
  - Dependencias: Fase 1

**Fase 3: [Nombre]**
  ...

### Interfaces entre fases:
  Fase 1 → Fase 2: [qué tipos/APIs/contratos define Fase 1 que usa Fase 2]
  Fase 2 → Fase 3: [...]
```

### Paso 2: Ejecutar una fase a la vez
```
Para cada fase:
  1. LEER los archivos existentes relevantes para esa fase
  2. IMPLEMENTAR solo lo de esa fase
  3. VERIFICAR que el resultado de esa fase funciona
  4. DOCUMENTAR los contratos/interfaces para la siguiente fase
  5. Pasar a la siguiente fase
```

### Paso 3: Mantener el "estado compartido" entre sesiones
```markdown
# Estado del Proyecto: [Nombre]

## Completado:
  - [x] Fase 1: Auth system — JWT, login, registro ✅
  - [x] Fase 2: Products CRUD ✅

## En progreso:
  - [ ] Fase 3: Shopping cart (iniciado, falta: removeItem, updateQuantity)

## Pendiente:
  - [ ] Fase 4: Payments
  - [ ] Fase 5: Orders

## Contratos definidos (interfaces entre fases):
  Product interface: { id: string; name: string; price: number; stock: number }
  CartItem interface: { productId: string; quantity: number; price: number }
  
## Decisiones tomadas:
  - JWT almacenado en httpOnly cookies (no localStorage)
  - Precios en centavos (integer) para evitar float arithmetic
  - UUID v4 para todos los IDs
```

---

## 🔄 Cuando el Contexto se Agota — Protocolo de Continuación

```
Si una IA se queda sin contexto en medio de una tarea:

  ANTES de que el contexto se agote (señales):
    → La respuesta empieza a ser más corta de lo esperado
    → Se omiten partes que deberían estar ahí
    → Hay referencias a "el código anterior" que no se puede ver

  PROTOCOLO:
    1. GUARDAR el estado: documentar exactamente dónde se está
    2. IDENTIFICAR el siguiente paso concreto
    3. RESUMIR las decisiones clave tomadas hasta ahora
    4. En la nueva sesión: LEER el resumen antes de continuar

  Mensaje de continuación para la nueva sesión:
    "Continuando la implementación del [sistema].
     
     COMPLETADO:
       - [lista de lo que ya funciona]
     
     CONTEXTO RELEVANTE:
       - [decisiones de diseño que hay que respetar]
       - [interfaces/tipos definidos]
       - [archivos creados y su propósito]
     
     PRÓXIMO PASO:
       - [el paso específico a implementar ahora]"
```

---

## 🏗️ Patrones de Descomposición por Tipo de Tarea

### Para un Feature Completo Nuevo
```
Orden estándar para cualquier feature full-stack:

  1. DOMINIO / TIPOS:
     → Definir las interfaces y tipos del dominio
     → Crear el schema de validación (Zod, Pydantic)
     → Esto establece el contrato para todo lo demás
     Verificación: los tipos compilan sin errores

  2. PERSISTENCIA:
     → Crear la migración de BD
     → Crear el repository
     Verificación: las queries devuelven datos correctos

  3. LÓGICA DE NEGOCIO:
     → Crear el service con los casos de uso
     Verificación: tests unitarios del service pasan

  4. API / CONTROLLER:
     → Crear el endpoint
     → Validación, auth, respuestas
     Verificación: curl o Postman devuelve respuestas correctas

  5. FRONTEND / CLIENTE:
     → Crear los componentes UI
     → Conectar con la API
     Verificación: el flujo completo funciona en el browser

  6. TESTS DE INTEGRACIÓN:
     → Test del flujo completo de principio a fin
     Verificación: el test pasa en CI
```

### Para Refactoring de Código Existente
```
Orden seguro para refactoring:

  1. ENTENDER primero:
     → Leer todo el código que se va a cambiar
     → Mapear las dependencias (quién usa qué)
     → NO tocar nada aún

  2. TESTS primero (si no existen):
     → Crear tests que documenten el comportamiento actual
     → Estos tests van a proteger el refactoring
     Verificación: tests pasan con el código ACTUAL

  3. REFACTOR en pasos pequeños:
     → Un cambio a la vez
     → Después de cada cambio: los tests siguen pasando
     → Si un test falla: revertir, analizar, intentar diferente

  4. ELIMINAR código viejo DESPUÉS de confirmar que el nuevo funciona:
     → Primero el código nuevo coexiste con el viejo
     → Cuando todos los callers usan el nuevo → eliminar el viejo
```

### Para Bug Fixes en Sistemas Complejos
```
Orden para bugs en sistemas complejos:

  1. REPRODUCIR el bug en el ambiente más aislado posible
     → Test unitario que falla → reproduce el bug
     → Si no puedes escribir el test → el bug es de integración

  2. LOCALIZAR la causa raíz
     → Usar el árbol de decisión del archivo 04-error-resolution-protocol.md

  3. FIX mínimo y específico
     → El fix más pequeño posible que resuelve el bug
     → No aprovechar para refactorizar en el mismo commit

  4. TEST de regresión
     → El test del paso 1 ahora debe pasar
     → Los tests existentes siguen pasando

  5. VERIFICAR en staging antes de producción
```

---

## ✂️ Cómo Dividir una Tarea que No Cabe en el Contexto

```
Cuando una tarea es demasiado grande para el context window:

ESTRATEGIA A: División por capa
  → Sesión 1: solo el backend (BD + API)
  → Sesión 2: solo el frontend
  → Sesión 3: integración y tests

ESTRATEGIA B: División por feature vertical
  → Sesión 1: feature completo A (todas las capas, funcionalidad básica)
  → Sesión 2: feature completo B
  → Sesión 3: feature completo C

ESTRATEGIA C: División por complejidad
  → Sesión 1: la parte más difícil/riesgosa (con más contexto disponible)
  → Sesión 2+: las partes más mecánicas/repetitivas

NUNCA:
  → Cortar en medio de una función (código incompleto no es funcional)
  → Dejar interfaces sin definir entre sesiones
  → Asumir que la siguiente sesión recordará el contexto de la anterior
```

---

## 📊 Ejemplo Real: Descomposición de Sistema de Autenticación

```
TAREA ORIGINAL: "Implementa autenticación completa con OAuth, 2FA, y gestión de sesiones"

ANÁLISIS: Esta es una tarea MUY GRANDE. Descomponemos:

FASE 1 — Core Auth (1 sesión)
  Archivos: auth.service.ts, auth.controller.ts, jwt.utils.ts, user.model.ts
  Entrega: login con email/password, JWT, refresh token
  Verificar: POST /auth/login devuelve access + refresh token válidos

FASE 2 — OAuth (1 sesión)
  Archivos: oauth.strategy.ts, google.strategy.ts, github.strategy.ts
  Necesita: Fase 1 (el JWT setup)
  Entrega: login con Google y GitHub
  Verificar: flujo OAuth completo funciona en browser

FASE 3 — 2FA (1 sesión)
  Archivos: totp.service.ts, 2fa.controller.ts, 2fa.model.ts
  Necesita: Fase 1 (el usuario autenticado)
  Entrega: activar/desactivar 2FA, verificar TOTP
  Verificar: el login con 2FA activado pide el código

FASE 4 — Gestión de sesiones (1 sesión)
  Archivos: session.service.ts, session.repository.ts
  Necesita: Fase 1 + 2
  Entrega: listar sesiones activas, revocar sesiones
  Verificar: revocar una sesión invalida el refresh token

INTERFACES DEFINIDAS ANTES DE EMPEZAR:
  User: { id: UUID, email: string, passwordHash: string, twoFactorSecret?: string }
  JWTPayload: { sub: string, role: string, sessionId: string }
  AuthTokens: { accessToken: string, refreshToken: string, expiresIn: number }

RESULTADO: 4 sesiones manejables en lugar de 1 sesión caótica
```
