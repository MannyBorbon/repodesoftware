# Template: SaaS Starter Completo

> Estructura y código base para una app SaaS con suscripciones, multi-tenant y dashboard.

---

## ESTRUCTURA DE CARPETAS

```
saas-app/
├── app/
│   ├── (marketing)/          # rutas públicas
│   │   ├── page.tsx          # landing
│   │   ├── pricing/page.tsx
│   │   └── blog/page.tsx
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)/          # rutas protegidas
│   │   ├── layout.tsx
│   │   ├── page.tsx          # home dashboard
│   │   ├── settings/
│   │   │   ├── page.tsx
│   │   │   ├── billing/page.tsx
│   │   │   └── team/page.tsx
│   │   └── [feature]/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── webhooks/stripe/route.ts
│   │   └── [resource]/route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                   # shadcn
│   ├── dashboard/
│   ├── marketing/
│   └── shared/
├── lib/
│   ├── prisma.ts
│   ├── auth.ts
│   ├── stripe.ts
│   ├── email.ts
│   ├── utils.ts
│   └── api-response.ts
├── actions/
├── hooks/
├── stores/
├── types/
└── prisma/
    ├── schema.prisma
    └── seed.ts
```

---

## SCHEMA PRISMA — SaaS Completo

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

enum Role {
  OWNER
  ADMIN
  MEMBER
}

enum SubscriptionStatus {
  ACTIVE
  PAST_DUE
  CANCELED
  TRIALING
  INACTIVE
}

enum Plan {
  FREE
  PRO
  ENTERPRISE
}

model User {
  id        String    @id @default(cuid())
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?

  email     String  @unique
  name      String
  password  String?
  avatar    String?
  active    Boolean @default(true)

  // Stripe:
  stripeCustomerId   String? @unique
  subscriptionId     String? @unique
  subscriptionStatus SubscriptionStatus @default(INACTIVE)
  subscriptionPeriodEnd DateTime?
  plan               Plan @default(FREE)

  // Relaciones:
  memberships  TeamMember[]
  ownedTeams   Team[]       @relation("TeamOwner")
  sessions     Session[]

  @@index([email])
  @@map("users")
}

// Multi-tenant: cada Team es una organización
model Team {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  name     String
  slug     String   @unique
  logo     String?
  plan     Plan     @default(FREE)

  ownerId  String
  owner    User     @relation("TeamOwner", fields: [ownerId], references: [id])
  members  TeamMember[]

  @@index([slug])
  @@map("teams")
}

model TeamMember {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())

  role   Role   @default(MEMBER)
  userId String
  teamId String

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  team Team @relation(fields: [teamId], references: [id], onDelete: Cascade)

  @@unique([userId, teamId])
  @@index([teamId])
  @@map("team_members")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
  @@map("verification_tokens")
}

model PasswordResetToken {
  id      String   @id @default(cuid())
  email   String   @unique
  token   String   @unique
  expires DateTime

  @@map("password_reset_tokens")
}

model AuditLog {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())

  action   String
  resource String
  targetId String?
  actorId  String
  teamId   String?
  metadata Json?

  @@index([actorId])
  @@index([teamId])
  @@map("audit_logs")
}
```

---

## LANDING PAGE — Estructura

```tsx
// app/(marketing)/page.tsx
import { Navbar } from '@/components/marketing/navbar'
import { Hero } from '@/components/marketing/hero'
import { Features } from '@/components/marketing/features'
import { Pricing } from '@/components/marketing/pricing'
import { FAQ } from '@/components/marketing/faq'
import { Footer } from '@/components/marketing/footer'

export default function LandingPage() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Features />
      <Pricing />
      <FAQ />
      <Footer />
    </main>
  )
}
```

```tsx
// components/marketing/hero.tsx
import Link from 'next/link'
import { ArrowRight, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-white pt-24 pb-16">
      <div className="mx-auto max-w-6xl px-6 text-center">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm text-blue-700">
          <Star className="h-3.5 w-3.5" />
          Nuevo: integración con Stripe
        </div>

        {/* Headline */}
        <h1 className="mx-auto max-w-3xl text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl">
          La herramienta que{' '}
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            tu equipo necesita
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
          Descripción del producto en 1-2 oraciones. Qué hace y por qué importa.
        </p>

        {/* CTAs */}
        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Button asChild size="lg" className="gap-2">
            <Link href="/register">
              Empezar gratis
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/demo">Ver demo</Link>
          </Button>
        </div>

        {/* Social proof */}
        <p className="mt-8 text-sm text-gray-500">
          Usado por <strong>500+</strong> equipos · No se requiere tarjeta de crédito
        </p>
      </div>
    </section>
  )
}
```

---

## PRICING PAGE

```tsx
// components/marketing/pricing.tsx
'use client'
import { useState } from 'react'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CheckoutButton } from '@/components/checkout-button'
import { cn } from '@/lib/utils'

const plans = [
  {
    name: 'Free',
    price: { monthly: 0, yearly: 0 },
    description: 'Para empezar',
    priceId: { monthly: '', yearly: '' },
    features: ['5 proyectos', '1 usuario', 'Soporte por email'],
    cta: 'Empezar gratis',
    popular: false,
  },
  {
    name: 'Pro',
    price: { monthly: 29, yearly: 24 },
    description: 'Para equipos en crecimiento',
    priceId: {
      monthly: process.env.NEXT_PUBLIC_STRIPE_PRO_MONTHLY_PRICE_ID!,
      yearly: process.env.NEXT_PUBLIC_STRIPE_PRO_YEARLY_PRICE_ID!,
    },
    features: ['Proyectos ilimitados', '10 usuarios', 'Soporte prioritario', 'Analytics'],
    cta: 'Empezar Pro',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: { monthly: 99, yearly: 79 },
    description: 'Para grandes organizaciones',
    priceId: {
      monthly: process.env.NEXT_PUBLIC_STRIPE_ENTERPRISE_MONTHLY_PRICE_ID!,
      yearly: process.env.NEXT_PUBLIC_STRIPE_ENTERPRISE_YEARLY_PRICE_ID!,
    },
    features: ['Todo en Pro', 'Usuarios ilimitados', 'SSO/SAML', 'SLA 99.9%', 'Onboarding dedicado'],
    cta: 'Contactar ventas',
    popular: false,
  },
]

export function Pricing() {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly')

  return (
    <section id="pricing" className="py-24 bg-gray-50">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900">Precios simples y transparentes</h2>

          {/* Toggle mensual/anual */}
          <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-gray-200 bg-white p-1">
            <button
              onClick={() => setBilling('monthly')}
              className={cn('rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                billing === 'monthly' ? 'bg-gray-900 text-white' : 'text-gray-600')}
            >
              Mensual
            </button>
            <button
              onClick={() => setBilling('yearly')}
              className={cn('rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                billing === 'yearly' ? 'bg-gray-900 text-white' : 'text-gray-600')}
            >
              Anual
              <span className="ml-1.5 rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
                -20%
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {plans.map(plan => (
            <div
              key={plan.name}
              className={cn(
                'relative rounded-2xl bg-white p-8 border',
                plan.popular ? 'border-blue-600 ring-2 ring-blue-600' : 'border-gray-200'
              )}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="rounded-full bg-blue-600 px-4 py-1 text-xs font-semibold text-white">
                    Más popular
                  </span>
                </div>
              )}

              <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
              <p className="mt-1 text-sm text-gray-500">{plan.description}</p>

              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-gray-900">
                  ${plan.price[billing]}
                </span>
                <span className="text-gray-500">/mes</span>
              </div>

              <ul className="mt-8 space-y-3">
                {plan.features.map(feature => (
                  <li key={feature} className="flex items-center gap-3 text-sm text-gray-600">
                    <Check className="h-4 w-4 text-green-500 shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                {plan.price[billing] === 0 ? (
                  <Button asChild className="w-full" variant={plan.popular ? 'default' : 'outline'}>
                    <a href="/register">{plan.cta}</a>
                  </Button>
                ) : (
                  <CheckoutButton priceId={plan.priceId[billing]}>
                    {plan.cta}
                  </CheckoutButton>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

---

## GATE DE PLAN — Bloquear features por suscripción

```tsx
// components/plan-gate.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'

type Plan = 'FREE' | 'PRO' | 'ENTERPRISE'

const PLAN_HIERARCHY: Record<Plan, number> = {
  FREE: 0, PRO: 1, ENTERPRISE: 2,
}

interface PlanGateProps {
  requiredPlan: Plan
  children: React.ReactNode
  fallback?: React.ReactNode
}

export async function PlanGate({ requiredPlan, children, fallback }: PlanGateProps) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { plan: true },
  })

  const userPlanLevel = PLAN_HIERARCHY[user?.plan ?? 'FREE']
  const requiredLevel = PLAN_HIERARCHY[requiredPlan]

  if (userPlanLevel >= requiredLevel) return <>{children}</>

  if (fallback) return <>{fallback}</>

  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-12 text-center">
      <h3 className="text-lg font-semibold text-gray-900">Requiere plan {requiredPlan}</h3>
      <p className="mt-2 text-sm text-gray-500">Actualiza tu plan para acceder a esta función.</p>
      <a href="/dashboard/settings/billing"
        className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
        Ver planes
      </a>
    </div>
  )
}

// Uso:
<PlanGate requiredPlan="PRO">
  <AdvancedAnalytics />
</PlanGate>
```

---

## VARIABLES DE ENTORNO — SaaS completo

```bash
# .env.example
DATABASE_URL=""
DIRECT_URL=""

NEXTAUTH_SECRET=""
NEXTAUTH_URL="http://localhost:3000"

GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Stripe:
STRIPE_SECRET_KEY=""
STRIPE_WEBHOOK_SECRET=""
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=""
NEXT_PUBLIC_STRIPE_PRO_MONTHLY_PRICE_ID=""
NEXT_PUBLIC_STRIPE_PRO_YEARLY_PRICE_ID=""
NEXT_PUBLIC_STRIPE_ENTERPRISE_MONTHLY_PRICE_ID=""

# Email:
RESEND_API_KEY=""
EMAIL_FROM="noreply@tudominio.com"
```
