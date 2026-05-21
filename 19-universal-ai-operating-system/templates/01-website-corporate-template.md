# Template — Website corporativo

## Estructura

```txt
website/
  src/
  public/
  docs/
  .env.example
  package.json
```

## Scripts mínimos

- `dev`
- `build`
- `test`
- `lint`

## Validación

- SEO base (`title`, `description`, OG).
- Estados de error/empty en formularios de contacto.

## CI mínima

- Lint + tests + build.

## Rollback

1. Revertir build estático previo.
2. Invalidar CDN cache.
