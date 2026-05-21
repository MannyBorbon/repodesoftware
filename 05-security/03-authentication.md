# Authentication & Authorization / Autenticación y Autorización

## 📌 Reglas para IA / AI Rules
- **Autenticación** = verificar QUIÉN eres. **Autorización** = verificar QUÉ puedes hacer
- **No implementes tu propio sistema criptográfico** — usa bcrypt/Argon2 para passwords, librerías JWT establecidas
- **Access tokens cortos (15min), refresh tokens largos (7d) en httpOnly cookies**
- **RBAC (Role-Based) para la mayoría; ABAC (Attribute-Based) solo cuando RBAC no escala**

---

## 📖 Password Hashing

```typescript
import bcrypt from 'bcrypt';
import argon2 from 'argon2';  // alternativa más moderna y recomendada

// ✅ bcrypt — el estándar de facto
const BCRYPT_ROUNDS = 12; // Ajustar para ~300ms en tu hardware
async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}
async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

// ✅ Argon2id — ganador del Password Hashing Competition 2015
async function hashPasswordArgon2(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,  // 64MB
    timeCost: 3,
    parallelism: 4,
  });
}

// Cuándo usar cada uno:
// bcrypt:  compatibilidad máxima, bien probado, más fácil de configurar
// Argon2id: más resistente a ataques de GPU, recomendado por OWASP 2024
```

---

## 📖 JWT — Implementación Completa y Segura

```typescript
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';

interface AccessTokenPayload {
  sub: string;       // userId
  role: string;
  type: 'access';
  jti: string;       // JWT ID — permite revocar tokens individuales
}

interface RefreshTokenPayload {
  sub: string;
  type: 'refresh';
  jti: string;
  family: string;    // para detectar refresh token reuse
}

const JWT_ACCESS_SECRET  = process.env.JWT_ACCESS_SECRET!;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!; // secreto diferente para refresh

function generateAccessToken(userId: string, role: string): string {
  const payload: AccessTokenPayload = {
    sub: userId,
    role,
    type: 'access',
    jti: randomUUID()
  };
  return jwt.sign(payload, JWT_ACCESS_SECRET, {
    expiresIn: '15m',
    issuer: 'myapp',
    audience: 'myapp-api'
  });
}

function generateRefreshToken(userId: string, family = randomUUID()): string {
  const payload: RefreshTokenPayload = {
    sub: userId,
    type: 'refresh',
    jti: randomUUID(),
    family
  };
  return jwt.sign(payload, JWT_REFRESH_SECRET, {
    expiresIn: '7d'
  });
}

// ✅ Refresh token rotation con detección de reuse
async function refreshTokens(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
  let payload: RefreshTokenPayload;
  try {
    payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as RefreshTokenPayload;
  } catch {
    throw new UnauthorizedError('refresh tokens');
  }

  if (payload.type !== 'refresh') throw new UnauthorizedError('refresh tokens');

  // Verifica que el token no fue revocado y pertenece a la familia
  const storedToken = await tokenStore.findByJti(payload.jti);
  if (!storedToken || storedToken.revoked) {
    // DETECCIÓN DE REUSE: si el token ya fue usado/revocado,
    // es posible que un atacante lo robó → revocar TODA la familia
    await tokenStore.revokeFamily(payload.family);
    throw new UnauthorizedError('refresh tokens');
  }

  // Revocar el token actual
  await tokenStore.revoke(payload.jti);

  // Generar nuevos tokens con la misma familia
  const user = await userRepository.findById(payload.sub);
  if (!user) throw new NotFoundError('User', payload.sub);

  const newAccessToken  = generateAccessToken(user.id, user.role);
  const newRefreshToken = generateRefreshToken(user.id, payload.family);

  await tokenStore.store(newRefreshToken);
  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
}
```

---

## 📖 Cookies Seguras para Tokens

```typescript
// ✅ Refresh token en httpOnly cookie (inaccesible desde JavaScript)
function setRefreshTokenCookie(res: Response, refreshToken: string): void {
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,             // no accesible desde JS (previene XSS)
    secure: process.env.NODE_ENV === 'production',  // solo HTTPS en producción
    sameSite: 'strict',         // previene CSRF
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días en ms
    path: '/api/auth',          // solo enviado a rutas de auth, no a todas
  });
}

// ✅ Access token en memoria del cliente (no en localStorage)
// → localStorage es accesible desde JavaScript (XSS puede robarlo)
// → Memoria de la aplicación (React state, Zustand) es más seguro
// → Se pierde al refrescar la página → recuperar con el refresh token (en cookie httpOnly)

// Login response:
app.post('/api/auth/login', async (req, res) => {
  const { accessToken, refreshToken } = await authService.login(req.body);
  setRefreshTokenCookie(res, refreshToken);
  res.json({ accessToken }); // ← el cliente guarda esto en memoria, NO localStorage
});
```

---

## 📖 OAuth2 / OIDC — Integración

```typescript
// Usar una librería establecida, no implementar manualmente
// next-auth (Next.js), passport.js, auth0, clerk

// Ejemplo con next-auth:
// pages/api/auth/[...nextauth].ts
import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import GithubProvider from 'next-auth/providers/github';

export default NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    GithubProvider({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      // Crear o vincular usuario en tu BD
      await userService.findOrCreate({ email: user.email!, provider: account!.provider });
      return true;
    },
    async jwt({ token, user }) {
      if (user) token.userId = user.id;
      return token;
    },
    async session({ session, token }) {
      session.userId = token.userId as string;
      return session;
    }
  },
  session: { strategy: 'jwt', maxAge: 24 * 60 * 60 }, // 24h
});
```

---

## 📖 RBAC — Role-Based Access Control

```typescript
// ✅ Roles y permisos definidos centralizadamente
const PERMISSIONS = {
  'orders:read':   ['user', 'admin'],
  'orders:create': ['user', 'admin'],
  'orders:delete': ['admin'],
  'users:read':    ['admin'],
  'users:manage':  ['admin'],
  'reports:view':  ['analyst', 'admin'],
} as const;

type Permission = keyof typeof PERMISSIONS;
type Role = 'user' | 'admin' | 'analyst';

function hasPermission(role: Role, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly string[]).includes(role);
}

// Middleware de autorización
function authorize(permission: Permission) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const role = req.userRole as Role;
    if (!hasPermission(role, permission)) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: `Requires permission: ${permission}` } });
      return;
    }
    next();
  };
}

// Uso
router.get('/orders',      authenticate, authorize('orders:read'),   orderController.list);
router.post('/orders',     authenticate, authorize('orders:create'), orderController.create);
router.delete('/orders/:id', authenticate, authorize('orders:delete'), orderController.delete);
```

---

## 📖 Rate Limiting para Autenticación

```typescript
import { rateLimit } from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';

// ✅ Rate limit estricto en endpoints de autenticación
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutos
  max: 10,                    // máximo 10 intentos por IP
  standardHeaders: true,
  store: new RedisStore({ client: redis }),
  message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Too many login attempts. Try again in 15 minutes.' } },
  skipSuccessfulRequests: true, // no cuenta los logins exitosos
});

const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,  // 1 hora
  max: 5,
  store: new RedisStore({ client: redis }),
});

app.post('/api/auth/login',           loginLimiter, authController.login);
app.post('/api/auth/forgot-password', forgotPasswordLimiter, authController.forgotPassword);
app.post('/api/auth/register',        rateLimit({ windowMs: 60*60*1000, max: 20 }), authController.register);
```

---

## 📚 Referencias / References
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [JWT Best Current Practices — RFC 8725](https://www.rfc-editor.org/rfc/rfc8725)
- [OAuth 2.0 Security Best Current Practice](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-security-topics)
