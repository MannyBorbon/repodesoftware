# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\ESCENARIOS-Y-STACKS.md

---

# Escenarios comunes â†’ skills (tabla extensa)

Cada fila sugiere **orden de lectura** de `SKILL.md` (sÃ­mbolo `>` = secuencia). Adaptar al stack real del `package.json`.

---

## Web app CRUD interna

`fullstack-next-prisma` > `backend-api-solid` > `errors-resilience-fullstack` > `frontend-ui-motion-2026` > `accessibility-wcag-engineering` > `testing-qa-ci-comprehensive` > `github-workflow-backups`

## Unificar manejo de errores (API + UI + logs)

`errors-resilience-fullstack` > `backend-api-solid` > `frontend-ui-motion-2026` > `observability-sre-production` > `technical-docs-api-openapi`

## Web app CRUD + reporting pesado

`database-postgresql-design-ops` > `fullstack-next-prisma` > `backend-api-solid` > `observability-sre-production`

## AutenticaciÃ³n nueva o refactor

`security-owasp-hardening` > `backend-api-solid` > `fullstack-next-prisma` > `testing-qa-ci-comprehensive`

## Solo endurecer seguridad de proyecto existente

`security-owasp-hardening` > `backend-api-solid` > `frontend-ui-motion-2026` (XSS/DOM) > `devops-containers-cicd` (secrets CI)

## Checkout nuevo desde cero

`product-ux-design-critique` > `ecommerce-stripe-stores` > `backend-api-solid` > `security-owasp-hardening` > `fullstack-next-prisma` > `testing-qa-ci-comprehensive`

## Webhook de tercero genÃ©rico (no Stripe)

`backend-api-solid` > `security-owasp-hardening` > `observability-sre-production` > `technical-docs-api-openapi`

## Landing de campaÃ±a + form lead

`marketing-websites-performance` > `frontend-ui-motion-2026` > `accessibility-wcag-engineering` > `backend-api-solid` (endpoint lead) > `security-owasp-hardening`

## Blog headless + ISR

`marketing-websites-performance` > `fullstack-next-prisma` > `observability-sre-production` (errores de revalidaciÃ³n)

## PWA offline-first

`mobile-experience-patterns` > `frontend-ui-motion-2026` > `security-owasp-hardening` (SW/cookies)

## Expo app consumiendo API propia

`mobile-experience-patterns` > `technical-docs-api-openapi` > `backend-api-solid` > `testing-qa-ci-comprehensive` (contract)

## Monorepo turborepo nuevo estÃ¡ndar

`software-architecture-rigor` > `github-workflow-backups` > `devops-containers-cicd` > `testing-qa-ci-comprehensive`

## MigraciÃ³n DB grande en producciÃ³n

`database-postgresql-design-ops` > `software-architecture-rigor` > `observability-sre-production` > `github-workflow-backups` (tag/backup)

## Incidente prod: latencia alta

`observability-sre-production` > `database-postgresql-design-ops` > `backend-api-solid` > `devops-containers-cicd`

## Incidente prod: error 5xx tras deploy

`github-workflow-backups` (revert) > `observability-sre-production` > `testing-qa-ci-comprehensive` (gap de tests)

## OpenAPI pÃºblico partner

`technical-docs-api-openapi` > `backend-api-solid` > `security-owasp-hardening` > `testing-qa-ci-comprehensive` (contract)

## Data grid editable masivo

`frontend-ui-motion-2026` > `accessibility-wcag-engineering` > `backend-api-solid` (batch save) > `database-postgresql-design-ops` (Ã­ndices)

## Multi-tenant nuevo campo aislamiento

`software-architecture-rigor` > `database-postgresql-design-ops` > `security-owasp-hardening` > `testing-qa-ci-comprehensive` (tests IDOR)

## SustituciÃ³n de librerÃ­a de UI

`frontend-ui-motion-2026` > `accessibility-wcag-engineering` > `testing-qa-ci-comprehensive` (visual/e2e) > `github-workflow-backups`

## GSAP storytelling largo

`frontend-ui-motion-2026` > `marketing-websites-performance` (CWV) > `mobile-experience-patterns` (mÃ³vil)

## Dark mode global

`frontend-ui-motion-2026` > `accessibility-wcag-engineering` > `product-ux-design-critique` (contraste percepÃ§Ã£o)

## Email transaccional nuevo proveedor

`fullstack-next-prisma` o `backend-api-solid` > `observability-sre-production` (fallos) > `security-owasp-hardening` (links tokens)

## Cola de jobs nuevo tipo de mensaje

`software-architecture-rigor` > `backend-api-solid` > `observability-sre-production` > `database-postgresql-design-ops` (outbox)

## Rate limit CDN + API

`security-owasp-hardening` > `backend-api-solid` > `devops-containers-cicd` (edge config si aplica)

## GDPR-like privacy request

`security-owasp-hardening` > `backend-api-solid` > `database-postgresql-design-ops` > `technical-docs-api-openapi` (polÃ­tica API interna)

## CLI interno nuevo

`backend-api-solid` (args validation) > `testing-qa-ci-comprehensive` > `technical-docs-api-openapi` (README uso)

## LibrerÃ­a compartida interna publish

`github-workflow-backups` > `testing-qa-ci-comprehensive` > `technical-docs-api-openapi` > `devops-containers-cicd` (registry)

---

## Matriz corta: riesgo Ã— skill mÃ­nima

| Riesgo alto en cambio | Skill mÃ­nima adicional |
|------------------------|-------------------------|
| Dinero | `ecommerce-stripe-stores` o patterns de `backend-api-solid` |
| PII | `security-owasp-hardening` |
| MigraciÃ³n | `database-postgresql-design-ops` |
| UI compleja | `accessibility-wcag-engineering` |
| Nuevo pipeline | `devops-containers-cicd` |

---

## Nota honesta sobre â€œel mÃ¡s largo del mundoâ€

No es verificable comparar contra todos los repositorios privados o corporativos. Esta biblioteca prioriza **densidad Ãºtil** (checklists, matrices, cruces) y sigue creciendo por ficheros enlazados desde `compendio-maestro/`.

