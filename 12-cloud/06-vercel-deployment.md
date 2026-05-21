# Vercel — Deploy de Next.js 14

> Guía completa para deploy, variables de entorno, dominios y optimización en Vercel.

---

## 1. SETUP INICIAL

```bash
npm install -g vercel
vercel login
vercel          # primer deploy (te hace preguntas)
vercel --prod   # deploy a producción
```

### vercel.json — configuración del proyecto
```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["iad1"],
  "functions": {
    "app/api/**": {
      "maxDuration": 30
    }
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-Content-Type-Options", "value": "nosniff" }
      ]
    }
  ]
}
```

---

## 2. VARIABLES DE ENTORNO

```bash
# Agregar variable desde CLI:
vercel env add DATABASE_URL production
vercel env add NEXTAUTH_SECRET production
vercel env add NEXTAUTH_SECRET preview

# Ver variables existentes:
vercel env ls

# Descargar .env desde Vercel para desarrollo local:
vercel env pull .env.local
```

### Variables críticas para Next.js + NextAuth
```bash
# En Vercel Dashboard → Project → Settings → Environment Variables:

# PRODUCCIÓN:
DATABASE_URL          → postgresql://...     (Supabase connection pooler)
NEXTAUTH_SECRET       → string de 64 chars random
NEXTAUTH_URL          → https://tudominio.com
NEXT_PUBLIC_APP_URL   → https://tudominio.com

# PREVIEW (branches de PR):
DATABASE_URL          → postgresql://... (misma o BD de staging)
NEXTAUTH_URL          → https://tu-proyecto-git-main-tuusuario.vercel.app
```

---

## 3. SUPABASE + VERCEL — Conexión Correcta

```bash
# ❌ ERROR COMÚN — usar la connection string directa en Vercel:
# La conexión directa tiene límite de 100 conexiones y falla con serverless

# ✅ CORRECTO — usar Transaction Pooler (puerto 6543):
# En Supabase → Connect → Transaction Pooler
DATABASE_URL="postgres://postgres.xxx:password@aws-0-us-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"

# Y agregar en schema.prisma:
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")  # para migraciones
}

# DIRECT_URL = connection directa (sin pooler) — solo para prisma migrate
DIRECT_URL="postgres://postgres.xxx:password@aws-0-us-west-1.pooler.supabase.com:5432/postgres"
```

---

## 4. DOMINIOS PERSONALIZADOS

```bash
# Desde CLI:
vercel domains add tudominio.com

# Configurar DNS en tu proveedor:
# Tipo A   → 76.76.21.21         (IP de Vercel)
# Tipo CNAME → cname.vercel-dns.com  (para subdominios)

# Verificar:
vercel domains inspect tudominio.com
```

---

## 5. PRISMA EN VERCEL — Configuración

```bash
# package.json — generar cliente en build:
{
  "scripts": {
    "postinstall": "prisma generate",
    "build": "prisma generate && next build"
  }
}
```

```bash
# Correr migraciones en producción ANTES del deploy:
DATABASE_URL="..." npx prisma migrate deploy

# O con Vercel CLI:
vercel env pull .env.production.local
npx prisma migrate deploy
```

---

## 6. PREVIEW DEPLOYMENTS — Por rama/PR

```yaml
# Cada PR genera una URL única automáticamente en Vercel
# Para que funcione NextAuth en previews, agregar en vercel.json:
{
  "env": {
    "NEXTAUTH_URL": "https://tu-proyecto-git-${VERCEL_GIT_COMMIT_REF}-usuario.vercel.app"
  }
}

# O en authOptions, usar VERCEL_URL:
# lib/auth.ts
const baseUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : process.env.NEXTAUTH_URL

export const authOptions: AuthOptions = {
  // ...
  callbacks: {
    async redirect({ url, baseUrl: base }) {
      return url.startsWith(base) ? url : base
    }
  }
}
```

---

## 7. EDGE FUNCTIONS vs SERVERLESS

```ts
// Serverless (default) — Node.js completo, hasta 250MB:
export const runtime = 'nodejs'  // default, no necesitas escribirlo

// Edge — V8, 1MB límite, latencia ultra baja, sin Node APIs:
export const runtime = 'edge'

// ✅ Usar Edge para:
// - Middleware (siempre corre en edge)
// - API routes simples de auth
// - Redirects y rewrites

// ✅ Usar Serverless para:
// - Prisma (necesita Node.js)
// - Procesamiento de archivos
// - Librerías que usan fs, crypto
```

---

## 8. MONITOREO Y LOGS

```bash
# Ver logs en tiempo real:
vercel logs tu-proyecto --follow

# Ver logs de función específica:
vercel logs tu-proyecto --function=api/users

# Errores recientes:
vercel logs tu-proyecto --error
```

### Analytics — activar en next.config.js
```js
module.exports = {
  // Web Vitals automático con Vercel:
  experimental: {
    webVitalsAttribution: ['CLS', 'LCP', 'FID', 'FCP', 'TTFB', 'INP'],
  },
}
```

---

## 9. CHECKLIST PRE-DEPLOY VERCEL

- [ ] `npm run build` pasa sin errores localmente
- [ ] Variables de entorno agregadas en Vercel Dashboard
- [ ] `DATABASE_URL` usa Transaction Pooler (puerto 6543) para Supabase
- [ ] `NEXTAUTH_URL` apunta al dominio de producción
- [ ] `prisma migrate deploy` corrido antes del deploy
- [ ] `postinstall: prisma generate` en package.json
- [ ] Dominio personalizado configurado con DNS correcto
- [ ] `vercel.json` con `maxDuration` en rutas de API lentas
