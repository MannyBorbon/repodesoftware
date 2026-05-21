# Template — CMS / Content Platform

## Estructura

```txt
cms-platform/
  app/
  admin/
  api/
  media/
  tests/
  .env.example
```

## Scripts mínimos

- `dev`, `build`, `test`, `lint`, `typecheck`

## Validación

- Roles editoriales claros.
- Draft/publish workflow.
- Sanitización de contenido renderizable.

## CI mínima

- Lint + typecheck + test + build.

## Rollback

1. Restaurar versión previa de contenido.
2. Revertir despliegue.
3. Reindexar contenido si aplica.
