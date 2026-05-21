# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\CATALOGO-COMPLETO.md

---

# CatÃ¡logo completo â€” biblioteca de skills personales

**UbicaciÃ³n raÃ­z:** `C:/Users/Chef Manuel/.cursor/skills/` (ajustar usuario si difiere).

**PropÃ³sito:** Este documento es el **Ã­ndice maestro** de la biblioteca mÃ¡s extensa posible: nombres de carpetas, archivos, disparadores y **matrices de combinaciÃ³n** para que ningÃºn modelo dude quÃ© leer ni en quÃ© orden.

---

## Leyenda

| SÃ­mbolo | Significado |
|---------|-------------|
| `S` | `SKILL.md` (prioridad 1) |
| `R` | `reference.md` (prioridad 2) |
| `+` | Leer ambos |
| `â†’` | Orden de lectura |

---

## Inventario alfabÃ©tico por carpeta

### backend-api-solid

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | API, REST, route handler, webhook, validaciÃ³n, authz, idempotencia, rate limit, cron, cola |
| Base repo | `D:/repo de software/05-security/`, `03-web-development/`, `11-databases/`, `16-code-templates/` |
| Empareja con | `security-owasp-hardening`, `fullstack-next-prisma`, `observability-sre-production` |

### compendio-maestro

| Campo | Valor |
|-------|--------|
| Archivos | `S`, `CATALOGO-COMPLETO.md`, `GLOSARIO-TERMINOS.md` |
| Disparadores | compendio, audit, production-ready, todas las skills, mÃ¡ximo detalle |
| Empareja con | Cualquier subconjunto segÃºn matriz inferior |

### database-postgresql-design-ops

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | PostgreSQL, Prisma schema, migraciÃ³n, Ã­ndice, EXPLAIN, locking, particiÃ³n, rÃ©plica, backup BD |
| Empareja con | `fullstack-next-prisma`, `backend-api-solid`, `software-architecture-rigor` |

### devops-containers-cicd

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | Docker, Dockerfile, compose, GitHub Actions, pipeline, deploy, secretos CI, artefacto, rollback |
| Empareja con | `github-workflow-backups`, `observability-sre-production`, `testing-qa-ci-comprehensive` |

### errors-resilience-fullstack

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | errores, error handling, 4xx, 5xx, try/catch, boundary, error.tsx, toast error, resiliencia, retry, webhook error |
| Empareja con | `backend-api-solid`, `fullstack-next-prisma`, `frontend-ui-motion-2026`, `observability-sre-production`, `ecommerce-stripe-stores` |

### ecommerce-stripe-stores

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | ecommerce, Stripe, checkout, carrito, webhook pago, suscripciÃ³n, reembolso |
| Empareja con | `backend-api-solid`, `security-owasp-hardening`, `product-ux-design-critique` |

### frontend-ui-motion-2026

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | UI, Tailwind, shadcn, animaciÃ³n, GSAP, Framer, RSC, a11y, formularios, modales |
| Empareja con | `accessibility-wcag-engineering`, `mobile-experience-patterns`, `marketing-websites-performance` |

### fullstack-next-prisma

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | Next.js, App Router, Prisma, server action, RSC, dashboard SaaS |
| Empareja con | `backend-api-solid`, `database-postgresql-design-ops`, `frontend-ui-motion-2026` |

### github-workflow-backups

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | commit, push, PR, merge, rama, tag, release, backup, conflicto |
| Empareja con | `devops-containers-cicd`, `testing-qa-ci-comprehensive` |

### marketing-websites-performance

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | landing, SEO, Lighthouse, CWV, OG, blog, brochure |
| Empareja con | `frontend-ui-motion-2026`, `technical-docs-api-openapi` |

### mobile-experience-patterns

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | PWA, responsive, touch, safe-area, Expo, RN |
| Empareja con | `frontend-ui-motion-2026`, `marketing-websites-performance` |

### observability-sre-production

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | logs, mÃ©tricas, trazas, SLO, alertas, runbooks, incidente, on-call |
| Empareja con | `backend-api-solid`, `devops-containers-cicd` |

### product-ux-design-critique

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | UX, flujo, onboarding, checkout UX, crÃ­tica severidad, copy |
| Empareja con | `ecommerce-stripe-stores`, `frontend-ui-motion-2026` |

### security-owasp-hardening

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | OWASP, XSS, CSRF, SSRF, headers, secretos, dependencias, threat model |
| Empareja con | `backend-api-solid`, `fullstack-next-prisma`, `ecommerce-stripe-stores` |

### software-architecture-rigor

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | arquitectura, ADR, monolito, microservicio, multi-tenant, trade-off |
| Empareja con | `database-postgresql-design-ops`, `observability-sre-production` |

### technical-docs-api-openapi

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | OpenAPI, Swagger, README API, changelog, RFC, guÃ­a integraciÃ³n |
| Empareja con | `backend-api-solid`, `github-workflow-backups` |

### testing-qa-ci-comprehensive

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | test, jest, vitest, playwright, e2e, contrato, mock, coverage, CI |
| Empareja con | `github-workflow-backups`, `fullstack-next-prisma` |

### accessibility-wcag-engineering

| Campo | Valor |
|-------|--------|
| Archivos | `S` + `R` |
| Disparadores | WCAG, ARIA, teclado, lector pantalla, focus trap, auditorÃ­a a11y |
| Empareja con | `frontend-ui-motion-2026`, `product-ux-design-critique` |

---

## Matriz: tipo de proyecto â†’ skills (orden sugerido)

### SaaS B2B (web)

`software-architecture-rigor` â†’ `fullstack-next-prisma` â†’ `backend-api-solid` â†’ `database-postgresql-design-ops` â†’ `security-owasp-hardening` â†’ `frontend-ui-motion-2026` â†’ `accessibility-wcag-engineering` â†’ `testing-qa-ci-comprehensive` â†’ `github-workflow-backups` â†’ `observability-sre-production` â†’ `technical-docs-api-openapi`

### Tienda online

`product-ux-design-critique` â†’ `ecommerce-stripe-stores` â†’ `backend-api-solid` â†’ `security-owasp-hardening` â†’ `fullstack-next-prisma` â†’ `frontend-ui-motion-2026` â†’ `testing-qa-ci-comprehensive` â†’ `observability-sre-production`

### Site marketing + blog

`marketing-websites-performance` â†’ `frontend-ui-motion-2026` â†’ `accessibility-wcag-engineering` â†’ `technical-docs-api-openapi` (si hay API pÃºblica documentada)

### App mÃ³vil web + PWA

`mobile-experience-patterns` â†’ `frontend-ui-motion-2026` â†’ `security-owasp-hardening` (SW y cookies) â†’ `marketing-websites-performance` (OG/share)

### Plataforma data-heavy

`software-architecture-rigor` â†’ `database-postgresql-design-ops` â†’ `backend-api-solid` â†’ `observability-sre-production` â†’ `testing-qa-ci-comprehensive`

### Solo DevOps / release

`github-workflow-backups` â†’ `devops-containers-cicd` â†’ `testing-qa-ci-comprehensive` â†’ `observability-sre-production`

---

## Matriz: artefacto entregable â†’ checklist mÃ­nima consolidada

| Artefacto | Checklists a cruzar (Ã­dem en cada `SKILL.md` / `R`) |
|-----------|------------------------------------------------------|
| Endpoint nuevo | `backend-api-solid`, `security-owasp-hardening`, `observability-sre-production` |
| MigraciÃ³n BD | `database-postgresql-design-ops`, `fullstack-next-prisma` o `backend-api-solid` |
| Pantalla nueva | `frontend-ui-motion-2026`, `accessibility-wcag-engineering`, `product-ux-design-critique` si flujo |
| Pipeline CI | `testing-qa-ci-comprehensive`, `devops-containers-cicd`, `github-workflow-backups` |
| Webhook Stripe | `ecommerce-stripe-stores`, `backend-api-solid`, `security-owasp-hardening` |

---

## Mapa de dependencias (lectura cruzada)

```
security-owasp-hardening
    â†– backend-api-solid â†” fullstack-next-prisma
    â†– ecommerce-stripe-stores
database-postgresql-design-ops
    â†– fullstack-next-prisma
    â†– software-architecture-rigor
observability-sre-production
    â†– backend-api-solid
    â†– devops-containers-cicd
testing-qa-ci-comprehensive
    â†– github-workflow-backups
    â†– (casi todas las skills de cÃ³digo)
accessibility-wcag-engineering
    â†– frontend-ui-motion-2026
    â†– product-ux-design-critique
```

---

## ConvenciÃ³n de rutas del repo de conocimiento

Cuando `D:/repo de software/` estÃ© en el workspace, el orden genÃ©rico es:

1. `05-security/` para cualquier dato usuario, auth, pago, PII.
2. `03-web-development/` para web stack.
3. `11-databases/` para persistencia.
4. `16-code-templates/` para snippets probados.
5. `02-software-architecture/` para decisiones estructurales.

Si falta el workspace: declarar una vez y seguir con documentaciÃ³n oficial versionada al `package.json` del proyecto activo.

---

## FilosofÃ­a de exhaustividad

- **Nada** de seguridad o dinero se implementa leyendo una sola skill.
- **Toda** migraciÃ³n destructiva pasa por `database-postgresql-design-ops` + backup (`github-workflow-backups` / runbooks `observability-sre-production`).
- **Toda** superficie HTML pÃºblica pasa por `marketing-websites-performance` o `frontend-ui-motion-2026` + `accessibility-wcag-engineering` segÃºn caso.

---

## Ãndice de archivos por carpeta (verificaciÃ³n rÃ¡pida)

| Carpeta | Archivos esperados |
|---------|---------------------|
| accessibility-wcag-engineering | SKILL.md, reference.md |
| backend-api-solid | SKILL.md, reference.md |
| compendio-maestro | SKILL.md, CATALOGO-COMPLETO.md, GLOSARIO-TERMINOS.md, CHECKLISTS-UNIVERSALES.md, ESCENARIOS-Y-STACKS.md, GUIA-MODELOS-LIMITADOS.md, volumenes/ (INDICE + VOL-001â€¦040 + VOL-GSAP-001â€¦016) |
| database-postgresql-design-ops | SKILL.md, reference.md |
| devops-containers-cicd | SKILL.md, reference.md |
| ecommerce-stripe-stores | SKILL.md, reference.md |
| errors-resilience-fullstack | SKILL.md, reference.md |
| frontend-ui-motion-2026 | SKILL.md, reference.md |
| fullstack-next-prisma | SKILL.md, reference.md |
| github-workflow-backups | SKILL.md, reference.md |
| marketing-websites-performance | SKILL.md, reference.md |
| mobile-experience-patterns | SKILL.md, reference.md |
| observability-sre-production | SKILL.md, reference.md |
| product-ux-design-critique | SKILL.md, reference.md |
| security-owasp-hardening | SKILL.md, reference.md |
| software-architecture-rigor | SKILL.md, reference.md |
| technical-docs-api-openapi | SKILL.md, reference.md |
| testing-qa-ci-comprehensive | SKILL.md, reference.md |

---

## VolÃºmenes (`compendio-maestro/volumenes/`)

Cada `SKILL.md` de skill de dominio se mantiene **acotado** (recomendaciÃ³n ~500 lÃ­neas). El detalle longitudinal estÃ¡ en **56 archivos** (40 `VOL-NNN-*.md` + 16 `VOL-GSAP-*.md`) mÃ¡s el Ã­ndice: [volumenes/INDICE-VOLUMENES.md](volumenes/INDICE-VOLUMENES.md).

---

## Modo â€œauditorÃ­aâ€ (checklist de meta-nivel)

- [ ] Â¿Hay datos sensibles? â†’ `security-owasp-hardening` + `backend-api-solid`
- [ ] Â¿Hay BD? â†’ `database-postgresql-design-ops`
- [ ] Â¿Hay deploy? â†’ `devops-containers-cicd` + `github-workflow-backups`
- [ ] Â¿Hay UI? â†’ `frontend-ui-motion-2026` + `accessibility-wcag-engineering`
- [ ] Â¿Hay flujos de error / resiliencia / APIs? â†’ `errors-resilience-fullstack` + `backend-api-solid`
- [ ] Â¿Hay negocio / copy / flujo? â†’ `product-ux-design-critique`
- [ ] Â¿Hay SLA? â†’ `observability-sre-production` + `software-architecture-rigor`

---

## Historial de versiones (manual)

Actualizar esta tabla cuando se aÃ±adan skills o se partan referencias:

| Fecha | Cambio |
|-------|--------|
| 2026-04-27 | Biblioteca ampliada (compendio, skills transversales, catÃ¡logo); skill `errors-resilience-fullstack`; `GUIA-MODELOS-LIMITADOS.md`; **40 volÃºmenes** en `volumenes/` |
| 2026-04-27 | Se aÃ±aden volÃºmenes dedicados GSAP: `VOL-GSAP-001` a `VOL-GSAP-004` (setup, storytelling, perf/debug, patterns React/Vite/Next) |
| 2026-04-27 | Se aÃ±aden volÃºmenes dedicados GSAP: `VOL-GSAP-005` a `VOL-GSAP-008` (Lenis/ScrollSmoother, timelines modulares enterprise, SSR hardening Next, matriz extrema bugs prod) |
| 2026-04-27 | Se aÃ±aden volÃºmenes dedicados GSAP: `VOL-GSAP-009` a `VOL-GSAP-012` (WebGL/Three.js bridge, data-viz motion, visual regression testing, playbook de incidentes prod) |
| 2026-04-27 | Se aÃ±aden volÃºmenes dedicados GSAP: `VOL-GSAP-013` a `VOL-GSAP-016` (SSR streaming + RSC boundaries, CMS-driven motion tokens, QA matrix cross-browser, governance/approval workflow enterprise) |

---

## Nota sobre lÃ­mites de contexto del modelo

Este catÃ¡logo puede ser **muy largo** a propÃ³sito. El modelo debe:

1. Cargar **solo** las filas de matriz relevantes a la tarea actual.
2. Leer `SKILL.md` completos del subconjunto.
3. Usar `reference.md` como segunda pasada antes de merge/deploy/pagos.

No imprimir Ã­ntegramente este archivo al usuario salvo que lo pida.

