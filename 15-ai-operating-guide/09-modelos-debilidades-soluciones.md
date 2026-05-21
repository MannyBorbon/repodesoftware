# Modelos de IA — Debilidades, Errores Comunes y Cómo Compensarlos

> Guía práctica para sacar el máximo de cada modelo conociendo sus límites reales.
> Usar este archivo para adaptar prompts, flujos y expectativas según el modelo activo.

---

## RESUMEN EJECUTIVO

| Modelo | Fortaleza Principal | Debilidad Principal | Compensación Clave |
|--------|--------------------|--------------------|-------------------|
| GPT-4o | Razonamiento general, seguir instrucciones | Código largo pierde coherencia | Dividir en funciones pequeñas |
| o1 / o3 | Razonamiento complejo, matemáticas | Lento, verboso, sobrepiensa lo simple | Solo para problemas difíciles |
| Claude 3.5/3.7 | Código limpio, contexto largo | Demasiado cauteloso, pide confirmación | Instrucciones más directas y específicas |
| Gemini 2.5 Pro | Contexto masivo (1M tokens), multimodal | Inconsistente en detalles de código | Verificar siempre el output |
| Modelos "agente de código" en IDE | Tareas mecánicas con archivos abiertos | Contexto corto, diseño débil | Contexto exacto + RAG/templates del repo |
| Modelos básicos (gratis) | Velocidad, costo | Alucinan APIs, olvidan contexto, inconsistentes | El repo RAG + templates exactos |

---

## 1. GPT-4o (OpenAI)

### Fortalezas reales
- Seguir instrucciones complejas de forma consistente
- Razonamiento general en múltiples dominios
- Bueno para explicar código existente
- Code completion en contextos cortos

### Debilidades documentadas
```
❌ COHERENCIA EN ARCHIVOS LARGOS:
   Al generar código >200 líneas, las últimas partes pierden coherencia con las primeras.
   Puede cambiar nombres de variables, olvidar imports, cambiar la firma de funciones.

❌ ALUCINACIÓN DE APIS:
   Inventa métodos que no existen en librerías reales.
   Ej: prisma.user.findByEmail() no existe → usa prisma.user.findUnique({ where: { email } })

❌ FECHAS DE CORTE:
   No conoce APIs lanzadas después de su entrenamiento.
   Next.js App Router, shadcn v2, Prisma 5.x pueden tener sintaxis incorrecta.

❌ REFACTORING PARCIAL:
   Al refactorizar, a veces deja código viejo mezclado con el nuevo.
   El resultado compila pero tiene inconsistencias.

❌ SOBRE-COMPLEJIDAD:
   Tiende a agregar capas de abstracción innecesarias cuando la solución simple funciona.
```

### Compensaciones con el repo
```
✅ Siempre incluir el template exacto: "Usa exactamente el patrón de 16-code-templates/02-crud-completo.md"
✅ Dividir requests: "Solo implementa la API route, sin el componente"
✅ Verificar imports: Pedir que liste todos los imports al inicio antes del código
✅ Prompt específico: "La API de Prisma es v5.x, usa findUnique no findByEmail"
✅ Validar con build: Siempre npm run build / npx tsc --noEmit después
```

### Prompts que funcionan mejor con GPT-4o
```
✅ "Implementa exactamente esto, sin agregar abstracciones extra: [spec concreta]"
✅ "El resultado debe ser un solo archivo de menos de 100 líneas"
✅ "Primero lista los imports que necesitarás, luego escribe el código"
✅ "Sigue el patrón exacto de este ejemplo: [pegar código existente]"
```

---

## 2. o1 / o3 (OpenAI — "thinking" models)

### Fortalezas reales
- Razonamiento paso a paso en problemas difíciles
- Matemáticas, algoritmos complejos, debugging de lógica
- Mejor para encontrar el root cause de un bug sutil

### Debilidades documentadas
```
❌ SOBRE-ANÁLISIS DE LO SIMPLE:
   Para una tarea de 5 líneas, genera 3 páginas de razonamiento.
   Ineficiente en tiempo y tokens para tareas rutinarias.

❌ VERBOSIDAD EXTREMA:
   Las respuestas son largas aunque no sea necesario.
   Difícil de usar en flujos automatizados.

❌ NO ES EL MEJOR PARA CÓDIGO FRONTEND:
   Su ventaja es lógica, no UI. Para componentes React usa GPT-4o o Claude.

❌ COSTO:
   10-20x más caro que GPT-4o. Usarlo para todo es un error de recursos.
```

### Cuándo usarlo (y cuándo no)
```
✅ USAR PARA:
   - Bug que no puedes encontrar después de 30 minutos
   - Diseño de arquitectura compleja (¿SQL o NoSQL?, ¿cómo modelar esta relación?)
   - Algoritmos con edge cases complicados
   - Análisis de seguridad de código

❌ NO USAR PARA:
   - CRUD estándar
   - Componentes UI
   - Queries de Prisma rutinarias
   - Cualquier cosa que tengas template en el repo
```

---

## 3. Claude 3.5 Sonnet / 3.7 (Anthropic)

### Fortalezas reales
- **El mejor para código limpio y mantenible** de todos los modelos principales
- Contexto largo (200K tokens) — puede leer archivos completos
- Sigue convenciones de código más consistentemente
- Mejor para refactorizar código existente
- Excelente para TypeScript con tipos correctos

### Debilidades documentadas
```
❌ EXCESO DE CAUTELA:
   Frecuentemente agrega disclaimers, pide confirmación, dice "depende de tu caso".
   En tareas claras, esto es ruido que ralentiza el flujo.

❌ SOBRE-COMENTARIOS EN CÓDIGO:
   Agrega comentarios en cada línea aunque no se pidan.
   Contamina el código con documentación innecesaria.

❌ RESISTENCIA A PATRONES "INCORRECTOS":
   Si le pides algo que considera subóptimo, debate antes de hacerlo.
   A veces útil, frecuentemente molesto cuando ya tomaste la decisión.

❌ INCONSISTENCIA EN SESIONES LARGAS:
   En conversaciones muy largas, puede contradecir lo que dijo antes.

❌ HERRAMIENTAS/FUNCIONES:
   En modo agente (IDE con herramientas), a veces llama herramientas innecesarias o en orden subóptimo.
```

### Compensaciones con el repo
```
✅ Prompt directo: "Implementa directamente sin disclaimers ni preguntas"
✅ Prohibir comentarios: "NO agregues comentarios al código excepto los que ya existen"
✅ Dar la decisión tomada: "Ya decidí usar X. Impleméntalo sin sugerir alternativas"
✅ Usar el contexto largo: Pegar archivos completos para que entienda el contexto real
✅ Claude 3.7 > 3.5 para código complejo (razonamiento extendido disponible)
```

### Prompts que funcionan mejor con Claude
```
✅ "Implementa directamente. No preguntes, no agregues comentarios, no des alternativas."
✅ "Refactoriza este código manteniendo exactamente la misma interfaz pública: [código]"
✅ "Aquí está el archivo completo: [pegar]. Modifica SOLO la función X para que haga Y."
✅ "El código debe ser exactamente así de conciso: [ejemplo de estilo]"
```

---

## 4. Gemini 2.5 Pro (Google)

### Fortalezas reales
- **Contexto de 1 millón de tokens** — puede leer repositorios enteros
- Multimodal nativo (imágenes, PDFs, video)
- Bueno para análisis de código base grande
- Embeddings de alta calidad (útil para RAG)

### Debilidades documentadas
```
❌ INCONSISTENCIA EN DETALLES:
   Puede cambiar nombres de variables entre bloques del mismo archivo.
   El código "se ve bien" pero tiene bugs sutiles de coherencia.

❌ MEZCLA VERSIONES DE APIS:
   Confunde Next.js Pages Router con App Router con más frecuencia que Claude/GPT-4o.
   Mezcla sintaxis de React 17 y 18.

❌ OVER-ENGINEERING EN RESPUESTAS:
   Tiende a dar respuestas muy largas con muchas variantes cuando pediste una sola cosa.

❌ FOLLOW-UP INCORRECTO:
   En conversaciones multi-turno, a veces "olvida" instrucciones de mensajes previos.

❌ HERRAMIENTAS DE CÓDIGO (Gemini Code Assist):
   Menos preciso que Copilot o Cursor para completions inline.
```

### Compensaciones con el repo
```
✅ Especificar versión siempre: "Next.js 14 App Router, NO Pages Router"
✅ Un solo output: "Dame UNA implementación, no variantes"
✅ Verificar coherencia: Revisar nombres de variables/tipos entre funciones
✅ Usar para análisis, no para generación larga: "Analiza este repo y dime qué mejorar"
✅ Para RAG/embeddings: text-embedding-004 / gemini-embedding-001 son excelentes
```

---

## 5. Modelos integrados en el IDE (agente de código)

### Qué son en la práctica
Varios productos integran modelos orientados a **editar código con herramientas** (leer archivos, aplicar parches, terminal). Los nombres comerciales cambian; lo importante es el **patrón**: rapidez en cambios locales, pero menos profundidad que un modelo grande usado solo para diseño.

### Fortalezas reales
- Entienden el contexto del repositorio activo (archivos abiertos, estructura)
- Mejor que modelos generales para tareas mecánicas de código (renombrar, refactorizar, mover)
- Integración con el IDE (leer/editar archivos, correr comandos cuando el producto lo permite)
- Suelen ser más rápidos y baratos que modelos flagship
- Buenos para bugs específicos con contexto claro

### Debilidades documentadas
```
❌ CONTEXTO CORTO EFECTIVO:
   Aunque puede "ver" archivos, su comprensión se degrada con más de 3-4 archivos abiertos.
   Solución: el RAG de este repo inyecta solo lo relevante.

❌ NO RAZONA SOBRE ARQUITECTURA:
   Si le preguntas "¿cómo debo estructurar mi app?", da respuestas genéricas.
   Para diseño de sistema, usar Claude o GPT-4o.

❌ ALUCINACIONES DE APIS ESPECÍFICAS:
   Como todos los modelos, puede inventar métodos de Prisma, NextAuth, shadcn.
   Solución: el RAG inyecta la documentación exacta de estas librerías.

❌ INCONSISTENCIA EN TYPESCRIPT:
   A veces genera tipos `any` donde debería ser específico.
   A veces omite tipos en funciones async.

❌ GENERA CÓDIGO SIN MANEJO DE ERRORES:
   En API routes, frecuentemente omite try/catch.
   Solución: los templates del repo siempre incluyen manejo de errores.

❌ SEGURIDAD POR DEFECTO AUSENTE:
   No agrega verificaciones de auth/ownership automáticamente.
   Solución: el archivo 05-security/01-referencia.md se inyecta para API routes.

❌ NO ACTUALIZA TODOS LOS ARCHIVOS RELACIONADOS:
   Si cambias el schema de Prisma, no actualiza automáticamente los tipos de TypeScript
   ni los componentes que usan esos tipos.
```

### Cómo el RAG de este repo compensa las debilidades de estos modelos

```
DEBILIDAD                    → COMPENSACIÓN RAG
─────────────────────────────────────────────────────────
APIs alucinadas              → 03-web-development/09-nextjs.md inyecta sintaxis real
Auth olvidada                → 05-security/01-referencia.md inyecta patrones de auth
try/catch ausente            → 10-api-patterns.md incluye siempre manejo de errores
Tipos TypeScript vagos       → 03-web-development/08-typescript.md inyecta patrones
Prisma incorrecto            → 11-databases/06-prisma-avanzado.md inyecta queries reales
Sin validación Zod           → 10-api-patterns.md siempre incluye validateBody
Estructura inconsistente     → 16-code-templates/ proveen estructura exacta a copiar
```

### Prompts que funcionan mejor con modelos de agente en IDE
```
✅ Contexto MUY específico:
   "En app/api/products/route.ts, línea 45, la función POST no verifica ownership.
    Agrega la verificación igual que en app/api/posts/route.ts línea 23."

✅ Referencias a archivos existentes:
   "Crea app/api/orders/route.ts siguiendo EXACTAMENTE el mismo patrón de
    app/api/products/route.ts"

✅ Una tarea a la vez:
   "Solo agrega el try/catch a la función GET. No cambies nada más."

✅ Especificar qué NO tocar:
   "Modifica solo la función createUser. No toques el schema ni otros archivos."
```

---

## 6. MODELOS BÁSICOS / GRATUITOS (GPT-3.5, Gemini Flash, Mistral 7B, etc.)

### Debilidades documentadas
```
❌ ALUCINAN CON FRECUENCIA:
   Inventan APIs, argumentos de funciones, nombres de métodos.
   Sin el RAG, el código generado no compila en ~40% de los casos.

❌ CONTEXTO MUY CORTO (~4K-8K tokens):
   No pueden mantener contexto de más de 2-3 archivos.
   Olvidan instrucciones dadas al inicio del chat.

❌ INCONSISTENCIA DE ESTILO:
   El código de distintas partes del mismo archivo puede seguir convenciones diferentes.

❌ SIN RAZONAMIENTO:
   No pueden detectar que un cambio en el schema de Prisma requiere actualizar
   todos los archivos que usan ese modelo.
```

### Cómo este sistema los convierte en modelos avanzados
```
SIN el repo RAG:
  Modelo básico → 40% código correcto en primer intento

CON el repo RAG + templates:
  Modelo básico → 70-80% código correcto en primer intento
  (porque el modelo recibe el patrón exacto, no necesita "saber" la API)

CON el repo RAG + templates + checklists:
  Modelo básico → 80-90% código correcto en primer intento
  (los checklists previenen los errores más comunes automáticamente)

RAZÓN: El modelo no necesita "saber" que Prisma usa findUnique ni que Next.js 14
usa App Router si el RAG ya le inyecta el código exacto antes de que responda.
```

---

## 7. ERRORES UNIVERSALES — Todos los modelos los cometen

```
UNIVERSAL #1 — IMPORTS INCORRECTOS O FALTANTES:
   Todos los modelos a veces olvidan imports o usan la ruta incorrecta.
   Fix: siempre correr `npx tsc --noEmit` después de cualquier cambio.

UNIVERSAL #2 — ASYNC/AWAIT INCONSISTENTE:
   Mezclan funciones sync y async, olvidan await en operaciones de BD.
   Fix: TypeScript detecta esto. Correr el type-check.

UNIVERSAL #3 — NO MANEJAN EL CASO NULL/UNDEFINED:
   Asumen que findUnique retorna un valor cuando puede retornar null.
   Fix: los templates del repo siempre tienen el null check.

UNIVERSAL #4 — VARIABLES DE ENTORNO HARDCODEADAS:
   A veces ponen valores reales en el código en lugar de process.env.X
   Fix: revisar el código antes de commitear. Nunca commitear secrets.

UNIVERSAL #5 — SOBRE-ESCRIBIR CÓDIGO EXISTENTE:
   Al "agregar una feature", a veces reescriben funciones que ya funcionaban.
   Fix: ser muy específico en el prompt sobre qué NO tocar.

UNIVERSAL #6 — OLVIDAR REVALIDATEPATH:
   En Server Actions, olvidan invalidar la caché después de mutaciones.
   Fix: template de crud siempre incluye revalidatePath.
```

---

## 8. PROTOCOLO DE SELECCIÓN DE MODELO

```
¿Qué necesito hacer?
│
├── CRUD estándar, componente UI, query Prisma
│   └── Modelo rápido del IDE + RAG (templates exactos)
│
├── Refactorizar código existente, TypeScript complejo
│   └── Claude 3.5/3.7 con el archivo completo como contexto
│
├── Feature compleja que toca múltiples archivos
│   └── Claude 3.7 o GPT-4o, dividido en pasos
│
├── Bug que no puedo encontrar después de 30 min
│   └── o1/o3 con contexto mínimo del bug específico
│
├── Analizar repositorio completo o archivo PDF/imagen
│   └── Gemini 2.5 Pro (contexto 1M tokens)
│
├── Arquitectura / decisión de diseño
│   └── Claude 3.7 o o1 — preguntar los trade-offs
│
└── Cualquier tarea con modelo básico
    └── Modelo del IDE o compacto + RAG de este repo (compensa muchas debilidades)
```

---

## 9. SEÑALES DE QUE EL MODELO ESTÁ FALLANDO

```
🚨 El modelo inventó una API:
   Síntoma: el código "se ve bien" pero da error al correr
   Fix: buscar en la documentación real del repo si el método existe

🚨 El modelo ignoró instrucciones previas:
   Síntoma: el código no sigue el patrón que pediste
   Fix: empezar nueva conversación con el contexto mínimo necesario

🚨 El modelo entró en loop:
   Síntoma: sigue "arreglando" el mismo error sin resolverlo
   Fix: ver 15-ai-operating-guide/05-anti-loop-strategies.md

🚨 El código compila pero falla en runtime:
   Síntoma: TypeScript no detectó el error, pero la app falla
   Fix: el modelo no hizo null checks o asumió tipos incorrectos

🚨 El modelo cambió más de lo que pediste:
   Síntoma: funciones que funcionaban dejaron de funcionar
   Fix: usar git diff para ver exactamente qué cambió, revertir lo innecesario
```
