# SEGURIDAD — SIEMPRE PRESENTE

## En CADA API route / Server Action — obligatorio

```typescript
// 1. Verificar sesión:
const session = await getServerSession(authOptions)
if (!session) return unauthorized()

// 2. Verificar ownership del recurso:
const resource = await prisma.resource.findUnique({ where: { id } })
if (!resource) return notFound('Recurso')
if (resource.userId !== session.user.id) return unauthorized()

// 3. Validar inputs con Zod:
const result = schema.safeParse(body)
if (!result.success) return badRequest(result.error.flatten())

// 4. Siempre try/catch:
try {
  // operación
} catch (error) {
  console.error('[CONTEXT]', error)
  return serverError()
}
```

## Headers de seguridad — next.config.js

```javascript
headers: [{ source: '/(.*)', headers: [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
]}]
```

## Reglas absolutas

- NUNCA exponer stack traces al cliente
- NUNCA hardcodear secrets, API keys ni passwords
- NUNCA commitear `.env` (solo `.env.example` sin valores)
- SIEMPRE hashear passwords con bcrypt (saltRounds: 12)
- SIEMPRE usar HTTPS en producción
- Rate limiting en endpoints de auth
