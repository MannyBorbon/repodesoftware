# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\testing-qa-ci-comprehensive\SKILL.md

---

---
name: testing-qa-ci-comprehensive
description: >-
  Designs and runs exhaustive quality gates: unit and integration tests, contract
  tests, Playwright or Cypress E2E, visual regression when appropriate, coverage
  discipline, test data factories, flakiness controls, and CI workflows
  (GitHub Actions, caches, matrices). Use when the user mentions tests, QA, CI,
  regression, flaky tests, coverage, jest, vitest, playwright, e2e, snapshot,
  mocking, or release gates.
---

# Testing, QA y CI â€” compendio operativo

## CuÃ¡ndo aplicar

Cualquier cambio que toque lÃ³gica de negocio, rutas HTTP, UI crÃ­tica, migraciones, o pipelines. TambiÃ©n cuando el usuario pida â€œsubir coverageâ€, â€œdejar CI verdeâ€, â€œe2e del checkoutâ€.

## PirÃ¡mide de pruebas (orden de inversiÃ³n por defecto)

1. **Unitarias** rÃ¡pidas: funciones puras, validadores Zod, utilidades.
2. **IntegraciÃ³n**: handler + DB en memoria/docker segÃºn proyecto, o prisma con test DB.
3. **Contrato** (si hay consumidor externo): esquema OpenAPI vs respuestas reales.
4. **E2E**: flujos pocos pero representativos (login, checkout feliz, CRUD feliz).
5. **Visual / snapshot**: solo con polÃ­tica de actualizaciÃ³n clara (no infinitos falsos positivos).

## Reglas anti-flake

- Esperas: preferir `expect.poll` / `waitFor` con timeout explÃ­cito a `sleep` fijo.
- Datos: factories con valores Ãºnicos (uuid) para evitar colisiones paralelas en CI.
- Reloj: inyectar `clock` fake donde haya tiempo/expiraciÃ³n JWT en tests.
- Red: mockear terceros (Stripe, email) en integraciÃ³n salvo suite dedicada contract.

## Cobertura (sin obsesiÃ³n malsana)

- Priorizar ramas de **negocio** y **authz** sobre lÃ­neas cosmÃ©ticas.
- No excluir archivos masivamente en `coveragePathIgnorePatterns` sin comentario en PR.

## CI â€” checklist de pipeline

- [ ] InstalaciÃ³n reproducible (`lockfile` commitado).
- [ ] Cache de dependencias por OS correcto.
- [ ] Job `lint` + `typecheck` + `test` en paralelo si ahorra tiempo neto.
- [ ] Secretos vÃ­a GitHub Actions secrets, nunca echo en log.
- [ ] Artefactos: traces/playwright-report en fallo.
- [ ] Matrices Node/version alineadas a `.nvmrc` o `engines` del repo.

## E2E â€” quÃ© probar primero

| Flujo | Aserto mÃ­nimo |
|-------|----------------|
| Auth | sesiÃ³n estable; logout limpia cookies/tokens segÃºn diseÃ±o |
| CRUD | crear â†’ leer â†’ actualizar â†’ borrar sin estado zombie |
| Pago test | webhook simulado o CLI Stripe segÃºn entorno documentado |

## Mocks â€” lÃ­mites

- Mockear frontera externa, no toda la app.
- Si mock oculta bug de integraciÃ³n real, aÃ±adir al menos un test de integraciÃ³n â€œdelgadoâ€ contra servicio real en CI nocturno (si el proyecto lo tiene).

## DefiniciÃ³n de hecho (DoD) testing

- [ ] Test nuevo o existente actualizado para cada bugfix (regresiÃ³n).
- [ ] Nombre de test describe comportamiento observable, no nombre de funciÃ³n interna.
- [ ] Sin `.only` olvidado; sin skips permanentes sin issue enlazada.

## Referencia

Matrices detalladas, plantillas Playwright, estrategia DB test: [reference.md](reference.md).

