# Protocolo: Arrancar un Proyecto Nuevo desde Cero

> Seguir este orden EXACTO. No saltarse pasos. Cada paso tiene su razón.
> Tiempo estimado de setup completo: 45-90 minutos.

---

## FASE 1 — DEFINICIÓN (antes de escribir código)

### 1.1 Definir el proyecto en una oración
```
"Es una app que permite a [usuario] hacer [acción] para [beneficio]"
Ejemplo: "Es una app que permite a freelancers emitir facturas y cobrar a clientes"
```

### 1.2 Listar las entidades principales (máximo 5-7)
```
Ejemplo para SaaS de facturación:
- User (con roles: admin, accountant)
- Client (clientes del usuario)
- Invoice (facturas)
- InvoiceItem (líneas de factura)
- Payment (pagos registrados)
```

### 1.3 Listar las rutas principales
```
/ → Landing
/login → Auth
/register → Auth
/dashboard → Home del dashboard
/dashboard/clients → CRUD clientes
/dashboard/invoices → CRUD facturas
/dashboard/invoices/new → Crear factura
/dashboard/invoices/[id] → Ver factura
/api/clients → API REST
/api/invoices → API REST
```

### 1.4 Decidir el stack
```
Stack recomendado 2026:
- Framework: Next.js 14 App Router
- UI: shadcn/ui + Tailwind CSS
- Auth: NextAuth v4
- DB: PostgreSQL (Supabase)
- ORM: Prisma
- Forms: React Hook Form + Zod
- State: Zustand + TanStack Query
- Deploy: Vercel
- Email: Resend
- Pagos: Stripe (si aplica)
```

---

## FASE 2 — SETUP DEL PROYECTO

### 2.1 Crear el proyecto
```bash
npx create-next-app@latest nombre-proyecto \
  --typescript --tailwind --eslint --app \
  --src-dir --import-alias "@/*"

cd nombre-proyecto
```

### 2.2 Instalar dependencias esenciales
```bash
# UI:
npx shadcn@latest init
npx shadcn@latest add button card input label form dialog alert-dialog badge skeleton table tabs

# Auth + DB:
npm install next-auth@4 @auth/prisma-adapter
npm install prisma @prisma/client
npm install bcryptjs && npm install -D @types/bcryptjs

# Forms + Validación:
npm install react-hook-form @hookform/resolvers zod

# Estado + Datos:
npm install @tanstack/react-query zustand

# Utils:
npm install sonner next-themes lucide-react clsx tailwind-merge class-variance-authority

# Dev:
npm install -D @types/node
```

### 2.3 Inicializar Prisma
```bash
npx prisma init
# Edita .env con DATABASE_URL real
```

### 2.4 Crear archivos base
```bash
# Estructura mínima (copiar de 16-code-templates/01-nextjs-project-structure.md):
# - lib/prisma.ts
# - lib/auth.ts
# - lib/utils.ts
# - lib/api-response.ts
# - middleware.ts
# - types/next-auth.d.ts
# - app/api/auth/[...nextauth]/route.ts
# - components/providers.tsx
```

---

## FASE 3 — BASE DE DATOS

### 3.1 Definir el schema completo ANTES de codificar
```prisma
// prisma/schema.prisma
// Regla: definir TODOS los modelos antes de la primera migración
// Cambiar el schema después es costoso

// Incluir siempre en cada modelo:
// id        String   @id @default(cuid())
// createdAt DateTime @default(now())
// updatedAt DateTime @updatedAt
// deletedAt DateTime?  // soft delete
```

### 3.2 Primera migración
```bash
npx prisma migrate dev --name init
npx prisma generate
npx prisma db seed  # si tienes seed configurado
```

### 3.3 Verificar en Prisma Studio
```bash
npx prisma studio
# Ver que las tablas se crearon correctamente
```

---

## FASE 4 — AUTENTICACIÓN (siempre antes de features)

### 4.1 Copiar template de auth
```
Ver: 16-code-templates/03-auth-completo.md
- lib/auth.ts completo
- app/api/auth/[...nextauth]/route.ts
- app/(auth)/login/page.tsx
- app/(auth)/register/page.tsx
- middleware.ts con rutas protegidas
```

### 4.2 Verificar que funciona
```
1. npm run dev
2. Ir a /register → crear cuenta
3. Ir a /login → iniciar sesión
4. Verificar que /dashboard redirige a /login sin auth
5. Verificar que /dashboard carga con auth
```

---

## FASE 5 — LAYOUT DEL DASHBOARD

### 5.1 Copiar template de dashboard
```
Ver: 16-code-templates/04-dashboard-layout.md
- app/(dashboard)/layout.tsx
- components/dashboard/sidebar.tsx
- components/dashboard/header.tsx
```

### 5.2 Adaptar navegación
```ts
// En sidebar.tsx, actualizar el array navigation:
const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  // Agregar las rutas de TU proyecto aquí
]
```

---

## FASE 6 — FEATURES (una por una, en orden de valor)

Para CADA feature nueva, seguir este sub-protocolo:

```
1. Definir el schema de BD (si necesita cambios)
2. Crear migración: npx prisma migrate dev --name feature-name
3. Crear API Route o Server Action
4. Crear componentes UI
5. Probar end-to-end manualmente
6. Pasar al siguiente feature
```

### Checklist por feature (copiar de checklists/nueva-feature.md)
```
[ ] ¿Autenticación requerida? → getServerSession check
[ ] ¿Ownership del recurso? → verificar userId === session.user.id
[ ] ¿Input del usuario? → validar con Zod
[ ] ¿Loading state? → implementar
[ ] ¿Error state? → implementar
[ ] ¿Empty state? → implementar
[ ] ¿Revalidación de caché? → revalidatePath después de mutaciones
```

---

## FASE 7 — ANTES DE PRIMER DEPLOY

```bash
# 1. Build local sin errores:
npm run build

# 2. TypeScript limpio:
npx tsc --noEmit

# 3. Variables de entorno en Vercel:
vercel env add DATABASE_URL production
vercel env add NEXTAUTH_SECRET production
vercel env add NEXTAUTH_URL production

# 4. Migraciones en producción:
DATABASE_URL="..." npx prisma migrate deploy

# 5. Deploy:
vercel --prod
```

---

## ERRORES FRECUENTES AL ARRANCAR

| Error | Causa | Fix |
|-------|-------|-----|
| `NEXTAUTH_URL` incorrecto | URL de desarrollo en producción | Actualizar a dominio real |
| Prisma client not found | Falta `postinstall` en package.json | Agregar `"postinstall": "prisma generate"` |
| Too many connections | PrismaClient nuevo en cada request | Usar singleton en lib/prisma.ts |
| Middleware no protege rutas | Matcher mal configurado | Revisar `config.matcher` en middleware.ts |
| Hydration mismatch | Diferencia server/client en UI | Agregar `suppressHydrationWarning` o usar `useEffect` |
| `cookies()` sync error | Server Component usa cookies sin async | Agregar `await cookies()` |

---

## ORDEN DE PRIORIDAD DE ARCHIVOS DEL REPO

Cuando arranques un proyecto, consultar en este orden:

1. `16-code-templates/01-nextjs-project-structure.md` → estructura base
2. `16-code-templates/03-auth-completo.md` → auth
3. `16-code-templates/04-dashboard-layout.md` → UI base
4. `16-code-templates/02-crud-completo.md` → para cada entidad
5. `11-databases/06-prisma-avanzado.md` → queries y schema
6. `05-security/01-referencia.md` → seguridad en cada API route
7. `checklists/nueva-feature.md` → antes de cada feature
8. `checklists/pre-deploy.md` → antes de cada deploy
