# API Design / Diseño de APIs

## 📌 Reglas para IA / AI Rules
- **Diseña APIs para el consumidor**, no para la base de datos interna
- **Versiona desde el día 1** — `/api/v1/...` — un cambio breaking sin versión rompe a los clientes
- **Respuestas de error consistentes** — usa siempre el mismo formato `{ error, code, details }`
- **Usa sustantivos, no verbos en REST** — `/orders`, no `/getOrders`

---

## 📖 REST API — Reglas y Convenciones

### Estructura de URLs
```
✅ Recursos en plural, sustantivos:
  GET    /api/v1/orders              → lista de órdenes
  POST   /api/v1/orders              → crear orden
  GET    /api/v1/orders/:id          → obtener orden por ID
  PUT    /api/v1/orders/:id          → reemplazar orden completa
  PATCH  /api/v1/orders/:id          → actualizar campos específicos
  DELETE /api/v1/orders/:id          → eliminar orden

✅ Recursos anidados para relaciones:
  GET    /api/v1/orders/:id/items    → items de una orden
  POST   /api/v1/orders/:id/items    → agregar item a orden

✅ Acciones que no son CRUD (usar verbos como sub-recursos):
  POST   /api/v1/orders/:id/cancel   → cancelar orden
  POST   /api/v1/orders/:id/pay      → pagar orden
  POST   /api/v1/auth/login          → autenticar usuario

❌ Evitar:
  GET /getOrders         → verbo en URL
  POST /orders/delete    → método HTTP incorrecto para DELETE
  GET /orders?action=cancel → acción en query param
```

### HTTP Status Codes — Uso correcto
```
2xx — Éxito:
  200 OK             → GET, PATCH, PUT exitosos con cuerpo
  201 Created        → POST que crea un recurso (incluir Location header)
  204 No Content     → DELETE exitoso o operación sin respuesta
  
4xx — Error del cliente:
  400 Bad Request    → Input inválido, validación fallida
  401 Unauthorized   → No autenticado (falta o token inválido)
  403 Forbidden      → Autenticado pero sin permisos
  404 Not Found      → Recurso no existe
  409 Conflict       → Recurso ya existe o conflicto de estado
  422 Unprocessable  → Validación semántica fallida (data válida pero no procesable)
  429 Too Many       → Rate limit excedido

5xx — Error del servidor:
  500 Internal       → Error inesperado del servidor
  502 Bad Gateway    → Servicio externo no disponible
  503 Unavailable    → Servidor en mantenimiento o sobrecargado
```

### Formato de respuesta consistente
```typescript
// ✅ Respuesta de éxito
// GET /api/v1/orders/123
{
  "data": {
    "id": "ord_123",
    "status": "pending",
    "total": { "amount": 99.99, "currency": "USD" },
    "items": [...],
    "createdAt": "2024-01-15T10:30:00Z"
  },
  "meta": {
    "requestId": "req_abc123"
  }
}

// ✅ Respuesta de lista paginada
// GET /api/v1/orders?page=2&pageSize=20
{
  "data": [...],
  "pagination": {
    "page": 2,
    "pageSize": 20,
    "totalItems": 156,
    "totalPages": 8,
    "hasNextPage": true,
    "hasPrevPage": true
  }
}

// ✅ Respuesta de error (SIEMPRE este formato)
// 400, 404, 422, etc.
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body",
    "details": [
      { "field": "email", "message": "must be a valid email address" },
      { "field": "amount", "message": "must be greater than 0" }
    ]
  },
  "meta": {
    "requestId": "req_abc123",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

---

## 📖 REST — Paginación

```typescript
// Cursor-based pagination (mejor para tablas grandes y feeds)
// GET /api/v1/orders?limit=20&cursor=eyJpZCI6IjEyMyIsImNyZWF0ZWRBdCI6...}
{
  "data": [...],
  "pagination": {
    "limit": 20,
    "nextCursor": "eyJpZCI6IjE0MyIsImNyZWF0ZWRBdCI6...",
    "hasMore": true
  }
}

// Offset pagination (simple, pero lento en tablas grandes)
// GET /api/v1/orders?page=3&pageSize=20
{
  "data": [...],
  "pagination": {
    "page": 3,
    "pageSize": 20,
    "total": 243
  }
}
```

---

## 📖 GraphQL — Cuándo y Cómo

### Cuándo usar GraphQL
```
✅ Frontend necesita datos de múltiples entidades en una sola request
✅ Múltiples clientes (web, mobile) que necesitan shapes diferentes de datos
✅ Datos muy relacionados con grafos complejos (redes sociales, e-commerce)

❌ No usar si:
- API simple CRUD con pocos endpoints
- Equipo pequeño sin experiencia en GraphQL
- Necesitas caching HTTP nativo (GraphQL complica esto)
```

```graphql
# Schema
type Order {
  id: ID!
  status: OrderStatus!
  total: Money!
  items: [OrderItem!]!
  user: User!
  createdAt: DateTime!
}

type Query {
  order(id: ID!): Order
  orders(
    status: OrderStatus
    first: Int = 20
    after: String
  ): OrderConnection!
}

type Mutation {
  createOrder(input: CreateOrderInput!): CreateOrderPayload!
  cancelOrder(id: ID!, reason: String): CancelOrderPayload!
}

type Subscription {
  orderStatusChanged(orderId: ID!): OrderStatusChangedEvent!
}
```

---

## 📖 API Versioning

```typescript
// ✅ URL Path versioning (más claro, más fácil de cachear)
/api/v1/orders
/api/v2/orders  // nueva versión con cambios breaking

// ✅ Header versioning (URLs limpias, pero menos obvio)
GET /api/orders
Accept: application/vnd.myapi.v2+json

// Estrategia de deprecación:
// 1. Lanza v2
// 2. Anuncia deprecación de v1 con fecha (mínimo 6 meses)
// 3. Responde con header en v1: Deprecation: Sat, 01 Jan 2025 00:00:00 GMT
// 4. Elimina v1 después de la fecha
```

---

## 📖 Seguridad en APIs

```typescript
// ✅ Headers de seguridad (siempre en producción)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  next();
});

// ✅ Rate limiting por endpoint sensible
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });
app.post('/api/v1/auth/login', loginLimiter, authController.login);

// ✅ Validación de input siempre antes de procesar
const createOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.string().uuid(),
    quantity: z.number().int().min(1).max(100)
  })).min(1).max(50)
});

app.post('/api/v1/orders', async (req, res) => {
  const result = createOrderSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', details: result.error.issues } });
  }
  // procesar con result.data (validado y tipado)
});
```

---

## 📚 Referencias / References
- [REST API Design Best Practices](https://github.com/microsoft/api-guidelines)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [GraphQL Best Practices](https://graphql.org/learn/best-practices/)
- [Zalando RESTful API Guidelines](https://opensource.zalando.com/restful-api-guidelines/)
