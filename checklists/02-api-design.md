# Checklist: API Design / Diseño de API

> Usar al crear o modificar endpoints REST, GraphQL o cualquier contrato de API.

---

## ✅ Estructura y Convenciones REST

- [ ] URLs usan sustantivos en plural (`/orders`, `/users`, no `/getOrders`)
- [ ] HTTP methods son semánticamente correctos (GET=leer, POST=crear, PUT/PATCH=actualizar, DELETE=eliminar)
- [ ] Los recursos anidados tienen sentido (`/orders/:id/items` no `/orderItems?orderId=...`)
- [ ] Las acciones que no son CRUD usan sub-recursos (`/orders/:id/cancel`, `/orders/:id/pay`)
- [ ] URLs en kebab-case (`/order-items`, no `/orderItems` ni `/order_items`)

---

## ✅ Códigos de Estado HTTP

- [ ] 200 OK — GET/PATCH/PUT exitoso con body de respuesta
- [ ] 201 Created — POST que crea recurso (incluye `Location` header con la URL del nuevo recurso)
- [ ] 204 No Content — DELETE exitoso o acción sin respuesta
- [ ] 400 Bad Request — validación de formato fallida (JSON malformado, tipos incorrectos)
- [ ] 401 Unauthorized — no autenticado (falta token o es inválido)
- [ ] 403 Forbidden — autenticado pero sin permiso para este recurso específico
- [ ] 404 Not Found — recurso no existe (no exposes si existe pero no tienes permiso)
- [ ] 409 Conflict — conflicto de estado (recurso ya existe, versión incorrecta)
- [ ] 422 Unprocessable — validación semántica fallida (input válido en formato pero inválido en lógica)
- [ ] 429 Too Many Requests — rate limit (incluye `Retry-After` header)
- [ ] 500 Internal Server Error — error inesperado (no exposes detalles internos)

---

## ✅ Formato de Respuesta

- [ ] Respuestas exitosas tienen estructura `{ data: ... }`
- [ ] Respuestas de lista tienen paginación `{ data: [...], pagination: { page, pageSize, total } }`
- [ ] Respuestas de error SIEMPRE tienen `{ error: { code, message } }` — mismo formato en todos los endpoints
- [ ] Los errores de validación incluyen `details: [{ field, message }]`
- [ ] Las respuestas incluyen `meta: { requestId }` para trazabilidad
- [ ] Los campos usan camelCase (no snake_case en JSON de API)
- [ ] Las fechas están en formato ISO 8601 (`2024-01-15T10:30:00Z`)
- [ ] Los montos monetarios son objetos `{ amount: 99.99, currency: "USD" }` (no solo números)

---

## ✅ Seguridad

- [ ] Los endpoints que modifican datos requieren autenticación
- [ ] La autorización verifica que el recurso pertenece al usuario autenticado (IDOR prevention)
- [ ] Los endpoints sensibles tienen rate limiting específico (login, register, forgot-password)
- [ ] Los headers de seguridad están configurados (CORS, CSP, HSTS)
- [ ] El input es validado con schema (Zod, Joi, etc.) antes de procesarlo
- [ ] Los errores no exponen stack traces ni detalles internos en producción

---

## ✅ Versionado y Compatibilidad

- [ ] El endpoint está bajo `/api/v1/` (o la versión correcta)
- [ ] Si hay cambios breaking respecto a la versión anterior, se usa una nueva versión
- [ ] Los campos eliminados o renombrados tienen período de deprecación anunciado
- [ ] Los campos nuevos son opcionales (no breaking)

---

## ✅ Documentación

- [ ] El endpoint está documentado en OpenAPI/Swagger spec
- [ ] Hay ejemplos de request y response en la documentación
- [ ] Los posibles códigos de error están listados
- [ ] Los campos requeridos vs opcionales están marcados
- [ ] Las restricciones de validación (min, max, format) están documentadas

---

## ✅ Performance

- [ ] Los endpoints de lista soportan paginación (cursor o offset)
- [ ] Los endpoints de lista soportan filtros relevantes para evitar over-fetching
- [ ] No hay N+1 queries en la implementación
- [ ] Los recursos grandes tienen campos seleccionables (`?fields=id,name,email`)
- [ ] Los headers de caché están configurados apropiadamente (`Cache-Control`, `ETag`)

---

## ✅ Idempotencia

- [ ] Los endpoints POST que crean recursos soportan `Idempotency-Key` header (para pagos y operaciones críticas)
- [ ] Los endpoints PUT son idempotentes por definición (mismo resultado si se llama N veces)
- [ ] Los endpoints DELETE son idempotentes (retornar 404 en segundo intento, no 500)
