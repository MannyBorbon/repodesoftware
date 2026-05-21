# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\devops-containers-cicd\SKILL.md

---

---
name: devops-containers-cicd
description: >-
  Builds reproducible delivery: Dockerfiles multi-stage, image hygiene, compose
  for local stacks, GitHub Actions workflows, environment promotion, secrets
  management, blue/green or rolling patterns at a high level, cache mounts, SBOM
  optional, and deployment rollback. Use when the user mentions Docker, compose,
  CI, CD, pipeline, deploy, Kubernetes lite, Vercel/Railway/Fly patterns, build
  cache, or production parity.
---

# DevOps: contenedores y CI/CD

## CuÃ¡ndo aplicar

Docker, pipelines, artefactos, despliegue, paridad dev/prod, optimizaciÃ³n de build, seguridad de imÃ¡genes.

## Dockerfile â€” reglas

- **Multi-stage**: builder con dev deps; runtime mÃ­nima sin compiladores.
- Usuario no root en runtime cuando el orquestador no lo fuerza distinto.
- `HEALTHCHECK` solo si hay endpoint liviano coherente.
- Pin de versiones base image (`node:22-bookworm-slim@sha256:â€¦` cuando polÃ­tica lo pida).

## Capas y cachÃ©

- Copiar `package.json`+lock antes del cÃ³digo para maximizar cache.
- `.dockerignore` agresivo: `node_modules`, `.git`, `*.md` salvo necesarios.

## Compose (local)

- Servicios: app, db, redis segÃºn stack; volÃºmenes nombrados; redes explÃ­citas.
- Variables desde `.env` local no commiteado; `env_file` documentado.

## GitHub Actions â€” seguridad

- `permissions` mÃ­nimas.
- Pin de acciones third-party a SHA si polÃ­tica estricta.
- OIDC a cloud en lugar de long-lived keys cuando sea posible.

## Entornos

- `development` / `staging` / `production` con variables distintas; prohibido reutilizar DB prod en tests automatizados.

## Rollback

- Etiquetas de imagen inmutables; deploy anterior recuperable en ventana documentada.

## DefiniciÃ³n de hecho (DoD) DevOps

- [ ] Build reproducible desde clone limpio.
- [ ] DocumentaciÃ³n de â€œcÃ³mo levantar localâ€ actualizada.
- [ ] Secretos fuera del repo; checklist de env vars en `.env.example` o doc.

## Referencia

Plantillas compose, troubleshooting build, K8s mÃ­nimo: [reference.md](reference.md).

