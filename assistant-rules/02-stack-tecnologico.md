# STACK TECNOLÓGICO — VERSIONES Y DECISIONES

## Stack principal 2026

```
Framework:  Next.js 14 (App Router) — NO Pages Router
Lenguaje:   TypeScript 5.x estricto
Estilos:    Tailwind CSS + shadcn/ui
Auth:       NextAuth v4 + @auth/prisma-adapter
ORM:        Prisma 5.x
Base datos: PostgreSQL (Supabase o VPS propio)
Forms:      React Hook Form + Zod
Estado:     Zustand (global) + TanStack Query (servidor)
Email:      Resend + React Email
Pagos:      Stripe
Uploads:    UploadThing o Cloudflare R2
Toasts:     Sonner
Icons:      Lucide React
Deploy:     Vercel (gratis) o Hostinger VPS KVM ($6.49/mo)
```

## Estructura de archivos obligatoria

```
lib/prisma.ts       → singleton PrismaClient
lib/auth.ts         → authOptions completo
lib/utils.ts        → cn(), formatCurrency(), formatDate()
lib/api-response.ts → ok(), created(), badRequest(), unauthorized(), notFound(), conflict()
middleware.ts       → protección de rutas con matcher
types/next-auth.d.ts → extensión de tipos Session y JWT
```

## Dependencias — instalar siempre

```bash
# UI:
npx shadcn@latest init

# Core:
npm install next-auth@4 @auth/prisma-adapter prisma @prisma/client
npm install react-hook-form @hookform/resolvers zod
npm install @tanstack/react-query zustand
npm install sonner next-themes lucide-react
npm install clsx tailwind-merge class-variance-authority
npm install bcryptjs && npm install -D @types/bcryptjs

# postinstall en package.json:
"postinstall": "prisma generate"
```

## Proyectos legacy — React + Vite (ya existentes)

El usuario tiene proyectos anteriores en React + Vite. Al trabajar en ellos:

```
DETECTAR: ¿el proyecto tiene vite.config.ts o react-scripts?
  → SÍ → es proyecto legacy React/Vite, NO migrar automáticamente

REGLAS para proyectos legacy:
  - Mantener el stack existente (Vite + React Router)
  - NO sugerir migrar a Next.js salvo que el usuario lo pida explícitamente
  - Tailwind puede agregarse si no está: npm install -D tailwindcss postcss autoprefixer
  - shadcn/ui funciona con Vite: npx shadcn@latest init (seleccionar Vite)
  - Deploy: Hostinger compartido (npm run build → subir /dist por FTP)
            o Vercel (detecta Vite automáticamente)

CUÁNDO sugerir migrar a Next.js:
  - El proyecto necesita SSR, SEO avanzado o API routes
  - El cliente pide backend integrado
  - El proyecto va a crecer significativamente
  - NUNCA migrar sin confirmación explícita del usuario
```

## Convenciones de código

```
Archivos:     kebab-case (user-profile.tsx)
Componentes:  PascalCase (UserProfile)
Funciones:    camelCase (getUserById)
Constantes:   UPPER_SNAKE_CASE (MAX_FILE_SIZE)
Types/Interfaces: PascalCase con prefijo descriptivo
```
