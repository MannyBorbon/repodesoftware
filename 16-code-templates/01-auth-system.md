# Auth System — Sistema de Autenticación Completo

> Copy-paste listo. Adaptar: nombre de la app, campos del usuario, roles.
> Stack: Node.js + Express + TypeScript + PostgreSQL/Prisma + JWT

---

## 📁 Estructura de archivos generada por este template

```
src/
├── auth/
│   ├── auth.router.ts       ← rutas de auth
│   ├── auth.controller.ts   ← handlers HTTP
│   ├── auth.service.ts      ← lógica de negocio
│   ├── auth.middleware.ts   ← verificar JWT en cada request
│   └── auth.schemas.ts      ← validación Zod
├── users/
│   ├── user.model.ts        ← tipos TypeScript
│   └── user.repository.ts   ← queries a la BD
└── utils/
    ├── jwt.utils.ts         ← helpers de JWT
    └── password.utils.ts    ← hash y verify
```

---

## 1. Schema de BD (Prisma)

```prisma
// prisma/schema.prisma

model User {
  id             String    @id @default(cuid())
  email          String    @unique
  passwordHash   String
  name           String
  role           Role      @default(USER)
  isActive       Boolean   @default(true)
  emailVerified  Boolean   @default(false)
  avatarUrl      String?

  refreshTokens  RefreshToken[]
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  @@map("users")
}

model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  createdAt DateTime @default(now())

  @@map("refresh_tokens")
}

enum Role {
  USER
  ADMIN
  MODERATOR
}
```

---

## 2. Tipos TypeScript

```typescript
// src/users/user.model.ts
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN' | 'MODERATOR';
  isActive: boolean;
  emailVerified: boolean;
  avatarUrl: string | null;
  createdAt: Date;
}

export interface UserPublic {
  id: string;
  email: string;
  name: string;
  role: User['role'];
  avatarUrl: string | null;
}

export interface JWTPayload {
  sub: string;      // userId
  email: string;
  role: User['role'];
  iat?: number;
  exp?: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}
```

---

## 3. Utilidades de JWT y Password

```typescript
// src/utils/jwt.utils.ts
import jwt from 'jsonwebtoken';
import type { JWTPayload } from '../users/user.model';

const ACCESS_SECRET  = process.env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;
const ACCESS_EXPIRY  = '15m';
const REFRESH_EXPIRY = '30d';

export function signAccessToken(payload: JWTPayload): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRY });
}

export function signRefreshToken(payload: JWTPayload): string {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRY });
}

export function verifyAccessToken(token: string): JWTPayload {
  return jwt.verify(token, ACCESS_SECRET) as JWTPayload;
}

export function verifyRefreshToken(token: string): JWTPayload {
  return jwt.verify(token, REFRESH_SECRET) as JWTPayload;
}

export function getExpiresIn(): number {
  return 15 * 60; // 15 minutos en segundos
}
```

```typescript
// src/utils/password.utils.ts
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

---

## 4. Schemas de Validación

```typescript
// src/auth/auth.schemas.ts
import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Invalid email format').toLowerCase().trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100).trim(),
});

export const loginSchema = z.object({
  email: z.string().email().toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z
    .string()
    .min(8)
    .regex(/[A-Z]/)
    .regex(/[0-9]/),
});

export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto    = z.infer<typeof loginSchema>;
```

---

## 5. Repositorio de Usuarios

```typescript
// src/users/user.repository.ts
import { prisma } from '../lib/prisma';
import type { User } from './user.model';

export const userRepository = {
  async findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  },

  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  async create(data: {
    email: string;
    passwordHash: string;
    name: string;
  }) {
    return prisma.user.create({ data });
  },

  async updateById(id: string, data: Partial<Pick<User, 'name' | 'avatarUrl' | 'emailVerified' | 'isActive'>>) {
    return prisma.user.update({ where: { id }, data });
  },

  async saveRefreshToken(userId: string, token: string, expiresAt: Date) {
    return prisma.refreshToken.create({
      data: { userId, token, expiresAt },
    });
  },

  async findRefreshToken(token: string) {
    return prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true },
    });
  },

  async deleteRefreshToken(token: string) {
    return prisma.refreshToken.delete({ where: { token } });
  },

  async deleteAllUserRefreshTokens(userId: string) {
    return prisma.refreshToken.deleteMany({ where: { userId } });
  },
};
```

---

## 6. Auth Service (Lógica de Negocio)

```typescript
// src/auth/auth.service.ts
import crypto from 'crypto';
import { userRepository } from '../users/user.repository';
import { hashPassword, verifyPassword } from '../utils/password.utils';
import {
  signAccessToken, signRefreshToken,
  verifyRefreshToken, getExpiresIn,
} from '../utils/jwt.utils';
import type { RegisterDto, LoginDto } from './auth.schemas';
import type { AuthTokens, UserPublic } from '../users/user.model';
import { ConflictError, UnauthorizedError, NotFoundError } from '../lib/errors';

export const authService = {
  async register(dto: RegisterDto): Promise<{ user: UserPublic; tokens: AuthTokens }> {
    const existing = await userRepository.findByEmail(dto.email);
    if (existing) throw new ConflictError('Email already registered');

    const passwordHash = await hashPassword(dto.password);
    const user = await userRepository.create({
      email: dto.email,
      name: dto.name,
      passwordHash,
    });

    const tokens = await this._generateTokens(user);
    return { user: this._toPublic(user), tokens };
  },

  async login(dto: LoginDto): Promise<{ user: UserPublic; tokens: AuthTokens }> {
    const user = await userRepository.findByEmail(dto.email);
    if (!user) throw new UnauthorizedError('Invalid email or password');
    if (!user.isActive) throw new UnauthorizedError('Account is disabled');

    const valid = await verifyPassword(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedError('Invalid email or password');

    const tokens = await this._generateTokens(user);
    return { user: this._toPublic(user), tokens };
  },

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const stored = await userRepository.findRefreshToken(refreshToken);
    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedError('Refresh token not found or expired');
    }

    // Rotate: delete old, issue new
    await userRepository.deleteRefreshToken(refreshToken);
    return this._generateTokens(stored.user);
  },

  async logout(refreshToken: string): Promise<void> {
    await userRepository.deleteRefreshToken(refreshToken).catch(() => {});
  },

  async logoutAll(userId: string): Promise<void> {
    await userRepository.deleteAllUserRefreshTokens(userId);
  },

  // Private helpers
  async _generateTokens(user: { id: string; email: string; role: string }): Promise<AuthTokens> {
    const payload = { sub: user.id, email: user.email, role: user.role as any };
    const accessToken  = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 días
    await userRepository.saveRefreshToken(user.id, refreshToken, expiresAt);

    return { accessToken, refreshToken, expiresIn: getExpiresIn() };
  },

  _toPublic(user: any): UserPublic {
    return { id: user.id, email: user.email, name: user.name, role: user.role, avatarUrl: user.avatarUrl };
  },
};
```

---

## 7. Auth Controller

```typescript
// src/auth/auth.controller.ts
import type { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';
import { registerSchema, loginSchema, refreshSchema } from './auth.schemas';

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const dto = registerSchema.parse(req.body);
      const result = await authService.register(dto);
      res.status(201).json({ data: result });
    } catch (err) { next(err); }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const dto = loginSchema.parse(req.body);
      const result = await authService.login(dto);
      res.json({ data: result });
    } catch (err) { next(err); }
  },

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = refreshSchema.parse(req.body);
      const tokens = await authService.refreshTokens(refreshToken);
      res.json({ data: tokens });
    } catch (err) { next(err); }
  },

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body;
      if (refreshToken) await authService.logout(refreshToken);
      res.status(204).end();
    } catch (err) { next(err); }
  },

  async me(req: Request, res: Response) {
    res.json({ data: req.user });
  },
};
```

---

## 8. Auth Middleware

```typescript
// src/auth/auth.middleware.ts
import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt.utils';
import { userRepository } from '../users/user.repository';
import { UnauthorizedError, ForbiddenError } from '../lib/errors';

// Extender el tipo Request de Express
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email: string; role: string };
    }
  }
}

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedError('No token provided');
    }

    const token = authHeader.slice(7);
    const payload = verifyAccessToken(token);

    const user = await userRepository.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new UnauthorizedError('User not found or inactive');
    }

    req.user = { id: user.id, email: user.email, role: user.role };
    next();
  } catch (err) {
    next(err);
  }
}

// Uso: router.get('/admin', authenticate, requireRole('ADMIN'), handler)
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return next(new UnauthorizedError('Not authenticated'));
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }
    next();
  };
}

// Middleware opcional — no falla si no hay token (para rutas públicas con auth opcional)
export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) return next();
  try {
    const payload = verifyAccessToken(authHeader.slice(7));
    const user = await userRepository.findById(payload.sub);
    if (user?.isActive) req.user = { id: user.id, email: user.email, role: user.role };
  } catch { /* ignorar si el token es inválido */ }
  next();
}
```

---

## 9. Auth Router

```typescript
// src/auth/auth.router.ts
import { Router } from 'express';
import { authController } from './auth.controller';
import { authenticate } from './auth.middleware';
import { rateLimiter } from '../lib/rate-limiter';

export const authRouter = Router();

// Rate limiting estricto en auth
const authLimiter = rateLimiter({ windowMs: 15 * 60 * 1000, max: 10 });

authRouter.post('/register', authLimiter, authController.register);
authRouter.post('/login',    authLimiter, authController.login);
authRouter.post('/refresh',  authController.refresh);
authRouter.post('/logout',   authController.logout);
authRouter.get('/me',        authenticate, authController.me);
```

---

## 10. Error Classes + Global Error Handler

```typescript
// src/lib/errors.ts
export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number,
    public code: string,
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class ValidationError  extends AppError {
  constructor(msg = 'Validation error')   { super(msg, 400, 'VALIDATION_ERROR'); }
}
export class UnauthorizedError extends AppError {
  constructor(msg = 'Unauthorized')       { super(msg, 401, 'UNAUTHORIZED'); }
}
export class ForbiddenError    extends AppError {
  constructor(msg = 'Forbidden')          { super(msg, 403, 'FORBIDDEN'); }
}
export class NotFoundError     extends AppError {
  constructor(msg = 'Not found')          { super(msg, 404, 'NOT_FOUND'); }
}
export class ConflictError     extends AppError {
  constructor(msg = 'Conflict')           { super(msg, 409, 'CONFLICT'); }
}
```

```typescript
// src/lib/error-handler.ts
import { ZodError } from 'zod';
import { AppError } from './errors';
import type { Request, Response, NextFunction } from 'express';

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input data',
        details: err.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      },
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { code: err.code, message: err.message },
    });
  }

  console.error('Unhandled error:', err);
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
}
```

---

## 11. Frontend — Hook de Auth (React + Zustand)

```typescript
// src/stores/auth.store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  user: { id: string; name: string; email: string; role: string } | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAccessToken: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });
          if (!res.ok) throw new Error((await res.json()).error?.message ?? 'Login failed');
          const { data } = await res.json();
          set({ user: data.user, accessToken: data.tokens.accessToken, refreshToken: data.tokens.refreshToken });
        } finally {
          set({ isLoading: false });
        }
      },

      register: async (name, email, password) => {
        set({ isLoading: true });
        try {
          const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password }),
          });
          if (!res.ok) throw new Error((await res.json()).error?.message ?? 'Registration failed');
          const { data } = await res.json();
          set({ user: data.user, accessToken: data.tokens.accessToken, refreshToken: data.tokens.refreshToken });
        } finally {
          set({ isLoading: false });
        }
      },

      logout: async () => {
        const { refreshToken } = get();
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        }).catch(() => {});
        set({ user: null, accessToken: null, refreshToken: null });
      },

      refreshAccessToken: async () => {
        const { refreshToken } = get();
        if (!refreshToken) return false;
        try {
          const res = await fetch('/api/auth/refresh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
          });
          if (!res.ok) { set({ user: null, accessToken: null, refreshToken: null }); return false; }
          const { data } = await res.json();
          set({ accessToken: data.accessToken, refreshToken: data.refreshToken });
          return true;
        } catch { return false; }
      },
    }),
    { name: 'auth-storage', partialize: (s) => ({ user: s.user, refreshToken: s.refreshToken }) }
  )
);
```

```typescript
// src/lib/api-client.ts — Cliente HTTP con auto-refresh de token
import { useAuthStore } from '../stores/auth.store';

async function apiRequest(url: string, options: RequestInit = {}): Promise<Response> {
  const { accessToken, refreshAccessToken } = useAuthStore.getState();

  const headers = {
    'Content-Type': 'application/json',
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...options.headers,
  };

  let response = await fetch(url, { ...options, headers });

  // Auto-refresh si el token expiró (401)
  if (response.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      const newToken = useAuthStore.getState().accessToken;
      response = await fetch(url, {
        ...options,
        headers: { ...headers, Authorization: `Bearer ${newToken}` },
      });
    }
  }

  return response;
}

export const api = {
  get: (url: string) => apiRequest(url),
  post: (url: string, body: unknown) =>
    apiRequest(url, { method: 'POST', body: JSON.stringify(body) }),
  patch: (url: string, body: unknown) =>
    apiRequest(url, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (url: string) => apiRequest(url, { method: 'DELETE' }),
};
```

---

## 12. Pantallas de Auth — React + Tailwind

```tsx
// src/pages/auth/LoginPage.tsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/auth.store';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoading } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message ?? 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome back</h1>
        <p className="text-gray-500 mb-8">Sign in to your account</p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <Link to="/auth/forgot-password"
                className="text-sm text-blue-600 hover:text-blue-700">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                       text-white font-medium rounded-lg text-sm transition-colors"
          >
            {isLoading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Don't have an account?{' '}
          <Link to="/auth/register" className="text-blue-600 hover:text-blue-700 font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
```

---

## Variables de entorno necesarias (.env)

```bash
# JWT
JWT_ACCESS_SECRET=your-super-secret-access-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-different-from-access

# BD
DATABASE_URL="postgresql://user:password@localhost:5432/myapp"

# App
NODE_ENV=development
PORT=3001
CORS_ORIGIN=http://localhost:5173
```

## Instalación de dependencias

```bash
npm install jsonwebtoken bcryptjs zod @prisma/client express-rate-limit
npm install -D @types/jsonwebtoken @types/bcryptjs typescript ts-node
npx prisma generate
npx prisma migrate dev --name init-auth
```
