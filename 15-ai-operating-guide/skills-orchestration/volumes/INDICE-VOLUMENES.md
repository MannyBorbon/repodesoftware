# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\INDICE-VOLUMENES.md

---

# Ãndice maestro â€” volÃºmenes (`volumenes/`)

Cada **`VOL-NNN-*.md`** es un capÃ­tulo **independiente** (objetivo: mantener `SKILL.md` de cada skill bajo ~500 lÃ­neas y **desglosar** el detalle aquÃ­).

**Uso para el modelo:** leer el `SKILL.md` de la skill principal â†’ abrir **solo** los volÃºmenes listados en la columna â€œVolÃºmenesâ€ de la tabla inferior (o los que el Ã­ndice cruce por tema).

**Uso para modelos con poco contexto:** mÃ¡ximo **2â€“3** volÃºmenes por tarea, mÃ¡s el `SKILL.md` correspondiente.

---

## Mapa rÃ¡pido: tema â†’ archivo

| Tema | VolÃºmenes |
|------|-----------|
| Errores HTTP, JSON, Next, UI, Stripe, colas | 001â€“007 |
| Seguridad | 008â€“014 |
| Frontend / motion / estados | 015â€“020 |
| Marketing / SEO / CWV | 021â€“023 |
| Backend / API / validaciÃ³n | 024â€“026 |
| PostgreSQL / Prisma | 027â€“029 |
| Testing / QA / CI | 030â€“032 |
| DevOps / observabilidad | 033â€“034 |
| Arquitectura / producto / ecommerce / mobile / docs / i18n | 035â€“040 |
| GSAP dedicado (setup, storytelling, perf, patterns) | VOL-GSAP-001â€“004 |
| GSAP dedicado (smooth scroll, modularidad, SSR, bugs prod) | VOL-GSAP-005â€“008 |
| GSAP dedicado (WebGL bridge, data-viz, testing visual, incidentes) | VOL-GSAP-009â€“012 |
| GSAP dedicado (SSR streaming, CMS tokens, QA matrix, governance) | VOL-GSAP-013â€“016 |

---

## Tabla completa

| NÂº | Archivo | Skill(s) principal(es) |
|----|---------|-------------------------|
| 001 | [VOL-001-errores-http-tabla-completa.md](VOL-001-errores-http-tabla-completa.md) | `errors-resilience-fullstack`, `backend-api-solid` |
| 002 | [VOL-002-errores-json-contrato-versionado.md](VOL-002-errores-json-contrato-versionado.md) | `errors-resilience-fullstack` |
| 003 | [VOL-003-errores-next-app-router-boundaries.md](VOL-003-errores-next-app-router-boundaries.md) | `errors-resilience-fullstack`, `fullstack-next-prisma` |
| 004 | [VOL-004-errores-formularios-server-client.md](VOL-004-errores-formularios-server-client.md) | `errors-resilience-fullstack`, `frontend-ui-motion-2026` |
| 005 | [VOL-005-errores-fetch-terceros-timeouts-retry.md](VOL-005-errores-fetch-terceros-timeouts-retry.md) | `errors-resilience-fullstack`, `backend-api-solid` |
| 006 | [VOL-006-errores-stripe-webhooks-pagos.md](VOL-006-errores-stripe-webhooks-pagos.md) | `errors-resilience-fullstack`, `ecommerce-stripe-stores` |
| 007 | [VOL-007-errores-colas-workers-dlq.md](VOL-007-errores-colas-workers-dlq.md) | `errors-resilience-fullstack`, `backend-api-solid` |
| 008 | [VOL-008-seguridad-headers-cookies-csrf.md](VOL-008-seguridad-headers-cookies-csrf.md) | `security-owasp-hardening` |
| 009 | [VOL-009-seguridad-auth-sesiones-tokens.md](VOL-009-seguridad-auth-sesiones-tokens.md) | `security-owasp-hardening`, `backend-api-solid` |
| 010 | [VOL-010-seguridad-inyeccion-sql-nosql.md](VOL-010-seguridad-inyeccion-sql-nosql.md) | `security-owasp-hardening`, `database-postgresql-design-ops` |
| 011 | [VOL-011-seguridad-xss-dom-csp.md](VOL-011-seguridad-xss-dom-csp.md) | `security-owasp-hardening`, `frontend-ui-motion-2026` |
| 012 | [VOL-012-seguridad-ssrf-open-redirect.md](VOL-012-seguridad-ssrf-open-redirect.md) | `security-owasp-hardening`, `backend-api-solid` |
| 013 | [VOL-013-seguridad-uploads-archivos.md](VOL-013-seguridad-uploads-archivos.md) | `security-owasp-hardening`, `backend-api-solid` |
| 014 | [VOL-014-seguridad-secretos-dependencias-ci.md](VOL-014-seguridad-secretos-dependencias-ci.md) | `security-owasp-hardening`, `devops-containers-cicd` |
| 015 | [VOL-015-frontend-estados-loading-empty-error.md](VOL-015-frontend-estados-loading-empty-error.md) | `frontend-ui-motion-2026` |
| 016 | [VOL-016-frontend-formularios-accesibles.md](VOL-016-frontend-formularios-accesibles.md) | `frontend-ui-motion-2026`, `accessibility-wcag-engineering` |
| 017 | [VOL-017-frontend-motion-css-transiciones.md](VOL-017-frontend-motion-css-transiciones.md) | `frontend-ui-motion-2026` |
| 018 | [VOL-018-frontend-gsap-scrolltrigger-react.md](VOL-018-frontend-gsap-scrolltrigger-react.md) | `frontend-ui-motion-2026` |
| 019 | [VOL-019-frontend-performance-listas-media.md](VOL-019-frontend-performance-listas-media.md) | `frontend-ui-motion-2026`, `marketing-websites-performance` |
| 020 | [VOL-020-frontend-rsc-use-client-limites.md](VOL-020-frontend-rsc-use-client-limites.md) | `fullstack-next-prisma`, `frontend-ui-motion-2026` |
| 021 | [VOL-021-marketing-seo-meta-canonical-og.md](VOL-021-marketing-seo-meta-canonical-og.md) | `marketing-websites-performance` |
| 022 | [VOL-022-marketing-cwv-lcp-cls-inp.md](VOL-022-marketing-cwv-lcp-cls-inp.md) | `marketing-websites-performance` |
| 023 | [VOL-023-marketing-jsonld-consent-analytics.md](VOL-023-marketing-jsonld-consent-analytics.md) | `marketing-websites-performance` |
| 024 | [VOL-024-backend-validacion-zod-boundaries.md](VOL-024-backend-validacion-zod-boundaries.md) | `backend-api-solid` |
| 025 | [VOL-025-backend-authz-idor-ownership.md](VOL-025-backend-authz-idor-ownership.md) | `backend-api-solid`, `security-owasp-hardening` |
| 026 | [VOL-026-backend-rate-limit-idempotencia-webhooks.md](VOL-026-backend-rate-limit-idempotencia-webhooks.md) | `backend-api-solid` |
| 027 | [VOL-027-database-indices-explain-migraciones.md](VOL-027-database-indices-explain-migraciones.md) | `database-postgresql-design-ops` |
| 028 | [VOL-028-database-transacciones-locks-deadlock.md](VOL-028-database-transacciones-locks-deadlock.md) | `database-postgresql-design-ops` |
| 029 | [VOL-029-database-prisma-patterns-raw-migrate.md](VOL-029-database-prisma-patterns-raw-migrate.md) | `database-postgresql-design-ops`, `fullstack-next-prisma` |
| 030 | [VOL-030-testing-unit-integration-contract.md](VOL-030-testing-unit-integration-contract.md) | `testing-qa-ci-comprehensive` |
| 031 | [VOL-031-testing-e2e-playwright-flake.md](VOL-031-testing-e2e-playwright-flake.md) | `testing-qa-ci-comprehensive` |
| 032 | [VOL-032-testing-ci-github-actions.md](VOL-032-testing-ci-github-actions.md) | `testing-qa-ci-comprehensive`, `devops-containers-cicd` |
| 033 | [VOL-033-devops-docker-compose-prod-parity.md](VOL-033-devops-docker-compose-prod-parity.md) | `devops-containers-cicd` |
| 034 | [VOL-034-observabilidad-logs-trazas-metricas-slo.md](VOL-034-observabilidad-logs-trazas-metricas-slo.md) | `observability-sre-production` |
| 035 | [VOL-035-arquitectura-modulos-adr-multi-tenant.md](VOL-035-arquitectura-modulos-adr-multi-tenant.md) | `software-architecture-rigor` |
| 036 | [VOL-036-producto-ux-flujos-heuristicas.md](VOL-036-producto-ux-flujos-heuristicas.md) | `product-ux-design-critique` |
| 037 | [VOL-037-ecommerce-catalogo-checkout-estados.md](VOL-037-ecommerce-catalogo-checkout-estados.md) | `ecommerce-stripe-stores`, `product-ux-design-critique` |
| 038 | [VOL-038-mobile-pwa-service-worker-cache.md](VOL-038-mobile-pwa-service-worker-cache.md) | `mobile-experience-patterns` |
| 039 | [VOL-039-internacionalizacion-fechas-numeros-rtl.md](VOL-039-internacionalizacion-fechas-numeros-rtl.md) | `frontend-ui-motion-2026`, `marketing-websites-performance` |
| 040 | [VOL-040-openapi-readme-changelog-versionado.md](VOL-040-openapi-readme-changelog-versionado.md) | `technical-docs-api-openapi` |
| GSAP-001 | [VOL-GSAP-001-setup.md](VOL-GSAP-001-setup.md) | `frontend-ui-motion-2026` |
| GSAP-002 | [VOL-GSAP-002-scroll-storytelling.md](VOL-GSAP-002-scroll-storytelling.md) | `frontend-ui-motion-2026`, `marketing-websites-performance` |
| GSAP-003 | [VOL-GSAP-003-perf-debugging.md](VOL-GSAP-003-perf-debugging.md) | `frontend-ui-motion-2026`, `observability-sre-production` |
| GSAP-004 | [VOL-GSAP-004-patterns-react-vite-next.md](VOL-GSAP-004-patterns-react-vite-next.md) | `frontend-ui-motion-2026`, `fullstack-next-prisma` |
| GSAP-005 | [VOL-GSAP-005-lenis-scrollsmoother.md](VOL-GSAP-005-lenis-scrollsmoother.md) | `frontend-ui-motion-2026`, `marketing-websites-performance` |
| GSAP-006 | [VOL-GSAP-006-timelines-modulares-enterprise.md](VOL-GSAP-006-timelines-modulares-enterprise.md) | `frontend-ui-motion-2026`, `software-architecture-rigor` |
| GSAP-007 | [VOL-GSAP-007-ssr-hardening-next.md](VOL-GSAP-007-ssr-hardening-next.md) | `fullstack-next-prisma`, `frontend-ui-motion-2026`, `security-owasp-hardening` |
| GSAP-008 | [VOL-GSAP-008-matriz-extrema-bugs-produccion.md](VOL-GSAP-008-matriz-extrema-bugs-produccion.md) | `frontend-ui-motion-2026`, `errors-resilience-fullstack`, `observability-sre-production` |
| GSAP-009 | [VOL-GSAP-009-webgl-threejs-bridge.md](VOL-GSAP-009-webgl-threejs-bridge.md) | `frontend-ui-motion-2026`, `software-architecture-rigor` |
| GSAP-010 | [VOL-GSAP-010-data-viz-motion.md](VOL-GSAP-010-data-viz-motion.md) | `frontend-ui-motion-2026`, `product-ux-design-critique`, `observability-sre-production` |
| GSAP-011 | [VOL-GSAP-011-testing-visual-regression-motion.md](VOL-GSAP-011-testing-visual-regression-motion.md) | `testing-qa-ci-comprehensive`, `frontend-ui-motion-2026` |
| GSAP-012 | [VOL-GSAP-012-playbook-incidentes-produccion.md](VOL-GSAP-012-playbook-incidentes-produccion.md) | `observability-sre-production`, `errors-resilience-fullstack`, `frontend-ui-motion-2026` |
| GSAP-013 | [VOL-GSAP-013-ssr-streaming-rsc-motion-boundaries.md](VOL-GSAP-013-ssr-streaming-rsc-motion-boundaries.md) | `fullstack-next-prisma`, `frontend-ui-motion-2026` |
| GSAP-014 | [VOL-GSAP-014-cms-driven-motion-tokens.md](VOL-GSAP-014-cms-driven-motion-tokens.md) | `frontend-ui-motion-2026`, `technical-docs-api-openapi` |
| GSAP-015 | [VOL-GSAP-015-qa-matrix-cross-browser.md](VOL-GSAP-015-qa-matrix-cross-browser.md) | `testing-qa-ci-comprehensive`, `frontend-ui-motion-2026`, `accessibility-wcag-engineering` |
| GSAP-016 | [VOL-GSAP-016-governance-approval-workflow-enterprise.md](VOL-GSAP-016-governance-approval-workflow-enterprise.md) | `software-architecture-rigor`, `observability-sre-production`, `product-ux-design-critique` |

---

## Mantenimiento

Al aÃ±adir nuevos volÃºmenes (numÃ©ricos o prefijos temÃ¡ticos como `VOL-GSAP-*`), actualizar esta tabla y la secciÃ³n correspondiente en `../CATALOGO-COMPLETO.md`.

