# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-032-testing-ci-github-actions.md

---

# VOL-032 â€” CI con GitHub Actions

**Skills:** `testing-qa-ci-comprehensive`, `devops-containers-cicd`

## Objetivo

Pipeline rÃ¡pido, reproducible, seguro.

## Jobs

- `lint`, `typecheck`, `test` â€” paralelo si ahorra tiempo.
- Cache de dependencias correcto por OS.

## Permisos

- `permissions: contents: read` por defecto.

## Matrices

- Versiones Node alineadas a `engines` / `.nvmrc`.

## Checklist

- [ ] Secretos nunca en echo.
- [ ] `concurrency` para cancelar runs viejos en misma rama.

## Anti-patrones

- `continue-on-error: true` en test sin razÃ³n.

## Cruce

- Vol **014**, **033**.

