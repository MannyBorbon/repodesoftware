# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\backend-api-solid\SKILL.md

---

---
name: backend-api-solid
description: >-
  Implements secure maintainable backends: Next route handlers, REST, input
  validation, session/JWT auth, RBAC, idempotency, rate limits, structured logs,
  webhook signature verification, timeouts, and clear error contracts. Use for
  API, backend, server, webhook, cron, queue, Prisma services, hardening, or
  payment-adjacent server code.
---

# Backend y APIs sÃ³lidas â€” proceso ejecutable

## CuÃ¡ndo aplicar

Toda mutaciÃ³n o lectura sensible detrÃ¡s de HTTP, jobs, colas, cron, webhooks, server actions que actÃºen como API, o servicios Prisma expuestos indirectamente.

## Fase A â€” Modelo mental

1. **Boundary**: el borde HTTP/queue es la frontera de confianza; todo lo que entra es hostil hasta validar.
2. **AuthN**: Â¿quiÃ©n es? (sesiÃ³n, JWT firmado, mTLS interno, API key de servicio).
3. **AuthZ**: Â¿puede hacer *esto* sobre *este recurso*? (no solo rol global).
4. **Invariantes de negocio**: cantidades no negativas, estados finitos, unicidad, expiraciÃ³n.

## ValidaciÃ³n

- Esquema (Zod u otro del proyecto) por operaciÃ³n: **body**, **query**, **params**, **headers necesarios**.
- Normalizar strings (`trim`), tamaÃ±os mÃ¡ximos, enums cerrados.
- Rechazar campos desconocidos si el esquema lo permite (`strict()` en Zod).

## Errores HTTP (guÃ­a)

| Caso | CÃ³digo sugerido |
|------|-----------------|
| JSON malformado | 400 |
| ValidaciÃ³n fallida | 400 con detalles seguros |
| No autenticado | 401 |
| Autenticado sin permiso | 403 |
| Recurso inexistente (no filtrar existencia de datos privados) | 404 u omitir detalle segÃºn polÃ­tica |
| Conflicto de negocio | 409 |
| Rate limit | 429 + headers estÃ¡ndar si existen |
| Error interno | 500 + log interno sin filtrar stack al cliente |

Nunca devolver 500 por error de validaciÃ³n del cliente.

## AutorizaciÃ³n por recurso

Flujo obligatorio para update/delete y lecturas privadas:

1. Resolver usuario/servicio autenticado.
2. Cargar entidad por id con `select` mÃ­nimo.
3. Si no existe o `tenantId`/`userId` no coincide â†’ **403 o 404** segÃºn polÃ­tica del proyecto (ser consistente).
4. Ejecutar mutaciÃ³n en transacciÃ³n si hay efectos mÃºltiples.

## Webhooks (Stripe u otros)

- Verificar firma con secret crudo (no loguear).
- Tratar como **at-least-once**: idempotencia por `event.id` o clave natural almacenada.
- Responder 2xx solo tras persistencia segura; en duda transitorio, cÃ³digo que permita reintento del proveedor.

## Idempotencia

- Operaciones de dinero/inventario: clave idempotente en header o body, tabla de deduplicaciÃ³n o estado de orden que impida doble aplicaciÃ³n.
- Reintentos de cliente: mismo `Idempotency-Key` â†’ misma respuesta lÃ³gica.

## Rate limiting y abuso

- Endpoints: login, reset password, envÃ­o SMS/email, creaciÃ³n masiva.
- IP + identificador de cuenta cuando exista.

## Observabilidad

- Logs estructurados (JSON) con `requestId` propagado si el framework lo soporta.
- No loguear tokens, cookies completas, PAN, CVV, secretos de firma.

## Timeouts y dependencias salientes

- `fetch` a terceros con timeout explÃ­cito; circuit breaker solo si el proyecto ya tiene utilidad.
- Reintentos con backoff solo en operaciones idempotentes o con deduplicaciÃ³n.

## Checklist antes de cerrar

- [ ] ValidaciÃ³n en boundary + tipos exportados si se reutiliza.
- [ ] AuthZ en mutaciones y lecturas privadas.
- [ ] Sin secretos ni PII innecesaria en logs/respuestas.
- [ ] Webhooks verificados e idempotentes si aplica.
- [ ] CÃ³digos HTTP coherentes con cuerpo estable.
- [ ] SQL/Prisma sin concatenaciÃ³n de input usuario.

## DiseÃ±o de API (cuando creas endpoints nuevos)

- **Verbos y rutas**: recursos sustantivos plural; acciones especiales como sub-rutas (`/orders/:id/cancel`) solo si no cabe en PATCH semÃ¡ntico.
- **Versionado**: si hay clientes externos, prefijo `/v1` o header Accept; alinear con proyecto.
- **PaginaciÃ³n**: cursor preferido; incluir `hasMore` o enlace `next` estable.
- **Compatibilidad**: campos nuevos opcionales primero; nunca romper sin anuncio si hay consumidores.

## Concurrencia y consistencia

- â€œCheck-then-actâ€ en cÃ³digo: usar transacciÃ³n Ãºnica o `UPDATE ... WHERE estado = expected` con comprobaciÃ³n de filas afectadas.
- Locks pesimistas solo cuando el dominio lo exija y con timeout; documentar riesgo de deadlock.

## Seguridad adicional

- **Mass assignment**: no mapear body JSON directamente a modelo sin allowlist de campos.
- **Open redirects**: no redirigir a URL absoluta tomada del usuario sin allowlist.
- **SSRF**: validar URLs salientes en jobs que fetcheen URLs usuario.

## DefiniciÃ³n de hecho (DoD) backend

- [ ] Caso de auth ausente y token invÃ¡lido cubiertos.
- [ ] Payload malformado no tumba el proceso (try/catch en boundary o parser seguro).
- [ ] LÃ­mite de tamaÃ±o de body acorde al servidor/proxy.

## Referencia

Tabla de headers Ãºtiles, diseÃ±o de `requestId`, anti-SQLi: [reference.md](reference.md).

## Skill relacionada

- Contratos de error, UX de fallos y resiliencia unificados: `errors-resilience-fullstack`.

