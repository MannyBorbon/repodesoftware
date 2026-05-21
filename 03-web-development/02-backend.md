# Backend Web Development

## 📌 Reglas para IA / AI Rules
- **Valida toda entrada del usuario antes de procesarla** — nunca confíes en datos externos
- **Principio de mínimo privilegio** — cada servicio/usuario solo accede a lo estrictamente necesario
- **Idempotencia en operaciones críticas** — una misma request procesada dos veces no debe tener efectos dobles
- **CORS configurado explícitamente** — nunca `Access-Control-Allow-Origin: *` en APIs autenticadas

---

## 📖 Middleware Pipeline (Express/Node.js)

```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { randomUUID } from 'crypto';

const app = express();

// 1. Seguridad HTTP headers
app.use(helmet());

// 2. CORS explícito
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') ?? ['http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// 3. Request ID para trazabilidad
app.use((req, res, next) => {
  const requestId = (req.headers['x-request-id'] as string) ?? randomUUID();
  res.setHeader('x-request-id', requestId);
  (req as any).requestId = requestId;
  next();
});

// 4. Parse de body con límite de tamaño
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 5. Rate limiting global
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests' } }
}));

// 6. Rutas
app.use('/api/v1/users',   userRouter);
app.use('/api/v1/orders',  orderRouter);
app.use('/api/v1/auth',    authRouter);

// 7. Error handler global (SIEMPRE al final)
app.use((err: Error, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const requestId = (req as any).requestId;
  
  if (err instanceof AppError) {
    logger.warn({ err, requestId }, 'Application error');
    return res.status(err.statusCode).json({
      error: { code: err.code, message: err.message },
      meta: { requestId }
    });
  }
  
  logger.error({ err, requestId }, 'Unhandled error');
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Internal server error' },
    meta: { requestId }
  });
});
```

---

## 📖 Autenticación JWT

```typescript
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const JWT_SECRET   = process.env.JWT_SECRET!;   // mínimo 256 bits de entropía
const JWT_EXPIRES  = process.env.JWT_EXPIRES ?? '15m'; // access token corto
const REFRESH_EXPIRES = '7d';

// ✅ Hash de contraseña con bcrypt (costo ≥ 12)
const BCRYPT_ROUNDS = 12;
async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}
async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// ✅ Access token + Refresh token pattern
function generateTokens(userId: string, role: string) {
  const accessToken = jwt.sign(
    { sub: userId, role, type: 'access' },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES, issuer: 'myapp', audience: 'myapp-users' }
  );
  const refreshToken = jwt.sign(
    { sub: userId, type: 'refresh' },
    JWT_SECRET,
    { expiresIn: REFRESH_EXPIRES }
  );
  return { accessToken, refreshToken };
}

// ✅ Middleware de autenticación
const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } });
    return;
  }
  
  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET, {
      issuer: 'myapp',
      audience: 'myapp-users'
    }) as JwtPayload;
    
    if (payload.type !== 'access') {
      res.status(401).json({ error: { code: 'INVALID_TOKEN_TYPE' } });
      return;
    }
    
    (req as any).userId = payload.sub;
    (req as any).userRole = payload.role;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({ error: { code: 'TOKEN_EXPIRED', message: 'Token has expired' } });
    } else {
      res.status(401).json({ error: { code: 'INVALID_TOKEN', message: 'Invalid token' } });
    }
  }
};

// ✅ Middleware de autorización
const authorize = (...roles: string[]) => 
  (req: Request, res: Response, next: NextFunction): void => {
    const userRole = (req as any).userRole;
    if (!roles.includes(userRole)) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Insufficient permissions' } });
      return;
    }
    next();
  };

// Uso
router.get('/admin/users', authenticate, authorize('admin'), adminController.listUsers);
```

---

## 📖 Validación de Input

```typescript
import { z } from 'zod';

// ✅ Schemas de Zod para validación + tipos automáticos
const CreateOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.string().uuid('Invalid product ID format'),
    quantity:  z.number().int().min(1, 'Quantity must be at least 1').max(100),
    notes:     z.string().max(200).optional()
  })).min(1, 'Order must have at least one item').max(50),
  
  shippingAddress: z.object({
    street:  z.string().min(1).max(200),
    city:    z.string().min(1).max(100),
    country: z.string().length(2, 'Country must be ISO 3166-1 alpha-2 code'),
    zipCode: z.string().regex(/^\d{5}(-\d{4})?$/, 'Invalid US zip code')
  }),
  
  discountCode: z.string().regex(/^[A-Z0-9]{4,20}$/).optional()
});

type CreateOrderRequest = z.infer<typeof CreateOrderSchema>;

// Middleware de validación reutilizable
const validate = (schema: z.ZodSchema) => 
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request body',
          details: result.error.issues.map(i => ({
            field: i.path.join('.'),
            message: i.message
          }))
        }
      });
      return;
    }
    req.body = result.data; // replace with parsed + validated data
    next();
  };

router.post('/orders', authenticate, validate(CreateOrderSchema), orderController.create);
```

---

## 📖 Idempotencia

```typescript
// ✅ Idempotency key para operaciones de pago/creación crítica
const idempotencyStore = new Map<string, { result: unknown; expiresAt: number }>();

const idempotent = (req: Request, res: Response, next: NextFunction): void => {
  const key = req.headers['idempotency-key'] as string;
  if (!key) return next(); // opcional para algunos endpoints
  
  const cached = idempotencyStore.get(key);
  if (cached && Date.now() < cached.expiresAt) {
    res.setHeader('Idempotent-Replayed', 'true');
    res.json(cached.result);
    return;
  }
  
  // Interceptar la respuesta para guardarla
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      idempotencyStore.set(key, { result: body, expiresAt: Date.now() + 24 * 60 * 60 * 1000 });
    }
    return originalJson(body);
  };
  next();
};

router.post('/payments', authenticate, idempotent, paymentController.charge);
```

---

## 📚 Referencias / References
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [OWASP Node.js Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html)
- [Express.js Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
