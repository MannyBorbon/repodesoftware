# Template: Stripe — Checkout / PaymentIntent + webhook idempotente

> Integración servidor-centrada. **Nunca** expongas `STRIPE_SECRET_KEY` ni `STRIPE_WEBHOOK_SECRET` al cliente.
> Checklist de seguridad: **alexandria/chapters/be-011-payments-webhooks-checklist.md** (**BE-011**).

---

## Variables de entorno

| Variable | Dónde |
|----------|--------|
| `STRIPE_SECRET_KEY` | Solo servidor |
| `STRIPE_WEBHOOK_SECRET` | Verificación `stripe.webhooks.constructEvent` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | UI (Checkout redirect o Elements) |

---

## Prisma — eventos procesados (idempotencia)

```prisma
model ProcessedStripeEvent {
  id          String   @id @default(cuid())
  eventId     String   @unique
  type        String
  receivedAt  DateTime @default(now())
}
```

---

## Crear Checkout Session (Next Route Handler)

```typescript
// app/api/stripe/checkout/route.ts
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { z } from 'zod';

// Usa la apiVersion que documente tu paquete `stripe` instalado (package.json).
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const schema = z.object({
  orderId: z.string().cuid(),
  // line_items pueden venir de Order en BD, no del cliente sin validar
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: 'validation_error' } }, { status: 400 });
  }

  // const order = await loadOrderForUser(parsed.data.orderId, userId)
  // const session = await stripe.checkout.sessions.create({ ... })

  return NextResponse.json({ url: 'https://checkout.stripe.com/...' });
}
```

Adapta `apiVersion` a la [versión soportada](https://docs.stripe.com/sdks) por tu SDK instalado.

---

## Webhook — raw body + firma

En **Next.js**, la ruta del webhook debe leer el **cuerpo crudo** (`text()` o buffer) antes de `JSON.parse`, según documentación actual de Stripe + App Router.

```typescript
// app/api/webhooks/stripe/route.ts — patrón conceptual
import Stripe from 'stripe';
import { NextResponse } from 'next/server';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const sig = req.headers.get('stripe-signature');
  const rawBody = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig!, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return new NextResponse('Invalid signature', { status: 400 });
  }

  // if (await prisma.processedStripeEvent.findUnique({ where: { eventId: event.id } })) return NextResponse.json({ ok: true });

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      // prisma.$transaction: mark order PAID, insert ProcessedStripeEvent
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
```

Trata **duplicados** del mismo `event.id` devolviendo 200 sin re-ejecutar efectos secundarios.

---

## Rate limiting

- La URL del webhook es pública: aplica **BE-010** (Alexandria) con cuidado (Stripe tiene IPs conocidas; muchos equipos confían en firma + WAF).

---

## Suscripciones

- Modo `subscription` en Checkout; guarda `stripeCustomerId` y `stripeSubscriptionId` en tu modelo `Organization` o `User` (ver **06-saas-starter.md**).

---

## Pruebas locales

- Stripe CLI: `stripe listen --forward-to localhost:3000/api/webhooks/stripe` y secretos de test en `.env.local` (no commitear).

---

## Referencias

- **02-ecommerce-blocks.md** — pedidos y carrito.
- **01-auth-system.md** — usuario asociado al pago.
