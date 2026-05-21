# Emails y Notificaciones — Next.js

> Stack: Resend + React Email + Sonner (toasts)
> Regla IA: Emails transaccionales con Resend. Notificaciones UI con Sonner.

---

## 1. RESEND + REACT EMAIL — Setup

```bash
npm install resend @react-email/components
```

```bash
# .env.local:
RESEND_API_KEY=re_...
EMAIL_FROM=noreply@tudominio.com
```

---

## 2. PLANTILLA DE EMAIL — React Email

```tsx
// emails/welcome-email.tsx
import {
  Body, Button, Container, Head, Heading, Hr,
  Html, Img, Link, Preview, Section, Text,
} from '@react-email/components'

interface WelcomeEmailProps {
  userName: string
  userEmail: string
  loginUrl: string
}

export function WelcomeEmail({ userName, userEmail, loginUrl }: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Bienvenido a Mi App, {userName}</Preview>
      <Body style={{ backgroundColor: '#f6f9fc', fontFamily: 'Arial, sans-serif' }}>
        <Container style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
          <Heading style={{ color: '#1a1a1a', fontSize: '24px' }}>
            ¡Bienvenido, {userName}!
          </Heading>
          <Text style={{ color: '#444', fontSize: '16px', lineHeight: '24px' }}>
            Tu cuenta ha sido creada exitosamente con el email: {userEmail}
          </Text>
          <Section style={{ textAlign: 'center', margin: '32px 0' }}>
            <Button
              href={loginUrl}
              style={{
                backgroundColor: '#2563eb',
                borderRadius: '6px',
                color: '#fff',
                fontSize: '16px',
                padding: '12px 24px',
                textDecoration: 'none',
              }}
            >
              Acceder a mi cuenta
            </Button>
          </Section>
          <Hr style={{ borderColor: '#e6e6e6' }} />
          <Text style={{ color: '#999', fontSize: '12px' }}>
            Si no creaste esta cuenta, ignora este email.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}
```

---

## 3. SERVICIO DE EMAIL

```ts
// lib/email.ts
import { Resend } from 'resend'
import { WelcomeEmail } from '@/emails/welcome-email'
import { PasswordResetEmail } from '@/emails/password-reset-email'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = process.env.EMAIL_FROM || 'noreply@ejemplo.com'

export async function sendWelcomeEmail(to: string, name: string) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: `Bienvenido a Mi App, ${name}`,
    react: WelcomeEmail({
      userName: name,
      userEmail: to,
      loginUrl: `${process.env.NEXT_PUBLIC_APP_URL}/login`,
    }),
  })
}

export async function sendPasswordResetEmail(to: string, resetToken: string) {
  const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${resetToken}`

  return resend.emails.send({
    from: FROM,
    to,
    subject: 'Restablecer contraseña',
    react: PasswordResetEmail({ resetUrl, expiresIn: '1 hora' }),
  })
}

export async function sendNotificationEmail(to: string, subject: string, message: string) {
  return resend.emails.send({
    from: FROM,
    to,
    subject,
    html: `<p>${message}</p>`,
  })
}
```

---

## 4. USAR EN SERVER ACTIONS

```ts
// actions/auth.ts
'use server'
import { sendWelcomeEmail } from '@/lib/email'

export async function registerUser(formData: FormData) {
  const email = formData.get('email') as string
  const name = formData.get('name') as string

  const user = await prisma.user.create({
    data: { email, name, password: await bcrypt.hash(formData.get('password') as string, 12) },
  })

  // Enviar email en background — no bloquear la respuesta:
  sendWelcomeEmail(email, name).catch(err =>
    console.error('Failed to send welcome email:', err)
  )

  return { success: true, userId: user.id }
}
```

---

## 5. SONNER — Toasts en el Cliente

```bash
npm install sonner
```

```tsx
// app/layout.tsx — agregar Toaster:
import { Toaster } from 'sonner'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  )
}
```

```tsx
// Uso en componentes:
'use client'
import { toast } from 'sonner'

// Tipos de toast:
toast.success('Usuario creado correctamente')
toast.error('Error al guardar los cambios')
toast.warning('Tu sesión expira en 5 minutos')
toast.info('Nuevas actualizaciones disponibles')
toast.loading('Guardando...')

// Toast con promesa (automático):
toast.promise(saveData(), {
  loading: 'Guardando...',
  success: 'Guardado correctamente',
  error: 'Error al guardar',
})

// Toast con acción:
toast('Elemento eliminado', {
  action: {
    label: 'Deshacer',
    onClick: () => restoreItem(),
  },
})
```
