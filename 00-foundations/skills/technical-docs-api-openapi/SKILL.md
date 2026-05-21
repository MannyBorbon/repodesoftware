# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\technical-docs-api-openapi\SKILL.md

---

---
name: technical-docs-api-openapi
description: >-
  Authors technical documentation and API contracts: OpenAPI 3.x, examples,
  error schemas, versioning, changelogs, README architecture sections, RFC-lite
  proposals, and partner integration guides. Use when the user mentions OpenAPI,
  Swagger, API docs, README, developer portal, changelog, breaking change,
  deprecation, or integration guide.
---

# DocumentaciÃ³n tÃ©cnica y contratos API

## CuÃ¡ndo aplicar

APIs pÃºblicas, internas entre equipos, SDKs, webhooks documentados, README de monorepo, guÃ­as de contribuciÃ³n tÃ©cnica.

## OpenAPI â€” calidad mÃ­nima

- Cada ruta: `summary`, `description`, `operationId` estable.
- **Errores** documentados con esquema comÃºn (`problem+json` o convenciÃ³n del proyecto).
- **Ejemplos** realistas (no `foo` everywhere) con datos ficticios vÃ¡lidos.
- **Seguridad**: `bearerAuth`, `cookieAuth`, etc. coherentes con implementaciÃ³n.

## Versionado

- Prefijo `/v1` o header; polÃ­tica de deprecaciÃ³n con fecha y migraciÃ³n.

## Changelog (Keep a Changelog estilo)

- Secciones Added/Changed/Fixed/Removed; breaking arriba con guÃ­a de migraciÃ³n.

## README de servicio

- CÃ³mo correr local en â‰¤ 10 pasos.
- Variables de entorno tabla.
- Arquitectura en 1 diagrama o lista C4-lite.

## RFC-lite (cambios grandes)

- Contexto, propuesta, alternativas, riesgos, plan de rollout.

## DefiniciÃ³n de hecho (DoD) docs

- [ ] Ejemplos copy-paste verificados contra ambiente local/staging.
- [ ] Campos requeridos vs opcionales explÃ­citos.
- [ ] CÃ³digos de error listados o enlazados a catÃ¡logo.

## Referencia

Plantilla OpenAPI YAML parcial, estilo de escritura: [reference.md](reference.md).

