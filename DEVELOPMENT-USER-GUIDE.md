# GUÍA DE DESARROLLO DE SOFTWARE
## Guía Completa de Desarrollo de Software — Paso a Paso

> **Cómo usar esta guía:**
> Esta guía se **sigue** y se **revisa**. Al inicio de cada sesión de trabajo, relee la fase en la que estás.
> Marca cada paso completado con ✅. Si algo no está claro, tu asistente de IA te guía en cada paso.
>
> Aplica para: **Software / Apps Móviles / Websites / APIs / SaaS**

---

## 📋 ÍNDICE DE FASES

| Fase | Nombre | Cuándo |
|------|--------|--------|
| [FASE 0](#fase-0--configuración-del-entorno) | Configuración del Entorno | Una sola vez por computadora |
| [FASE 1](#fase-1--descubrimiento-y-entrevista) | Descubrimiento y Entrevista | Inicio de cada proyecto |
| [FASE 2](#fase-2--briefing-y-definición-del-proyecto) | Briefing y Definición | Antes de diseñar |
| [FASE 3](#fase-3--arquitectura-y-planificación-técnica) | Arquitectura y Planificación | Antes de codificar |
| [FASE 4](#fase-4--diseño-ux-y-ui) | Diseño UX/UI | Antes de programar |
| [FASE 5](#fase-5--configuración-del-proyecto) | Configuración del Proyecto | Una vez por proyecto |
| [FASE 6](#fase-6--desarrollo--ciclos-de-trabajo) | Desarrollo — Ciclos de Trabajo | Durante el desarrollo |
| [FASE 7](#fase-7--testing-y-calidad) | Testing y Calidad | Durante y al final |
| [FASE 8](#fase-8--deploy-y-lanzamiento) | Deploy y Lanzamiento | Al finalizar |
| [FASE 9](#fase-9--post-lanzamiento-y-mantenimiento) | Post-Lanzamiento | Después del lanzamiento |

---

## ✅ CHECKLIST DE REVISIÓN FRECUENTE

> **Revisar esto al inicio de CADA sesión de trabajo:**

```
[ ] ¿Sé exactamente qué voy a construir HOY? (tarea específica, no vaga)
[ ] ¿Leí el código que voy a modificar antes de tocarlo?
[ ] ¿Tengo un criterio claro de "terminado" para esta sesión?
[ ] ¿Mi tarea de hoy cabe en 1 sesión o debo dividirla?
[ ] ¿Hay errores pendientes del día anterior que resolver primero?
```

---

# FASE 0 — Configuración del Entorno

> **Hacer una sola vez** por computadora. Si ya está configurado, salta a Fase 1.

## Paso 0.1 — Instalar las herramientas base

```bash
# 1. Node.js (LTS) — https://nodejs.org
# Verificar instalación:
node --version   # debe mostrar v20.x o superior
npm --version    # debe mostrar 10.x o superior

# 2. Git — https://git-scm.com
git --version    # debe mostrar 2.x o superior

# 3. Configurar Git con tu identidad (solo una vez)
git config --global user.name "Tu Nombre"
git config --global user.email "tu@email.com"
git config --global init.defaultBranch main

# 4. Python (si harás backend Python) — https://python.org
python --version  # 3.11 o superior

# 5. Docker Desktop — https://docker.com/products/docker-desktop
docker --version

# 6. IDE o editor con el que trabajarás (el que prefieras)
# Instala uno con buen soporte para tu stack y, si aplica, asistente de código o MCP.
```

## Paso 0.2 — Configurar el IDE y las reglas globales del asistente

```
1. Reglas globales ("User rules" / "Rules for AI" / instrucciones del sistema):
   - Pega el contenido completo de:
     D:\repo de software\AI-GLOBAL-RULES.md
   - Ubicación exacta: ayuda oficial de **tu** editor o cliente (cada producto la llama distinto).

2. Modelo de lenguaje:
   - No hay modelo obligatorio en esta guía. Usa el que ofrezca tu IDE con buen coste/beneficio.
   - Si puedes elegir entre varios, aplica el protocolo opcional en AI-GLOBAL-RULES.md.

3. MCP (opcional) — búsqueda semántica en este repositorio:
   - Instrucciones: D:\repo de software\mcp-rag-server\README.md
   - La ruta del archivo de configuración MCP depende del producto; reinicia el IDE tras cambiarla.

4. Verifica que el servidor MCP aparece en el panel de herramientas si lo configuraste
   (el nombre del menú depende del producto: chat, agente, composición, etc.).

5. Si algo de lo anterior no aplica a tu herramienta, omítelo y sigue con la Fase 1.
```

## Paso 0.3 — Estructura de carpetas de trabajo

```
Crear esta estructura una sola vez en tu computadora:

📁 D:/Proyectos/
├── 📁 activos/           ← proyectos en desarrollo activo (taller diario)
├── 📁 produccion/        ← espejo local de lo que está "al aire"
├── 📁 archivados/        ← proyectos terminados o pausados
└── 📁 templates/         ← boilerplates listos para copiar
```

### activos/ — Tu taller principal
```
Proyectos con los que trabajas semanalmente.
El código cambia constantemente, hay muchas ramas Git activas.

Incluye:
  → Apps y webs en desarrollo con entornos de debug activos
  → Bases de datos de prueba o conectadas a staging
  → Notas de desarrollo rápidas y backlogs activos

Nomenclatura: nombre-del-proyecto (en kebab-case)
```

### produccion/ — Carpeta sagrada
```
Copias locales de la rama main que están actualmente desplegadas.
Solo entras aquí para hotfixes urgentes o para verificar errores reales.

Incluye:
  → Scripts de CI/CD y configuraciones de deploy
  → Assets finales: íconos de App Store/Play Store, certificados
  → .env de producción (con extremo cuidado, nunca en Git)

Regla: código estable — si lo cambias, hay que hacer deploy inmediatamente.
```

### archivados/ — El baúl de los recuerdos
```
Solo lectura. Proyectos que ya no requieren atención inmediata.

Incluye:
  → Proyectos legacy entregados al cliente
  → Demos y prototipos de ventas no concretadas
  → Antes de borrar algo definitivamente: dejarlo aquí 3 meses

Nomenclatura: YYYY-MM-NombreDelProyecto
  Ejemplo: 2024-03-landing-panaderia
  (Así sabes de cuándo es sin abrirlo)
```

### templates/ — Tu acelerador de tiempo
```
La carpeta que más tiempo te ahorrará a largo plazo.
Estructuras base ("boilerplates") listas para copiar y pegar.

Incluye:
  → nextjs-base/     ← Next.js 14 + Prisma + NextAuth + shadcn/ui
                        (copiar de: D:\repo de software\16-code-templates\)
  → scripts/         ← .gitignore estándar, licencias, scripts de automatización
  → mobile-base/     ← React Native con navegación y auth ya configuradas

Regla: cada vez que configures un proyecto desde cero y funcione bien,
       guarda el boilerplate aquí para la próxima vez.
```

### Reglas de mantenimiento
```
Cada 3 meses:
  [ ] Mover de activos → produccion los proyectos que llegaron a prod
  [ ] Mover de activos → archivados los proyectos pausados >60 días
  [ ] Actualizar los templates con las últimas versiones del stack

Cada proyecto dentro de estas carpetas = repositorio Git independiente.
```

---

# FASE 1 — Descubrimiento y Entrevista

> **Objetivo:** Entender QUÉ problema real se va a resolver y PARA QUIÉN.
> No escribir código hasta completar esta fase.

## Paso 1.1 — Crear la carpeta del proyecto

```bash
# Navegar a la carpeta de proyectos activos
cd ~/Proyectos/activos

# Crear la carpeta con nombre descriptivo en kebab-case
mkdir nombre-del-proyecto
cd nombre-del-proyecto

# Inicializar git inmediatamente
git init
echo "# Nombre del Proyecto" > README.md
git add README.md
git commit -m "chore: init project"
```

## Paso 1.2 — Abrir el proyecto en el IDE

```
1. En el IDE: File → Open Folder → seleccionar la carpeta del proyecto
2. Abrir el panel del asistente de IA (atajo suele ser Ctrl+L o el ícono del chat)
3. Decirle a la IA: "Vamos a iniciar un nuevo proyecto. 
   Léete la guía en [ruta/DEVELOPMENT-USER-GUIDE.md] para que 
   sigamos el proceso correcto."
```

## Paso 1.3 — Entrevista al usuario/cliente final

> Hacer estas preguntas y documentar las respuestas en `docs/discovery.md`

```markdown
# PREGUNTAS DE DESCUBRIMIENTO

## El Problema
1. ¿Cuál es el problema principal que quieres resolver?
   (No: "quiero una app". Sí: "los vendedores pierden 2 horas al día
   buscando información de clientes en 3 sistemas diferentes")

2. ¿Quién tiene este problema? ¿Cuántas personas?
   (El usuario final específico: edad, rol, nivel técnico, contexto)

3. ¿Cómo resuelves este problema HOY? ¿Qué usas actualmente?
   (Excel, papel, WhatsApp, nada → esto define la competencia real)

4. ¿Qué tiene de malo la solución actual?
   (Lo que duele: lentitud, errores, costo, falta de acceso, etc.)

## El Éxito
5. Si el proyecto funciona perfectamente, ¿qué hace el usuario diferente?
   (Describir un día típico del usuario DESPUÉS de implementar la solución)

6. ¿Cómo medirías si fue exitoso?
   (Métrica concreta: "ahorro 1 hora por día", "0 errores de facturación",
    "respuesta en < 2 horas en lugar de 2 días")

## El Alcance
7. ¿Qué es LO MÁS IMPORTANTE de resolver? (Top 3, en orden)
8. ¿Qué puede esperar para una segunda versión?
9. ¿Cuándo necesitas tener algo funcionando?
10. ¿Cuál es el presupuesto/tiempo disponible?

## Los Usuarios
11. ¿Quién va a usar el sistema? (roles diferentes)
12. ¿Desde dónde? (computadora, celular, tablet, los tres)
13. ¿Con qué frecuencia? (diario, semanal, ocasionalmente)
14. ¿Tienen experiencia con apps similares o es su primera vez?

## Lo Técnico
15. ¿Hay sistemas existentes con los que debe integrarse?
16. ¿Hay datos existentes que migrar?
17. ¿Cuántos usuarios simultáneos se esperan?
18. ¿Hay requisitos de seguridad/privacidad especiales?
    (datos médicos, financieros, legales → GDPR, HIPAA, PCI DSS)
```

## Paso 1.4 — Crear el documento de discovery

```bash
mkdir docs
```

```markdown
# Guardar en docs/discovery.md con las respuestas de la entrevista

## Fecha: [fecha]
## Cliente: [nombre]
## Entrevistado: [nombre y rol]

### Problema principal:
[respuesta]

### Usuario final:
[respuesta]

### Solución actual y sus dolores:
[respuesta]

### Definición de éxito:
[respuesta]

### Top 3 prioridades:
1. [la más crítica]
2. [segunda más importante]
3. [tercera]

### Fuera del alcance (v1):
- [lo que se pospone]

### Integraciones requeridas:
- [sistemas existentes]

### Restricciones:
- Timeline: [fecha límite]
- Presupuesto: [disponible]
- Usuarios: [cantidad esperada]
```

---

# FASE 2 — Briefing y Definición del Proyecto

> **Objetivo:** Transformar el discovery en un plan claro y acordado.
> El output es un documento que TODOS (cliente, IA, desarrollador) entienden igual.

## Paso 2.1 — Crear el Product Brief con ayuda de la IA

```
Decirle a tu asistente de IA:
"Tengo este documento de discovery: [pegar docs/discovery.md]
 Ayúdame a crear un Product Brief con:
 - Definición del producto en 1 oración
 - Problema que resuelve
 - Usuarios objetivo (personas)
 - Features del MVP (Mínimo Producto Viable)
 - Features para versión 2
 - Criterios de aceptación por feature
 - Stack tecnológico recomendado y por qué"
```

## Paso 2.2 — Definir el MVP

```markdown
# Regla del MVP:
Un MVP es la versión MÁS PEQUEÑA del producto que resuelve el problema principal
y puede llegar a usuarios reales.

MVP = solo lo que NO puede faltar para que funcione.
      Eliminar todo lo "nice to have".

Ejercicio: para cada feature propuesto, pregunta:
  "¿El producto funciona sin esto?"
  → SI la respuesta es "sí" → es v2
  → SI la respuesta es "no" → es MVP
```

```markdown
# Guardar en docs/product-brief.md

## Nombre del Producto: [nombre]
## One-liner: [el producto hace X para Y que quieren Z]

## Problema: [1 párrafo claro]

## Usuario Objetivo (Persona Principal):
- Nombre: [Ana, 35 años, gerente de ventas]
- Contexto: [trabaja en oficina + campo, usa celular principalmente]
- Frustraciones actuales: [...]
- Qué necesita lograr: [...]

## MVP — Features (máximo 5):
1. [Feature A] — Criterio: [qué debe poder hacer exactamente]
2. [Feature B] — Criterio: [...]
3. [Feature C] — Criterio: [...]

## V2 — Features (backlog):
- [Feature D]
- [Feature E]

## Stack Tecnológico Elegido:
- Frontend: [React + Vite / Next.js / React Native / Flutter]
- Backend: [Node.js + Express / FastAPI / Rails]
- Base de datos: [PostgreSQL / MongoDB]
- Hosting: [Vercel / Railway / AWS / GCP]
- Justificación: [por qué este stack para este proyecto]
```

## Paso 2.3 — Lluvia de ideas de sistema con la IA

```
⚠️ SUGERENCIA DE MODELO: Para esta tarea usar Claude 3.7
   (razonamiento sobre trade-offs de arquitectura)

Decirle a la IA:
"Dado este Product Brief: [pegar docs/product-brief.md]
 Hagamos una lluvia de ideas sobre:
 1. ¿Qué entidades/modelos de datos necesita el sistema?
 2. ¿Cuáles son los flujos principales del usuario?
 3. ¿Qué puede ser complicado de implementar? (riesgos técnicos)
 4. ¿Hay alguna librería o herramienta que resuelva partes del problema?
 5. ¿Qué haría el sistema difícil de escalar en el futuro?
 Sé crítico y menciona cosas que podrían fallar."

Una vez terminado → continúa la implementación con el mismo asistente o el modelo que prefieras.
```

## Paso 2.4 — Validar con el cliente antes de continuar

```
STOP OBLIGATORIO antes de la Fase 3:
  Presentar el Product Brief al cliente/stakeholder
  Confirmar que el MVP definido resuelve el problema
  Ajustar si hay discrepancias
  
  NO empezar el diseño hasta tener sign-off del cliente.
  
  Guardar la confirmación: docs/sign-off-brief.md
  "Fecha: [X]. [Nombre] aprobó el Product Brief v1.0"
```

---

# FASE 3 — Arquitectura y Planificación Técnica

> **Objetivo:** Definir CÓMO se va a construir el sistema antes de escribir código.
> Las decisiones de arquitectura son las más caras de cambiar después.

## Paso 3.1 — Definir la arquitectura del sistema

```
Decirle a la IA:
"Vamos a definir la arquitectura para [nombre del proyecto].
 Stack elegido: [pegar el stack del brief]
 Features del MVP: [pegar features]
 
 Necesito:
 1. Diagrama de componentes (en texto/ASCII o Mermaid)
 2. Modelo de datos: entidades y sus relaciones
 3. Endpoints de API (si aplica): método, ruta, descripción
 4. Flujo de autenticación
 5. Estructura de carpetas del proyecto"
```

## Paso 3.2 — Documentar el modelo de datos

```markdown
# Guardar en docs/architecture.md

## Diagrama de Componentes
[diagrama generado con la IA]

## Modelos de Datos

### User
- id: UUID (PK)
- email: string UNIQUE
- name: string
- role: enum(admin, user)
- createdAt: timestamp

### [Entidad 2]
- id: UUID (PK)
- userId: UUID (FK → User)
- [campos...]

### Relaciones
- Un User tiene muchos [...]
- Un [...] pertenece a un User

## Endpoints del API

### Auth
POST   /api/auth/register    → Registrar usuario
POST   /api/auth/login       → Login, retorna JWT
POST   /api/auth/refresh     → Refrescar token
DELETE /api/auth/logout      → Invalidar sesión

### [Recurso 1]
GET    /api/v1/[recurso]        → Listar (con paginación)
POST   /api/v1/[recurso]        → Crear
GET    /api/v1/[recurso]/:id    → Obtener uno
PATCH  /api/v1/[recurso]/:id    → Actualizar
DELETE /api/v1/[recurso]/:id    → Eliminar (soft delete)
```

## Paso 3.3 — Definir el plan de trabajo (tickets)

```markdown
# Guardar en docs/backlog.md

## Sprint 1 — Base del sistema
- [ ] SETUP-001: Configurar proyecto base (carpetas, git, CI)
- [ ] DB-001: Crear schema de base de datos + migraciones
- [ ] AUTH-001: Implementar autenticación (registro, login, JWT)
- [ ] AUTH-002: Middleware de autorización por rol

## Sprint 2 — Feature 1
- [ ] F1-001: [nombre del feature] — backend (modelo, service, endpoint)
- [ ] F1-002: [nombre del feature] — frontend (pantalla, componentes, integración)
- [ ] F1-003: Tests del feature 1

## Sprint 3 — Feature 2
...

## Regla de los tickets:
Cada ticket debe:
  → Ser completable en 1 sesión de trabajo con IA (~máximo 4 horas) (máximo 4 horas)
  → Tener un criterio claro de "done"
  → Ser testeable de forma independiente
```

---

# FASE 4 — Diseño UX/UI

> **Objetivo:** Definir cómo se ve y cómo funciona el producto antes de codificarlo.
> El diseño resuelve problemas de usabilidad ANTES de que cuesten tiempo de desarrollo.

## Paso 4.1 — User flows (flujos del usuario)

```
Decirle a la IA:
"Para el feature [X] del proyecto [Y], describe en texto el flujo completo
 del usuario desde que abre la app hasta que completa la tarea.
 
 Incluye:
 - Pantallas involucradas
 - Decisiones que el usuario toma
 - Qué pasa si algo falla (error states)
 - Estados de carga"
```

## Paso 4.2 — Wireframes o mockups

```
Opciones por complejidad del proyecto:

PROYECTO SIMPLE (MVP rápido):
  → Hacer wireframes en papel o en Excalidraw (excalidraw.com — gratis)
  → Fotografiar y guardar en docs/wireframes/

PROYECTO MEDIANO:
  → Figma (figma.com — gratis para 3 proyectos)
  → Hacer los screens principales del flujo crítico

PROYECTO GRANDE:
  → Figma con design system completo
  → Componentes reutilizables definidos antes de codificar
  → Mobile + Desktop

ALTERNATIVA CON IA:
  Decirle a la IA:
  "Genera el código HTML+Tailwind de un wireframe para la pantalla [X].
   Debe mostrar [descripción de lo que aparece].
   Estilo: limpio, minimalista, sin colores finales."
```

## Paso 4.3 — Definir el sistema de diseño

```markdown
# Guardar en docs/design-system.md

## Paleta de colores
- Primary:   #[hex] — botones principales, links, acciones
- Secondary: #[hex] — acciones secundarias
- Success:   #22C55E — confirmaciones, estados positivos
- Warning:   #F59E0B — alertas, atención requerida
- Error:     #EF4444 — errores, acciones destructivas
- Gray-900:  #111827 — texto principal
- Gray-500:  #6B7280 — texto secundario
- Gray-100:  #F3F4F6 — backgrounds
- White:     #FFFFFF — superficie de tarjetas

## Tipografía
- Font family: Inter (Google Fonts)
- Heading XL: 36px / bold
- Heading L:  28px / semibold
- Heading M:  20px / semibold
- Body:       16px / regular
- Small:      14px / regular
- Tiny:       12px / regular

## Espaciado (base 4px)
- xs:  4px   (gap-1 en Tailwind)
- sm:  8px   (gap-2)
- md:  16px  (gap-4)
- lg:  24px  (gap-6)
- xl:  32px  (gap-8)
- 2xl: 48px  (gap-12)

## Componentes base
- Button: primary / secondary / ghost / destructive
- Input: default / error / disabled
- Card: con shadow, border-radius: 12px
- Badge: status colors
- Modal: overlay, focus trap
- Toast: success / error / warning
```

---

# FASE 5 — Configuración del Proyecto

> **Objetivo:** Crear la estructura técnica del proyecto lista para desarrollo.
> Hacerlo bien aquí ahorra horas de problemas después.

## Paso 5.1 — Inicializar el proyecto con la IA

```
Para proyectos Next.js (stack principal), usar el template del repo:
Ver: D:\repo de software\16-code-templates\01-nextjs-project-structure.md
Y el protocolo completo en:
D:\repo de software\15-ai-operating-guide\08-protocolo-proyecto-nuevo.md

Decirle a tu asistente de IA (con el modelo que uses por defecto en tu IDE):
"Voy a iniciar un proyecto Next.js 14 con el stack estándar.
 Sigue exactamente el protocolo en:
 15-ai-operating-guide/08-protocolo-proyecto-nuevo.md
 
 Nombre del proyecto: [nombre]
 Features del MVP: [listar del product-brief.md]"

Esto crea automáticamente:
 → Estructura de carpetas completa
 → package.json con todas las dependencias correctas
 → lib/prisma.ts, lib/auth.ts, lib/utils.ts, lib/api-response.ts
 → middleware.ts con rutas protegidas
 → .env.example con todas las variables
 → next.config.js con security headers
```

## Paso 5.2 — Configurar el repositorio remoto

```bash
# Crear el repositorio en GitHub/GitLab (desde la web)
# Luego conectar:

git remote add origin https://github.com/[usuario]/[repo].git
git branch -M main
git push -u origin main

# Crear las ramas de trabajo
git checkout -b develop    # rama de desarrollo
git push origin develop

# Convención de ramas:
# main     → código en producción (nunca commitear directo)
# develop  → integración de features
# feature/[nombre] → desarrollo de un feature
# fix/[nombre]     → corrección de bug
# hotfix/[nombre]  → fix urgente en producción
```

## Paso 5.3 — Configurar variables de entorno

```bash
# Crear el archivo .env (NUNCA commitear este archivo)
cp .env.example .env

# Verificar que .env está en .gitignore
cat .gitignore | grep ".env"

# Editar .env con los valores reales
# Ejemplo:
DATABASE_URL="postgresql://user:password@localhost:5432/dbname"
JWT_SECRET="[generar con: openssl rand -base64 32]"
NODE_ENV="development"
PORT=3000
```

## Paso 5.4 — Configurar la base de datos (si aplica)

```bash
# Con Docker (recomendado para desarrollo local):

# Crear docker-compose.yml para servicios locales
# Decirle a la IA:
# "Crea un docker-compose.yml para desarrollo local con:
#  - PostgreSQL 16
#  - Redis (si se necesita)
#  - Variables de entorno desde el .env"

docker-compose up -d     # Levantar servicios
docker-compose ps        # Verificar que corren

# Correr migraciones
npm run db:migrate       # o el comando de tu ORM
npm run db:seed          # datos de prueba (si hay)
```

## Paso 5.5 — Verificar que todo funciona

```bash
# Instalar dependencias
npm install   # o pip install -r requirements.txt

# Correr el proyecto en modo desarrollo
npm run dev

# Verificar:
# ✅ El servidor inicia sin errores
# ✅ La BD conecta correctamente
# ✅ La ruta de health check responde: GET /health → 200 OK
# ✅ Los tests existentes pasan: npm test

# Hacer el primer commit real
git add -A
git commit -m "feat: initial project setup with [stack]"
git push origin develop
```

---

# FASE 6 — Desarrollo — Ciclos de Trabajo

> **Objetivo:** Construir el producto feature por feature, de forma verificable.
> Cada ciclo = 1 feature o 1 tarea del backlog.

## El Ciclo de Desarrollo (repetir para cada feature)

```
╔══════════════════════════════════════════╗
║  CICLO DE DESARROLLO — REPETIR           ║
╠══════════════════════════════════════════╣
║  1. ELEGIR el próximo ticket del backlog ║
║  2. ENTENDER qué se necesita hacer       ║
║  3. LEER el código existente relevante   ║
║  4. DESARROLLAR con la IA                ║
║  5. PROBAR manualmente                   ║
║  6. COMMIT y push                        ║
║  7. MARCAR como completado en el backlog ║
╚══════════════════════════════════════════╝
```

## Paso 6.1 — Iniciar cada sesión de trabajo

```
Al iniciar cada día de trabajo — PROTOCOLO FIJO:

1. BACKLOG: ¿qué viene ahora? (docs/backlog.md)
   → Elegir UN solo ticket. No dos. Uno.

2. LEER antes de tocar:
   → Abrir los archivos que vas a modificar
   → NO pedirle a la IA que escriba sin haberlos leído tú también

3. CONTEXTO A LA IA (copiar y adaptar):

   "Proyecto: [nombre] — Stack: Next.js 14 + Prisma + NextAuth + Tailwind
    Ticket: [descripción exacta del ticket]
    
    Archivos relevantes que ya existen:
    - [listar archivos que se van a tocar]
    
    Lo que ya funciona y NO debe romperse:
    - [describir]
    
    Consulta el repo de conocimiento si necesitas
    patrones de seguridad, templates de API routes o queries de Prisma."

4. MODELO: usa el que tengas disponible.
   Si la IA sugiere ⚠️ SUGERENCIA DE MODELO / MODO → valora cambiar solo para ese paso.

5. CICLO: implementar → probar → commit → siguiente ticket
```

## Paso 6.2 — Desarrollar con la IA (protocolo)

```
Para cada tarea, el proceso con la IA es:

PASO A — Leer antes de escribir
  "Antes de escribir código, lee estos archivos: [listarlos]"

PASO B — Planificar
  "¿Cuáles son los pasos para implementar esto sin romper lo existente?"

PASO C — Implementar
  "Ahora implementa el paso 1. Solo el paso 1."
  [verificar] → "Bien, ahora el paso 2."

PASO D — Verificar
  "Traza mentalmente el flujo completo. ¿Hay edge cases que no cubrimos?"

PASO E — Tests
  "Agrega un test para esta funcionalidad."

REGLAS DURANTE EL DESARROLLO:
  → Un feature a la vez
  → Probar MANUALMENTE cada endpoint/pantalla antes de continuar
  → Si algo falla: leer docs/15-ai-operating-guide/04-error-resolution-protocol.md
  → Si hay más de 2 errores seguidos: STOP y replantear
```

## Paso 6.3 — Convenciones de commits

```bash
# Formato: tipo(scope): descripción corta
# 
# Tipos:
#   feat     → nuevo feature
#   fix      → corrección de bug
#   style    → cambios de UI/CSS (sin lógica)
#   refactor → reestructuración de código (sin cambio de comportamiento)
#   test     → agregar o corregir tests
#   docs     → documentación
#   chore    → configuración, dependencias, CI

# Ejemplos:
git commit -m "feat(auth): implement JWT login and register endpoints"
git commit -m "fix(cart): resolve total calculation with discounts"
git commit -m "style(ui): update button colors to match design system"
git commit -m "test(orders): add integration tests for order creation flow"

# Al terminar un feature completo: merge a develop
git checkout develop
git merge feature/nombre-del-feature --no-ff
git push origin develop
git branch -d feature/nombre-del-feature
```

## Paso 6.4 — Checklist de cada feature antes de marcarlo como "done"

```
[ ] La funcionalidad hace lo que el ticket describe
[ ] Funciona en los casos normales (happy path)
[ ] Funciona cuando los inputs son inválidos (validación)
[ ] Funciona cuando el recurso no existe (404)
[ ] Funciona cuando el usuario no tiene permisos (403)
[ ] No rompe ningún feature que ya funcionaba
[ ] Hay al menos 1 test que cubre el caso principal
[ ] El código fue revisado visualmente (releer lo que escribiste)
[ ] El commit está hecho con mensaje descriptivo
[ ] El backlog está actualizado (ticket marcado como ✅)
```

---

# FASE 7 — Testing y Calidad

> **Objetivo:** Verificar que el producto funciona correctamente antes de lanzar.

## Paso 7.1 — Testing por capas

```
UNIT TESTS (unitarios):
  → Prioridad: lógica de negocio, cálculos, transformaciones
  → Herramientas: Jest (JS), Pytest (Python), JUnit (Java)
  → Meta: >70% coverage de la lógica de negocio

INTEGRATION TESTS (integración):
  → Prioridad: endpoints del API, flujos completos
  → Herramienta: Supertest (Node), httpx (Python)
  → Meta: todos los endpoints del MVP cubiertos

E2E TESTS (end-to-end):
  → Prioridad: flujos críticos del negocio
  → Herramienta: Playwright (web), Detox (mobile)
  → Meta: los 3-5 flujos más importantes del usuario

MANUAL TESTING:
  → Siempre antes del deploy
  → Seguir el script de pruebas: docs/test-script.md
```

## Paso 7.2 — Script de pruebas manuales

```markdown
# Guardar en docs/test-script.md

## Flujo 1: [Nombre del flujo crítico]

### Pasos:
1. Ir a [URL/pantalla]
2. [Acción del usuario]
3. Verificar: [qué debe verse]
4. [Siguiente acción]
5. Verificar: [resultado esperado]

### Edge cases a probar:
- [ ] Input vacío → debe mostrar [error X]
- [ ] Email inválido → debe mostrar [error Y]
- [ ] Sin conexión → debe mostrar [fallback Z]
- [ ] Sesión expirada → debe redirigir a login

## Flujo 2: [...]
```

## Paso 7.3 — Checklist de calidad pre-deploy

```
SEGURIDAD:
  [ ] No hay credenciales hardcodeadas en el código
  [ ] Las variables de entorno están en .env (no commiteadas)
  [ ] Los endpoints sensibles requieren autenticación
  [ ] Las queries SQL usan parámetros preparados
  [ ] El rate limiting está configurado en auth endpoints
  [ ] Los headers de seguridad están configurados (CORS, CSP, etc.)

PERFORMANCE:
  [ ] Las imágenes están optimizadas (WebP, dimensiones correctas)
  [ ] Las queries de BD tienen índices para los filtros más usados
  [ ] No hay N+1 queries en las listas
  [ ] El bundle de frontend está optimizado (code splitting)

ACCESIBILIDAD:
  [ ] Los inputs tienen labels
  [ ] Las imágenes tienen alt text
  [ ] El contraste de colores cumple WCAG AA
  [ ] Es navegable con teclado

ERRORES:
  [ ] Los mensajes de error son útiles para el usuario (no "Error 500")
  [ ] Los logs están configurados correctamente
  [ ] Hay alertas para errores críticos
```

---

# FASE 8 — Deploy y Lanzamiento

> **Objetivo:** Llevar el producto a producción de forma segura y verificada.

## Paso 8.1 — Preparar el ambiente de staging

```bash
# Staging = copia exacta de producción con datos de prueba
# NUNCA saltarse staging — siempre probar ahí antes de producción

# Variables de entorno de staging (separadas de producción)
# NODE_ENV=staging
# DATABASE_URL=postgresql://...staging-db...
```

## Paso 8.2 — Checklist de deploy

```
PRE-DEPLOY:
  [ ] Todos los tests pasan: npm test
  [ ] El build compila sin errores: npm run build
  [ ] Las variables de entorno de producción están configuradas
  [ ] Las migraciones de BD están probadas en staging
  [ ] Hay un plan de rollback (cómo deshacer si algo falla)
  [ ] El equipo/cliente está notificado del deploy

DURANTE EL DEPLOY:
  [ ] Monitorear logs durante el deploy
  [ ] Verificar que el servicio levantó sin errores
  [ ] Correr las migraciones de BD
  [ ] Smoke test: probar las 3 funciones más críticas

POST-DEPLOY (primeros 30 minutos):
  [ ] Monitorear error rate (debe ser < 1%)
  [ ] Monitorear latencia (P95 < 500ms)
  [ ] Verificar que los usuarios existentes pueden hacer login
  [ ] Verificar el flujo más crítico del negocio end-to-end
```

## Paso 8.3 — Opciones de hosting por tipo de proyecto

```
WEBSITES / WEB APPS (Frontend):
  → Vercel: vercel.com (deploy automático desde GitHub, gratis para proyectos personales)
  → Netlify: netlify.com (similar a Vercel)
  → GitHub Pages: para sitios estáticos

BACKEND / API:
  → Railway: railway.app (muy simple, incluye BD, buen free tier)
  → Render: render.com (similar a Railway)
  → Fly.io: fly.io (para apps con más tráfico)
  → AWS / GCP / Azure: para proyectos enterprise

BASE DE DATOS:
  → Supabase: supabase.com (PostgreSQL managed + auth + storage, gratis)
  → PlanetScale: para MySQL serverless
  → MongoDB Atlas: para MongoDB
  → Railway: también provee PostgreSQL

APPS MÓVILES:
  → iOS: App Store Connect (cuenta de developer $99/año)
  → Android: Google Play Console ($25 único)
  → Expo EAS: para apps con React Native (eas build + eas submit)

DOMINIO:
  → Namecheap, GoDaddy, o Google Domains
  → Configurar DNS hacia el hosting elegido
  → SSL/HTTPS: automático en Vercel, Netlify, Railway
```

---

# FASE 9 — Post-Lanzamiento y Mantenimiento

> **Objetivo:** Asegurar que el producto sigue funcionando y mejorando después del lanzamiento.

## Paso 9.1 — Monitoreo continuo

```
CONFIGURAR EL DÍA DEL LANZAMIENTO:

Alertas (gratuitas):
  → UptimeRobot (uptimerobot.com): alerta si el servicio cae
  → Sentry (sentry.io): alerta de errores en tiempo real con stack trace

Métricas que revisar semanalmente:
  → Error rate: ¿está subiendo?
  → Usuarios activos: ¿están usando el producto?
  → Features más usados: ¿qué usa la gente realmente?
  → Performance: ¿se está poniendo más lento?
```

## Paso 9.2 — Proceso de feedback

```
Recolectar feedback:
  → Hablar con 3-5 usuarios cada 2 semanas
  → Preguntar: "¿Qué es lo más frustrante de usar el producto?"
  → Preguntar: "¿Qué harías si esta función no existiera?"
  → Revisar los errores en Sentry: ¿hay bugs que los usuarios se topan seguido?

Procesar el feedback:
  → Agregar al backlog con prioridad
  → Distinguir: bug (arreglar YA) vs. mejora (planificar) vs. new feature (evaluar)
```

## Paso 9.3 — Ciclo de iteración

```
Cada 2 semanas (o la cadencia que funcione):
  1. Revisar el backlog ordenado por prioridad
  2. Elegir los 2-3 items más importantes
  3. VOLVER A LA FASE 6 (Ciclo de Desarrollo) para cada item
  4. Deploy del nuevo release
  5. Notificar a usuarios de novedades
```

## Paso 9.4 — Mantenimiento técnico mensual

```
[ ] Actualizar dependencias con vulnerabilidades: npm audit fix
[ ] Revisar que los backups de BD están funcionando
[ ] Revisar el costo del hosting (¿está creciendo inesperadamente?)
[ ] Revisar los logs de errores del mes
[ ] Revisar el performance (¿se está degradando?)
[ ] Renovar certificados SSL si no son automáticos
```

---

# 🔄 CÓMO USAR ESTA GUÍA DIARIAMENTE

## Al inicio de cada proyecto nuevo
```
1. Leer completa de Fase 0 a Fase 9 (toma 15 min)
2. Ir a la Fase 1 y empezar desde el Paso 1.1
```

## Al inicio de cada sesión de trabajo
```
1. Leer el checklist de revisión frecuente (arriba en el índice)
2. Identificar en qué Fase y Paso estás
3. Leer ese Paso completo antes de ejecutarlo
4. Decirle a la IA el contexto actual y qué necesitas
```

## Cuándo revisar una Fase completa
```
→ Antes de pasar a la siguiente Fase (confirmar que completaste la actual)
→ Si algo no está saliendo como esperabas
→ Si hay un nuevo miembro en el equipo
→ Si el alcance del proyecto cambió significativamente
```

---

# 📞 CÓMO PEDIRLE AYUDA A LA IA (PROMPT EFECTIVO)

```
Estructura del prompt efectivo para el asistente:

"Contexto del proyecto:
 - Nombre: [nombre]
 - Stack: [tech stack]
 - Fase actual: [Fase X, Paso Y de la guía]
 
 Lo que ya tenemos:
 - [archivo o funcionalidad existente relevante]
 
 Lo que necesito hacer:
 - [descripción específica y concreta]
 
 Restricciones:
 - [seguir el estilo X]
 - [no usar librería Y]
 - [compatible con versión Z]
 
 ¿Puedes ayudarme con esto paso a paso?"
```

---

---

# ⚡ CICLO RÁPIDO — RESUMEN EJECUTIVO

```
PROYECTO NUEVO:
  Fase 1 (Discovery) → Fase 2 (Brief) → Fase 3 (Arquitectura*)
  → Fase 5 (Setup con template) → Fase 6 (Desarrollo)
  *Opcional: usar un modelo fuerte en razonamiento para arquitectura; el resto con tu modelo habitual

SESIÓN DIARIA:
  1. Leer backlog → elegir 1 ticket
  2. Abrir archivos relevantes
  3. Dar contexto al asistente + usar MCP/RAG del repo si lo tienes configurado
  4. Implementar → probar → commit
  5. Si la IA sugiere ⚠️ SUGERENCIA DE MODELO → hacerle caso

ANTES DE CADA DEPLOY:
  Seguir: D:\repo de software\checklists\pre-deploy.md

CUANDO HAY UN BUG:
  Ver: D:\repo de software\08-debugging\01-debugging-guide.md
  Si es Prisma: D:\repo de software\08-debugging\02-errores-prisma.md
  Si no se resuelve en 3 intentos → cambiar a o1/o3

ARCHIVOS CLAVE:
  Templates:    D:\repo de software\16-code-templates\
  Checklists:   D:\repo de software\checklists\
  Seguridad:    D:\repo de software\05-security\01-referencia.md
  Modelos IA:   D:\repo de software\15-ai-operating-guide\09-modelos-debilidades-soluciones.md
  Nuevo proyecto: D:\repo de software\15-ai-operating-guide\08-protocolo-proyecto-nuevo.md
```

---

*Guía version 2.1 — Stack 2026: Next.js 14 + Prisma + NextAuth + shadcn/ui; asistente de IA y MCP/RAG opcional*
*Última actualización: Abril 2026*
