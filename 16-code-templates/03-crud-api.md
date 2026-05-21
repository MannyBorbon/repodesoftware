# Template: CRUD API REST — Express + TypeScript + Zod

> Para **Next.js App Router** (`app/api/.../route.ts`) usa **`02-crud-completo.md`** (mismo patrón de capas, integrado con sesión).
> Este archivo cubre **Express** con capas **router → controller → service → repository** y respuestas JSON homogéneas.

---

## Estructura sugerida

```
src/
├── modules/products/
│   ├── product.router.ts
│   ├── product.controller.ts
│   ├── product.service.ts
│   ├── product.repository.ts
│   └── product.schemas.ts
└── lib/
    ├── http-errors.ts
    └── async-handler.ts
```

---

## Esquemas Zod (entrada)

```typescript
// product.schemas.ts
import { z } from 'zod';

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().max(200).optional(),
});

export const createBodySchema = z.object({
  name: z.string().min(2).max(200),
  price: z.number().nonnegative(),
});

export const idParamSchema = z.object({
  id: z.string().cuid(),
});
```

---

## Controller + async handler

```typescript
// product.controller.ts
import type { Request, Response, NextFunction } from 'express';
import { productService } from './product.service';
import { createBodySchema, idParamSchema, listQuerySchema } from './product.schemas';

export const listProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = listQuerySchema.parse(req.query);
    const result = await productService.list(query);
    res.json({ data: result.items, meta: { total: result.total, page: query.page, limit: query.limit } });
  } catch (e) {
    next(e);
  }
};

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = createBodySchema.parse(req.body);
    const userId = req.auth?.userId; // desde middleware JWT
    if (!userId) return res.status(401).json({ error: { code: 'unauthorized', message: 'Auth required' } });
    const created = await productService.create(userId, body);
    res.status(201).json({ data: created });
  } catch (e) {
    next(e);
  }
};
```

---

## Router

```typescript
// product.router.ts
import { Router } from 'express';
import { requireAuth } from '../../auth/auth.middleware';
import * as ctrl from './product.controller';

export const productRouter = Router();
productRouter.use(requireAuth);
productRouter.get('/', ctrl.listProducts);
productRouter.post('/', ctrl.createProduct);
```

---

## Errores (mapear Zod a 400)

```typescript
// En middleware global: si e instanceof ZodError → 400 con detalles de campo sin filtrar stack al cliente
```

---

## Paginación y orden

- Orden estable (`orderBy: { createdAt: 'desc' }` + `id` tie-break).
- `skip` / `take` desde query validado.

---

## Seguridad

- Autenticación en todas las mutaciones; autorización por **dueño del recurso** en `service` (no solo “logged in”).
- Ver **01-auth-system.md** para JWT y **Alexandria BE-010** si la ruta es pública.

---

## Referencias

- **02-crud-completo.md** — variante Next + Prisma.
- **alexandria/chapters/fs-010-client-api-happy-path.md** — consumo desde cliente Next.
