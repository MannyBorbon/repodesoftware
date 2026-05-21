# Template — SaaS dashboard multi-tenant

## Estructura

```txt
saas/
  app/
  components/
  lib/
  prisma/
  tests/
  .env.example
```

## Scripts mínimos

- `dev`, `build`, `test`, `lint`, `typecheck`, `db:migrate`

## Validación

- Scope por tenant en lecturas/mutaciones.
- RBAC (`owner`, `editor`, `viewer`).
- Contrato de error API estable.

## CI mínima

- Lint + typecheck + tests + build + migration check.

## Rollback

1. Rollback release.
2. Revertir migración compatible.
3. Verificar integridad de tenant scope.
