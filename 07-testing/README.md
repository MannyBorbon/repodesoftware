# 07 — Testing

## Archivos en esta sección

| Archivo | Contenido |
|---------|-----------|
| [01-unit-testing.md](./01-unit-testing.md) | Tests unitarios: Jest, Vitest, mocking, assertions |
| [02-integration-testing.md](./02-integration-testing.md) | Tests de integración: Supertest, bases de datos en test |
| [03-e2e-testing.md](./03-e2e-testing.md) | Tests end-to-end: Playwright, Cypress |
| [04-tdd.md](./04-tdd.md) | Test-Driven Development: Red-Green-Refactor |

## La pirámide de testing

```
        /\
       /  \
      / E2E \       ← pocos, lentos, costosos (10%)
     /--------\
    / Integration\  ← medianos (20%)
   /--------------\
  /   Unit Tests   \ ← muchos, rápidos, baratos (70%)
 /------------------\
```

## Regla maestra de IA

> **Un test que no puede fallar no sirve.** Antes de escribir código de producción, escribe el test que fallará si el código está mal. La cobertura del 100% no garantiza calidad — los tests deben probar comportamiento real, no detalles de implementación.
