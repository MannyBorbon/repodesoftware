# Template: Email transaccional — Resend (u otro HTTP API)

> Envío desde **route handlers** o **server actions** de Next, nunca desde el bundle del cliente con API key.
> Push móvil: ver **../13-mobile/** y proveedor (FCM / Expo Notifications); este archivo se centra en **email**.

---

## Variables de entorno

| Variable | Uso |
|----------|-----|
| `RESEND_API_KEY` | Solo servidor |
| `EMAIL_FROM` | Dominio verificado en Resend (`Onboarding <onboarding@resend.dev>` solo en dev) |

---

## Cliente Resend (servidor)

```typescript
// lib/email.ts
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendWelcomeEmail(to: string, name: string) {
  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to,
    subject: 'Bienvenido',
    html: `<p>Hola ${escapeHtml(name)},</p><p>Tu cuenta está lista.</p>`,
  });
  if (error) throw new Error(error.message);
}

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}
```

---

## Plantillas React Email (opcional)

- Paquete `@react-email/components` para componer HTML en TSX; render a string con `render()` y pasar a `resend.emails.send({ react: ... })` según [documentación Resend](https://resend.com/docs).

---

## Cola y reintentos

- Para volumen alto o SLA: tabla `OutboxEmail` + worker (cron, queue) en lugar de `await send` en la request crítica del usuario.
- Idempotencia: `messageId` único por evento de negocio (`user.created` + `userId`).

---

## Route handler de contacto público

```typescript
// app/api/contact/route.ts
import { NextResponse } from 'next/server';
import { z } from 'zod';

const schema = z.object({
  email: z.string().email(),
  message: z.string().min(10).max(5000),
});

export async function POST(req: Request) {
  const body = schema.safeParse(await req.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ error: { code: 'validation_error' } }, { status: 400 });
  }
  // rate limit BE-010 + honeypot en formulario
  // await sendInternalNotification(...)
  return NextResponse.json({ ok: true });
}
```

---

## Seguridad

- No reflejes HTML del usuario en emails sin sanitizar.
- **BE-010** en formularios públicos de contacto.

---

## Referencias

- **01-auth-system.md** — emails de verificación de cuenta (flujo similar).
- **06-saas-starter.md** — billing y comunicaciones de suscripción.
