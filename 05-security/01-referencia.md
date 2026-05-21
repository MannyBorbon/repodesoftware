# Seguridad Web — Referencia Completa

> Stack: Next.js 14 + Node.js + Prisma + PostgreSQL
> Regla IA: TODA implementación de auth, rutas API y manejo de datos debe pasar por este checklist.

---

## 1. OWASP TOP 10 — Implementación Práctica

### 1.1 Broken Access Control (A01) — El más crítico

```ts
// ❌ ERROR — verificar auth pero no ownership:
export async function DELETE(req, { params }) {
  const session = await getServerSession(authOptions)
  if (!session) return unauthorized()
  await prisma.post.delete({ where: { id: params.id } }) // ← cualquier usuario puede borrar cualquier post
}

// ✅ CORRECTO — verificar ownership:
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const post = await prisma.post.findUnique({ where: { id: params.id } })
  if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Verificar ownership O rol admin:
  if (post.authorId !== session.user.id && session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await prisma.post.delete({ where: { id: params.id } })
  return new NextResponse(null, { status: 204 })
}
```

---

### 1.2 SQL Injection (A03)

```ts
// ❌ ERROR CRÍTICO — concatenar input en query:
const email = req.body.email  // puede ser: "' OR '1'='1"
const result = await db.query(`SELECT * FROM users WHERE email = '${email}'`)

// ✅ CORRECTO — Prisma es seguro por defecto:
const user = await prisma.user.findUnique({ where: { email } })

// ✅ CORRECTO — raw queries con parámetros:
const users = await prisma.$queryRaw`SELECT * FROM users WHERE id = ${userId}`
// Prisma escapa automáticamente template literals en $queryRaw
```

---

### 1.3 XSS — Cross-Site Scripting (A03)

```tsx
// ❌ ERROR — renderizar HTML sin sanitizar:
<div dangerouslySetInnerHTML={{ __html: userInput }} />
<div dangerouslySetInnerHTML={{ __html: post.content }} />

// ✅ CORRECTO — sanitizar con DOMPurify antes de renderizar HTML:
import DOMPurify from 'isomorphic-dompurify'
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content) }} />

// ✅ MEJOR — usar texto plano cuando sea posible (React escapa automáticamente):
<div>{userInput}</div>  // ✅ React escapa <script> etc. automáticamente

// ✅ CSP Header para prevenir XSS inyectado:
// En next.config.js:
{
  key: 'Content-Security-Policy',
  value: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';"
}
```

---

### 1.4 CSRF — Cross-Site Request Forgery

```ts
// Next.js App Router está protegido de CSRF por defecto para Server Actions
// porque verifica Origin header automáticamente.

// Para API Routes manuales, verificar origen:
export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin')
  const allowedOrigins = [process.env.NEXT_PUBLIC_APP_URL]

  if (!allowedOrigins.includes(origin)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  // ...
}

// Configuración en next.config.js:
experimental: {
  serverActions: {
    allowedOrigins: ['localhost:3000', 'miapp.com'],
  },
}
```

---

### 1.5 Cryptographic Failures (A02)

```ts
// ❌ ERROR CRÍTICO — passwords en texto plano:
await prisma.user.create({ data: { email, password } })

// ❌ ERROR — MD5 o SHA1 son vulnerables:
const hashed = crypto.createHash('md5').update(password).digest('hex')

// ✅ CORRECTO — bcrypt con mínimo 12 rounds:
import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 12
const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS)

// Verificar:
const isValid = await bcrypt.compare(inputPassword, storedHash)
if (!isValid) return invalidCredentials()

// ❌ ERROR — datos sensibles sin encriptar en BD:
// Guardar número de tarjeta, SSN, etc. en texto plano

// ✅ CORRECTO — encriptar datos sensibles:
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto'

function encrypt(text: string): string {
  const iv = randomBytes(16)
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(process.env.ENCRYPTION_KEY, 'hex'), iv)
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`
}
```

---

## 2. AUTENTICACIÓN SEGURA

### 2.1 JWT — Implementación Correcta

```ts
// ❌ ERROR CRÍTICO — JWT en localStorage:
localStorage.setItem('token', jwt)  // accesible por JavaScript → vulnerable a XSS

// ✅ CORRECTO — JWT en HttpOnly Cookie:
import { serialize } from 'cookie'

response.setHeader('Set-Cookie', serialize('token', jwt, {
  httpOnly: true,       // inaccesible desde JavaScript
  secure: process.env.NODE_ENV === 'production',  // solo HTTPS en prod
  sameSite: 'strict',   // protección CSRF
  maxAge: 60 * 60 * 24, // 1 día en segundos
  path: '/',
}))

// ✅ CORRECTO — con NextAuth (recomendado, maneja todo automáticamente):
// nextauth guarda session en HttpOnly cookie por defecto
```

### 2.2 NextAuth — Configuración Segura

```ts
// lib/auth.ts
import { AuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import { prisma } from './prisma'
import bcrypt from 'bcryptjs'

export const authOptions: AuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        })

        if (!user || !user.password) return null

        const isValid = await bcrypt.compare(credentials.password, user.password)
        if (!isValid) return null

        return { id: user.id, email: user.email, name: user.name, role: user.role }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.role = token.role as string
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
}
```

### 2.3 Rate Limiting en Auth

```ts
// lib/rate-limit.ts
import { LRUCache } from 'lru-cache'

type Options = {
  uniqueTokenPerInterval?: number
  interval?: number
}

export function rateLimit(options: Options = {}) {
  const tokenCache = new LRUCache<string, number[]>({
    max: options.uniqueTokenPerInterval || 500,
    ttl: options.interval || 60000,
  })

  return {
    check: (limit: number, token: string) => {
      const tokenCount = tokenCache.get(token) || [0]
      if (tokenCount[0] === 0) tokenCache.set(token, tokenCount)
      tokenCount[0]++
      if (tokenCount[0] > limit) throw new Error('Rate limit exceeded')
    },
  }
}

// Uso en API Route de login:
const limiter = rateLimit({ interval: 60 * 1000, uniqueTokenPerInterval: 500 })

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') ?? 'anonymous'

  try {
    limiter.check(5, ip)  // máximo 5 intentos por minuto por IP
  } catch {
    return NextResponse.json({ error: 'Too many attempts' }, { status: 429 })
  }
  // ...
}
```

---

## 3. AUTORIZACIÓN — RBAC

```ts
// types/auth.ts
export type Role = 'admin' | 'moderator' | 'user'

export const PERMISSIONS = {
  'posts:create': ['user', 'moderator', 'admin'],
  'posts:delete:own': ['user', 'moderator', 'admin'],
  'posts:delete:any': ['moderator', 'admin'],
  'users:manage': ['admin'],
  'settings:manage': ['admin'],
} as const

export type Permission = keyof typeof PERMISSIONS

export function hasPermission(role: Role, permission: Permission): boolean {
  return PERMISSIONS[permission].includes(role)
}

// Uso en API:
export async function DELETE(req: NextRequest, { params }) {
  const session = await getServerSession(authOptions)
  if (!session) return unauthorized()

  const post = await prisma.post.findUnique({ where: { id: params.id } })
  if (!post) return notFound()

  const canDeleteOwn = hasPermission(session.user.role, 'posts:delete:own') && post.authorId === session.user.id
  const canDeleteAny = hasPermission(session.user.role, 'posts:delete:any')

  if (!canDeleteOwn && !canDeleteAny) return forbidden()

  await prisma.post.delete({ where: { id: params.id } })
  return new NextResponse(null, { status: 204 })
}
```

---

## 4. SECURITY HEADERS

```js
// next.config.js
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',  // HSTS — forzar HTTPS
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',  // prevenir clickjacking
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',  // prevenir MIME sniffing
  },
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",  // unsafe-eval necesario para Next.js dev
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self'",
      "connect-src 'self' https://**.supabase.co",
    ].join('; '),
  },
]

module.exports = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ]
  },
}
```

---

## 5. VALIDACIÓN Y SANITIZACIÓN DE INPUTS

```ts
// ✅ SIEMPRE validar con Zod antes de usar cualquier input:
import { z } from 'zod'

const createPostSchema = z.object({
  title: z.string()
    .min(3, 'Mínimo 3 caracteres')
    .max(200, 'Máximo 200 caracteres')
    .trim(),
  content: z.string()
    .min(10, 'Mínimo 10 caracteres')
    .max(50000, 'Máximo 50,000 caracteres'),
  slug: z.string()
    .regex(/^[a-z0-9-]+$/, 'Solo letras minúsculas, números y guiones')
    .max(100),
  published: z.boolean().default(false),
  // NUNCA incluir: authorId, createdAt, id — el usuario no debe setearlos
})

// En API Route:
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })

  const result = createPostSchema.safeParse(body)
  if (!result.success) {
    return NextResponse.json({
      error: 'Validation failed',
      details: result.error.flatten().fieldErrors,
    }, { status: 400 })
  }

  // Solo usar result.data — nunca body directamente
  const post = await prisma.post.create({
    data: {
      ...result.data,
      authorId: session.user.id,  // del servidor, no del cliente
    },
  })
}
```

---

## 6. SECRETS Y VARIABLES DE ENTORNO

```bash
# ✅ REGLAS de variables de entorno:
# NEXT_PUBLIC_* → visible en cliente (NUNCA secrets)
# Sin NEXT_PUBLIC_ → solo servidor

# .env.local (NUNCA commitear):
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="min-32-chars-random-string"
NEXTAUTH_URL="http://localhost:3000"
JWT_SECRET="another-min-32-chars-string"
GOOGLE_CLIENT_SECRET="..."
STRIPE_SECRET_KEY="sk_..."
ENCRYPTION_KEY="64-hex-chars-for-aes-256"

# .env.example (SÍ commitear — template):
DATABASE_URL=""
NEXTAUTH_SECRET=""
NEXTAUTH_URL=""

# .gitignore — SIEMPRE incluir:
.env
.env.local
.env*.local
```

```ts
// ✅ Validar variables de entorno al startup:
import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(32),
  NEXTAUTH_URL: z.string().url(),
  NODE_ENV: z.enum(['development', 'production', 'test']),
})

// Lanza error inmediato si falta alguna variable:
export const env = envSchema.parse(process.env)
```

---

## 7. MANEJO SEGURO DE ERRORES

```ts
// ❌ ERROR — exponer detalles internos en producción:
catch (error) {
  return NextResponse.json({
    error: error.message,      // puede exponer rutas de archivos, queries SQL, etc.
    stack: error.stack,        // expone estructura interna
    query: error.query,        // expone la query SQL que falló
  }, { status: 500 })
}

// ✅ CORRECTO — mensaje genérico en prod, detalle en dev:
catch (error) {
  console.error('API Error:', error)  // log interno completo

  const isDev = process.env.NODE_ENV === 'development'
  return NextResponse.json({
    error: isDev ? error.message : 'Internal server error',
  }, { status: 500 })
}

// ✅ CORRECTO — diferentes errores, diferentes status:
function unauthorized() {
  return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
}
function forbidden() {
  return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
}
function notFound(resource = 'Resource') {
  return NextResponse.json({ error: `${resource} not found` }, { status: 404 })
}
```

---

## 8. CHECKLIST DE SEGURIDAD RÁPIDO

| Item | Verificar |
|------|-----------|
| Passwords | ¿Usando bcrypt con ≥12 rounds? |
| JWT/Session | ¿En HttpOnly cookie, no localStorage? |
| API Routes | ¿Verificando autenticación Y autorización? |
| Ownership | ¿Verificando que el recurso pertenece al usuario? |
| Inputs | ¿Validando con Zod antes de usar? |
| SQL | ¿Usando Prisma o queries parametrizadas? |
| Secrets | ¿Variables sensibles sin NEXT_PUBLIC_? |
| .gitignore | ¿.env en .gitignore? |
| Headers | ¿Security headers en next.config.js? |
| Errores | ¿Mensajes genéricos en producción? |
