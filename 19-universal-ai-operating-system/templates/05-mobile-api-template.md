# Template — Mobile-first app + Backend API

## Estructura

```txt
mobile-api/
  mobile/
  backend/
  shared/
  tests/
  .env.example
```

## Scripts mínimos

- Mobile: `test`, `lint`
- Backend: `dev`, `build`, `test`, `lint`, `typecheck`

## Validación

- Error contract compartido.
- Retry/backoff en red móvil.
- Auth y refresh flow robusto.

## CI mínima

- Test/lint mobile + backend.
- Build backend + smoke tests.

## Rollback

1. Kill switch de feature móvil.
2. Rollback backend.
3. Hotfix cliente si crash crítico.
