# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-001-errores-http-tabla-completa.md

---

# VOL-001 â€” Errores HTTP: tabla y reglas

**Skills:** `errors-resilience-fullstack`, `backend-api-solid`

## Objetivo

Asignar **siempre** el cÃ³digo HTTP correcto y evitar filtrar informaciÃ³n interna al cliente.

## Tabla de decisiÃ³n (expandida)

| CondiciÃ³n | CÃ³digo | Cuerpo tÃ­pico |
|-----------|--------|----------------|
| JSON parse falla | 400 | `INVALID_JSON` |
| Zod / validaciÃ³n | 400 | `VALIDATION_FAILED` + `details` |
| Sin cookie/token | 401 | `UNAUTHORIZED` |
| Token invÃ¡lido/expirado | 401 | `UNAUTHORIZED` |
| Rol/ownership no permite | 403 | `FORBIDDEN` |
| Recurso ausente (polÃ­tica 404) | 404 | `NOT_FOUND` |
| MÃ©todo HTTP no permitido | 405 | `METHOD_NOT_ALLOWED` + `Allow` header |
| No aceptable `Accept` | 406 | raro; solo si API lo exige |
| Conflicto negocio (email duplicado) | 409 | `CONFLICT` |
| Precondition failed (ETag) | 412 | si usa concurrencia optimista |
| Payload demasiado grande | 413 | si infra lo expone |
| Rate limit | 429 | `RATE_LIMITED` + `Retry-After` |
| Error interno no clasificado | 500 | `INTERNAL` + mensaje genÃ©rico |

## Reglas duras

- **400** para todo input invÃ¡lido; nunca **500** por culpa del cliente.
- **401** vs **403**: no autenticado vs autenticado sin permiso.
- **409** para violaciÃ³n de unicidad o estado ilegal recuperable por el usuario.

## Cuerpo JSON mÃ­nimo

```json
{ "error": { "code": "STRING_ESTABLE", "message": "Humano o clave i18n" } }
```

## Checklist

- [ ] Cada nueva ruta tiene matriz de errores pensada (al menos feliz + validaciÃ³n + no auth).
- [ ] Misma forma de error que el resto del proyecto.
- [ ] `requestId` opcional en JSON si el front lo muestra en soporte.

## Anti-patrones

- Devolver **404** para â€œno autorizadoâ€ de forma inconsistente con otras rutas.
- Incluir `sqlState` o mensaje de Prisma en JSON.

## Cruce

- Vol **002** (contrato JSON), **025** (403/404 IDOR).

