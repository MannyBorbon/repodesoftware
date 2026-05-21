# Stripe — Pagos en Next.js 14

> Stack: Stripe SDK + Next.js App Router + Prisma
> Regla IA: NUNCA procesar pagos sin webhook de confirmación. El cliente NUNCA es fuente de verdad.

---

## 1. SETUP

```bash
npm install stripe @stripe/stripe-js @stripe/react-stripe-js
```

```bash
# .env.local:
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

---

## 2. CLIENTE STRIPE — Singleton

```ts
// lib/stripe.ts
import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
  typescript: true,
})
```

---

## 3. CHECKOUT SESSION — Crear pago

```ts
// app/api/checkout/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const checkoutSchema = z.object({
  priceId: z.string(),
  successUrl: z.string().url().optional(),
  cancelUrl: z.string().url().optional(),
})

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { priceId, successUrl, cancelUrl } = checkoutSchema.parse(body)

  // Buscar o crear customer en Stripe:
  let customerId = session.user.stripeCustomerId

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: session.user.email!,
      name: session.user.name!,
      metadata: { userId: session.user.id },
    })
    customerId = customer.id

    await prisma.user.update({
      where: { id: session.user.id },
      data: { stripeCustomerId: customerId },
    })
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',  // o 'payment' para pago único
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: successUrl ?? `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
    cancel_url: cancelUrl ?? `${process.env.NEXT_PUBLIC_APP_URL}/pricing`,
    metadata: { userId: session.user.id },
    subscription_data: {
      metadata: { userId: session.user.id },
    },
  })

  return NextResponse.json({ url: checkoutSession.url })
}
```

---

## 4. WEBHOOK — Fuente de verdad

```ts
// app/api/webhooks/stripe/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import Stripe from 'stripe'

// CRÍTICO: deshabilitar bodyParser para webhooks
export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.CheckoutSession
        await handleCheckoutCompleted(session)
        break
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        await handleSubscriptionChange(subscription)
        break
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        await handleSubscriptionCanceled(subscription)
        break
      }
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        await handlePaymentFailed(invoice)
        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error(`Error handling webhook ${event.type}:`, error)
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}

async function handleCheckoutCompleted(session: Stripe.CheckoutSession) {
  const userId = session.metadata?.userId
  if (!userId) return

  await prisma.user.update({
    where: { id: userId },
    data: {
      subscriptionStatus: 'ACTIVE',
      stripeSubscriptionId: session.subscription as string,
    },
  })
}

async function handleSubscriptionChange(subscription: Stripe.Subscription) {
  const userId = subscription.metadata?.userId
  if (!userId) return

  const status = subscription.status === 'active' ? 'ACTIVE' :
    subscription.status === 'past_due' ? 'PAST_DUE' : 'INACTIVE'

  await prisma.user.update({
    where: { id: userId },
    data: {
      subscriptionStatus: status,
      subscriptionPeriodEnd: new Date(subscription.current_period_end * 1000),
    },
  })
}

async function handleSubscriptionCanceled(subscription: Stripe.Subscription) {
  const userId = subscription.metadata?.userId
  if (!userId) return

  await prisma.user.update({
    where: { id: userId },
    data: {
      subscriptionStatus: 'CANCELED',
      stripeSubscriptionId: null,
    },
  })
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  // Notificar al usuario por email
  const customer = await stripe.customers.retrieve(invoice.customer as string)
  if (customer.deleted) return
  // await sendPaymentFailedEmail(customer.email!)
}
```

---

## 5. BOTÓN DE CHECKOUT — Client Component

```tsx
// components/checkout-button.tsx
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function CheckoutButton({ priceId, children }: { priceId: string; children: React.ReactNode }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleCheckout() {
    setLoading(true)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId }),
      })
      const { url, error } = await res.json()
      if (error) throw new Error(error)
      router.push(url)
    } catch (err) {
      console.error('Checkout error:', err)
      alert('Error al procesar el pago. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleCheckout}
      disabled={loading}
      className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
    >
      {loading ? 'Procesando...' : children}
    </button>
  )
}
```

---

## 6. PORTAL DE GESTIÓN — Cancelar/cambiar plan

```ts
// app/api/billing-portal/route.ts
import { stripe } from '@/lib/stripe'
import { getServerSession } from 'next-auth'

export async function POST() {
  const session = await getServerSession(authOptions)
  if (!session?.user.stripeCustomerId) return unauthorized()

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: session.user.stripeCustomerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
  })

  return NextResponse.json({ url: portalSession.url })
}
```

---

## 7. PRUEBAS EN DESARROLLO

```bash
# Instalar Stripe CLI:
# https://stripe.com/docs/stripe-cli

# Escuchar webhooks localmente:
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Tarjetas de prueba:
# 4242 4242 4242 4242 → pago exitoso
# 4000 0000 0000 9995 → pago rechazado
# 4000 0025 0000 3155 → requiere 3D Secure
```
