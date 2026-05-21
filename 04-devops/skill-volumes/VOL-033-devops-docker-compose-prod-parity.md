# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-033-devops-docker-compose-prod-parity.md

---

# VOL-033 â€” Docker, compose, paridad con prod

**Skills:** `devops-containers-cicd`

## Dockerfile

- Multi-stage; usuario no root; `.dockerignore` agresivo.

## Compose local

- Servicios mÃ­nimos: app, db, redis segÃºn stack.
- Variables por `env_file` no commiteado.

## Paridad

- Misma mayor de Node que prod; mismas env names.

## Checklist

- [ ] `docker compose up` documentado en README.
- [ ] Healthchecks coherentes con Vol **backend** health.

## Anti-patrones

- `latest` sin digest en prod.

## Cruce

- Vol **014**, **034**.

