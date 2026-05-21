# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-002-errores-json-contrato-versionado.md

---

# VOL-002 â€” Contrato JSON de errores y versionado

**Skills:** `errors-resilience-fullstack`, `technical-docs-api-openapi`

## Objetivo

Unificar `error.code` para **i18n**, soporte y documentaciÃ³n OpenAPI.

## Estructura recomendada

```json
{
  "error": {
    "code": "ORDER_NOT_FOUND",
    "message": "No encontramos ese pedido.",
    "requestId": "â€¦",
    "details": [{ "path": "lineItems[0].qty", "message": "Debe ser â‰¥ 1" }]
  }
}
```

## Reglas de `code`

- MAYÃšSCULAS y `SNAKE_CASE` o `DOMAIN_REASON` (`AUTH_INVALID_TOKEN`).
- CatÃ¡logo central: enum TS, tabla README, o secciÃ³n OpenAPI `components/schemas`.
- **No** reutilizar el mismo cÃ³digo para dos significados distintos.

## `details` (solo 400)

- Sin valores de contraseÃ±a, token, tarjeta.
- `path` alineado a JSON Pointer o nombre de campo flat segÃºn convenciÃ³n del repo.

## Versionado de API

- Si el contrato de error cambia en breaking way: bump `/v2` o documentar deprecaciÃ³n.

## Checklist

- [ ] OpenAPI lista `error.code` posibles por operaciÃ³n (o enlace a catÃ¡logo global).
- [ ] Cliente tiene mapa `code â†’ mensaje` para idiomas.

## Anti-patrones

- CÃ³digos nuevos por cada lÃ­nea de cÃ³digo (`ERR_LINE_42`).
- `message` en inglÃ©s mezclado con espaÃ±ol sin polÃ­tica.

## Cruce

- Vol **001** (HTTP), **040** (OpenAPI).

