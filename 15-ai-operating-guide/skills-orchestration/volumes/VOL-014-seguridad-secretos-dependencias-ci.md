# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-014-seguridad-secretos-dependencias-ci.md

---

# VOL-014 â€” Secretos, dependencias, CI

**Skills:** `security-owasp-hardening`, `devops-containers-cicd`, `github-workflow-backups`

## Objetivo

Secretos fuera del repo; supply chain vigilada.

## Secretos

- GitHub Secrets / vault; rotaciÃ³n si leak.
- `git grep` mental: `sk_live`, `BEGIN PRIVATE`.

## Dependencias

- Lockfile commitado; `npm audit` / `pnpm audit` en CI con umbral.
- Pin de versiones crÃ­ticas (auth, crypto).

## CI

- `permissions` mÃ­nimas en Actions.
- No `echo ${{ secrets.X }}` en logs.

## Checklist

- [ ] PR que sube dependencia: changelog revisado.
- [ ] `.env.example` sin valores reales.

## Anti-patrones

- Tokens en query de webhook de prueba compartida pÃºblicamente.

## Cruce

- Vol **032** (CI testing).

