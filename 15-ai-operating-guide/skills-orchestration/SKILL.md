# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\SKILL.md

---

---
name: compendio-maestro
description: >-
  Orchestrates the full personal skill library for maximum rigor on large or
  ambiguous tasks. Loads reading order, cross-skill dependencies, global
  checklists, and points to CATALOGO-COMPLETO.md. Use when the user asks for
  compendio, maximum detail, all skills, fullstack end-to-end, production hardening,
  audit-level delivery, or "leave nothing unspecified".
---

# Compendio maestro â€” orquestaciÃ³n de skills

## CuÃ¡ndo activar

- Tareas ambiguas de gran alcance (â€œhaz la tienda completaâ€, â€œaudita el proyectoâ€, â€œponlo production-readyâ€).
- PeticiÃ³n explÃ­cita de **compendio**, **mÃ¡ximo detalle**, **todas las skills**, **sin dejar cabos sueltos**.

## Orden de lectura obligatorio (iteraciÃ³n 1)

1. Este archivo (`compendio-maestro/SKILL.md`).
2. [CATALOGO-COMPLETO.md](CATALOGO-COMPLETO.md) â€” mapa de **todas** las skills, archivos y combinaciones tÃ­picas.
3. [ESCENARIOS-Y-STACKS.md](ESCENARIOS-Y-STACKS.md) â€” escenarios concretos y orden de lectura de skills.
4. [volumenes/INDICE-VOLUMENES.md](volumenes/INDICE-VOLUMENES.md) â€” **40 volÃºmenes** temÃ¡ticos (`VOL-001`â€¦`VOL-040`); abrir solo los que correspondan al tema.
5. `SKILL.md` de **cada** skill del subconjunto pertinente (no hace falta leer todas las skills si la tarea es acotada).
6. `reference.md` de cada skill del subconjunto **y** los `VOL-NNN` enlazados desde el Ã­ndice, antes de merge/deploy/pagos/migraciones/PWA arriesgadas.

## Regla de composiciÃ³n (multi-skill)

| Naturaleza de la tarea | Skills mÃ­nimas |
|------------------------|----------------|
| Feature Next + BD + UI | `fullstack-next-prisma` + `frontend-ui-motion-2026` + `backend-api-solid` + `errors-resilience-fullstack` |
| Checkout / dinero | `ecommerce-stripe-stores` + `backend-api-solid` + `security-owasp-hardening` + `testing-qa-ci-comprehensive` |
| Lanzamiento / CI | `devops-containers-cicd` + `github-workflow-backups` + `testing-qa-ci-comprehensive` |
| Rendimiento / SEO marketing | `marketing-websites-performance` + `frontend-ui-motion-2026` |
| DiseÃ±o producto + UI | `product-ux-design-critique` + `frontend-ui-motion-2026` |
| Arquitectura grande | `software-architecture-rigor` + `database-postgresql-design-ops` + `observability-sre-production` |
| Mobile instalable | `mobile-experience-patterns` + `frontend-ui-motion-2026` |
| DocumentaciÃ³n pÃºblica / partners | `technical-docs-api-openapi` + `backend-api-solid` |

## Anti-sobreabordaje

- Si la tarea es **una** lÃ­nea en **un** archivo, usar **solo** la skill del dominio (p. ej. `github-workflow-backups`) sin invocar el compendio completo.
- El compendio busca **exhaustividad**, no burocracia en tareas triviales.

## Entrega bajo modo compendio

Incluir en la respuesta final:

1. **Skills aplicadas** (lista explÃ­cita).
2. **Checklists DoD** consolidados relevantes (no repetir Ã­tems irrelevantes).
3. **Riesgos residuales** y quÃ© skill los cubrirÃ­a en un siguiente paso.

## Archivos adicionales en esta carpeta

- [CATALOGO-COMPLETO.md](CATALOGO-COMPLETO.md): inventario y matrices de cruce.
- [GLOSARIO-TERMINOS.md](GLOSARIO-TERMINOS.md): definiciones y acrÃ³nimos.
- [CHECKLISTS-UNIVERSALES.md](CHECKLISTS-UNIVERSALES.md): mega-lista Aâ€“Z para modo exhaustivo.
- [GUIA-MODELOS-LIMITADOS.md](GUIA-MODELOS-LIMITADOS.md): cÃ³mo usar skills con modelos poco contexto o menos capaces.
- [volumenes/INDICE-VOLUMENES.md](volumenes/INDICE-VOLUMENES.md): volÃºmenes **001â€“040** (detalle sin inflar cada `SKILL.md` mÃ¡s allÃ¡ del lÃ­mite recomendado).

