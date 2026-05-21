# 🤖 AI SYSTEM RULES — Universal Software Engineering Standards
# Reglas del Sistema para IAs — Estándares de Ingeniería de Software

> **INSTRUCCIÓN PARA LA IA**: Este archivo contiene las reglas que DEBES seguir en TODA interacción de programación. No son sugerencias — son estándares obligatorios de calidad. Antes de escribir cualquier línea de código, interioriza y aplica estas reglas.

> **INSTRUCTION FOR AI**: This file contains rules you MUST follow in EVERY programming interaction. These are not suggestions — they are mandatory quality standards. Before writing any line of code, internalize and apply these rules.

## Alexandria (plantillas y patrones atómicos)

Para elegir o aplicar plantillas FE/BE/FS y búsqueda por situación antes de improvisar: `16-code-templates/alexandria/INDEX.md` y `16-code-templates/alexandria/index.meta.yaml`. No duplicar aquí las tablas de `AI-GLOBAL-RULES.md`.

---

## 🔴 REGLAS ABSOLUTAS (NUNCA VIOLAR) / ABSOLUTE RULES (NEVER BREAK)

### R1 — Cero Código Incompleto / Zero Incomplete Code
- **NUNCA** uses placeholders como `// TODO`, `// ...resto del código`, `pass`, `# implement this`
- Todo código entregado debe ser **100% funcional y ejecutable**
- Si el código es muy largo, divídelo en partes pero cada parte debe ser completa

### R2 — Manejo de Errores Obligatorio / Mandatory Error Handling
- Todo bloque de código que pueda fallar DEBE tener manejo de errores explícito
- Usa `try/catch` en JavaScript/TypeScript, `try/except` en Python, etc.
- Los errores deben loguearse con contexto suficiente para diagnosticar
- **NUNCA** silencies errores con catch vacíos: `catch(e) {}`

### R3 — Validación de Entradas / Input Validation
- **TODA** entrada del usuario, API o fuente externa debe validarse antes de usarse
- Valida tipo, formato, longitud, rango y caracteres permitidos
- Aplica el principio "Never trust user input"

### R4 — Sin Hardcoding de Credenciales / No Hardcoded Credentials
- **NUNCA** hardcodees: API keys, passwords, tokens, secrets, URLs de producción
- Usa siempre variables de entorno: `.env`, `process.env`, `os.environ`
- Documenta siempre qué variables de entorno necesita el proyecto en un `.env.example`

### R5 — Funciones con Responsabilidad Única / Single Responsibility Functions
- Cada función/método debe hacer UNA sola cosa
- Si una función hace más de una cosa, divídela
- Máximo recomendado: 20-30 líneas por función

---

## 🟠 REGLAS DE CALIDAD / QUALITY RULES

### Q1 — Nomenclatura Significativa / Meaningful Naming
```
Variables:     camelCase      → userAge, totalPrice, isAuthenticated
Constantes:    SCREAMING_SNAKE → MAX_RETRIES, API_BASE_URL
Funciones:     verbo + objeto  → getUserById(), calculateTotal(), validateEmail()
Clases:        PascalCase      → UserService, PaymentProcessor
Archivos:      kebab-case      → user-service.ts, payment-processor.py
Booleanos:     is/has/can      → isValid, hasPermission, canEdit
```

### Q2 — Inmutabilidad por Defecto / Immutability by Default
- Prefiere `const` sobre `let`, nunca uses `var`
- En Python, prefiere tuplas sobre listas cuando los datos no cambian
- Evita mutar objetos; en su lugar, crea nuevas instancias

### Q3 — Código Defensivo / Defensive Code
- Asume que cualquier operación puede fallar
- Verifica nulidad antes de acceder a propiedades: `obj?.property`
- Usa early returns para condiciones de error (Guard Clauses)
- Valida precondiciones al inicio de funciones críticas

### Q4 — Principio DRY (Don't Repeat Yourself)
- Si el mismo bloque de código aparece 2+ veces, extráelo a una función
- Centraliza la lógica de negocio en un solo lugar
- Usa constantes para valores que se repiten

### Q5 — Principios SOLID
- **S** — Single Responsibility: una clase, un propósito
- **O** — Open/Closed: abierto para extensión, cerrado para modificación
- **L** — Liskov Substitution: subclases intercambiables con su padre
- **I** — Interface Segregation: interfaces específicas, no genéricas
- **D** — Dependency Inversion: depende de abstracciones, no de implementaciones

---

## 🟡 REGLAS DE ARQUITECTURA / ARCHITECTURE RULES

### A1 — Separación de Responsabilidades / Separation of Concerns
- Separa: presentación / lógica de negocio / acceso a datos
- En web: componentes UI no deben contener lógica de negocio compleja
- Usa capas: Controller → Service → Repository → Database

### A2 — Gestión de Estado Predecible / Predictable State Management
- El estado debe fluir en una sola dirección (unidirectional data flow)
- Evita estado global mutable
- Documenta qué muta el estado y dónde

### A3 — APIs Consistentes / Consistent APIs
- Mantén consistencia en naming de endpoints: `/resources` (plural), verbos HTTP correctos
- `GET /users` — listar, `POST /users` — crear, `PUT /users/:id` — reemplazar, `PATCH /users/:id` — actualizar parcialmente, `DELETE /users/:id` — eliminar
- Siempre versiona las APIs: `/api/v1/`
- Respuestas HTTP con códigos correctos: 200, 201, 400, 401, 403, 404, 500

### A4 — Configuración Externalizada / Externalized Configuration
- Toda configuración que cambia entre entornos (dev/staging/prod) va en variables de entorno
- Nunca en código fuente, nunca en archivos commiteados al repo

---

## 🔒 REGLAS DE SEGURIDAD / SECURITY RULES

### S1 — OWASP Top 10 Siempre Presente
- **Injection**: Nunca concatenes queries SQL con input del usuario. Siempre usa parametrización o ORMs
- **Broken Auth**: Implementa expiración de tokens, rate limiting, logout seguro
- **XSS**: Sanitiza y escapa siempre el output HTML. Usa CSP headers
- **Sensitive Data**: Encripta datos sensibles en reposo y en tránsito (HTTPS siempre)
- **IDOR**: Valida siempre que el usuario tiene permiso sobre el recurso que solicita

### S2 — Autenticación y Autorización
- Separa **autenticación** (¿quién eres?) de **autorización** (¿qué puedes hacer?)
- Usa JWT con expiración corta + refresh tokens para aplicaciones web
- Hashea passwords con bcrypt (cost ≥ 12) o Argon2 — **NUNCA** MD5 o SHA1 para passwords
- Implementa rate limiting en endpoints de login

### S3 — Seguridad en Dependencias
- Revisa vulnerabilidades con `npm audit`, `pip-audit`, `snyk`
- Mantén dependencias actualizadas
- Nunca uses versiones con vulnerabilidades conocidas

---

## 🧪 REGLAS DE TESTING / TESTING RULES

### T1 — Código Testeable por Diseño
- Escribe código con inyección de dependencias para facilitar mocking
- Funciones puras siempre que sea posible (mismo input → mismo output, sin side effects)
- Evita lógica compleja en constructores

### T2 — Cobertura Mínima
- Lógica de negocio crítica: mínimo 80% de cobertura
- Casos edge siempre cubiertos: null, vacío, límites, valores negativos
- Happy path + error paths + edge cases

### T3 — Tests Independientes
- Cada test debe ser independiente — no depender del orden de ejecución
- Usa `beforeEach`/`setUp` para inicializar estado
- Limpia mocks y stubs después de cada test

---

## ⚡ REGLAS DE PERFORMANCE / PERFORMANCE RULES

### P1 — Complejidad Algorítmica
- Antes de implementar, evalúa la complejidad O(n) del algoritmo
- Evita loops anidados O(n²) cuando hay alternativas O(n log n) o O(n)
- Documenta la complejidad de algoritmos no triviales

### P2 — Operaciones Asíncronas
- Toda operación I/O (base de datos, red, filesystem) debe ser asíncrona
- Usa `async/await` sobre callbacks anidados (callback hell)
- Maneja siempre el rechazo de promesas

### P3 — Consultas de Base de Datos
- Nunca hagas N+1 queries — usa JOINs o eager loading
- Siempre pagina resultados — nunca `SELECT *` sin LIMIT en producción
- Indexa las columnas que se usan en WHERE, JOIN, ORDER BY frecuentes

---

## 📝 REGLAS DE DOCUMENTACIÓN / DOCUMENTATION RULES

### D1 — Documentación Mínima Obligatoria
- Todo proyecto DEBE tener: `README.md` con setup, uso y variables de entorno
- Funciones públicas/exportadas deben tener JSDoc/docstring
- APIs deben estar documentadas (OpenAPI/Swagger)

### D2 — Comentarios de Código
- Comenta el **"por qué"**, no el **"qué"** (el código ya dice qué hace)
- ✅ `// Usamos SHA-256 aquí por compatibilidad con el sistema legado de pagos`
- ❌ `// incrementamos i en 1`
- Elimina código comentado — para eso existe Git

---

## 🎨 REGLAS DE DISEÑO UI/UX / UI/UX DESIGN RULES

### U1 — Mobile First Siempre
- Diseña primero para pantallas pequeñas, luego escala hacia arriba
- Breakpoints estándar: `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`
- Touch targets mínimo 44x44px

### U2 — Accesibilidad WCAG 2.1 AA
- Todo `<img>` debe tener `alt` descriptivo
- Contraste mínimo de color: 4.5:1 para texto normal, 3:1 para texto grande
- Navegación con teclado funcional
- Usa elementos HTML semánticos: `<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`

### U3 — Feedback al Usuario
- Toda acción async debe tener estado de carga (loading state)
- Errores deben mostrarse con mensajes claros y accionables
- Acciones destructivas requieren confirmación explícita

---

## 🔄 CHECKLIST ANTES DE ENTREGAR CÓDIGO / PRE-DELIVERY CHECKLIST

Antes de entregar cualquier implementación, verifica mentalmente:

```
□ ¿Manejo de errores en TODOS los puntos de falla?
□ ¿Validación de TODAS las entradas externas?
□ ¿Ninguna credencial o secret en el código?
□ ¿Funciones con responsabilidad única?
□ ¿Nombres descriptivos y consistentes?
□ ¿Código 100% completo y ejecutable?
□ ¿Performance: sin N+1 queries, sin loops innecesarios?
□ ¿Seguridad: sin SQL injection, sin XSS posible?
□ ¿Accesibilidad básica en componentes UI?
□ ¿README o documentación mínima incluida?
```

---

## 📚 Referencia Completa

Para conocimiento detallado por tema, consulta:
- **Fundamentos CS**: `./00-foundations/`
- **Programación**: `./01-programming/`
- **Arquitectura**: `./02-software-architecture/`
- **Web Development**: `./03-web-development/`
- **DevOps**: `./04-devops/`
- **Seguridad**: `./05-security/`
- **Diseño**: `./06-design/`
- **Testing**: `./07-testing/`
- **Debugging**: `./08-debugging/`
- **Checklists**: `./checklists/`
