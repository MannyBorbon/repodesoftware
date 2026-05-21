# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\testing-qa-ci-comprehensive\reference.md

---

# Testing / CI â€” referencia extendida

## Plantilla Playwright (conceptual)

- `test.beforeEach` autentica vÃ­a API seed si existe; no repetir UI login 40 veces salvo que se testee login.
- `storageState` para reutilizar sesiÃ³n en suites no dedicadas a auth.

## Factories (patrÃ³n)

```ts
export function buildUser(over: Partial<User> = {}) {
  return { id: crypto.randomUUID(), email: `u_${crypto.randomUUID()}@test.local`, ...over };
}
```

## Contract testing (HTTP)

- Guardar fixture golden de respuesta **sin** timestamps volÃ¡tiles; normalizar con serializers de test.

## Migraciones en CI

- `prisma migrate deploy` contra servicio efÃ­mero o docker-compose job dependency.
- Seed mÃ­nimo idempotente.

## Matriz: tipo de cambio â†’ pruebas mÃ­nimas

| Cambio | MÃ­nimo |
|--------|--------|
| Zod schema | unit del schema + un integration que use el handler |
| UI copy sola | snapshot solo si el proyecto ya lo usa; si no, visual manual |
| Authz nueva rama | unit de policy + e2e del caso denegado |
| Webhook | test de firma invÃ¡lida + idempotencia duplicada |

## Anti-patrones

- Tests que dependen del orden global de ejecuciÃ³n.
- Datos compartidos mutados entre archivos sin transacciÃ³n/rollback.

## GitHub Actions â€” snippet mental

- `permissions: contents: read` por defecto; ampliar solo si hace falta.
- `concurrency: group: ${{ github.workflow }}-${{ github.ref }}` para cancelar pushes viejos.

## Load testing (solo si se pide)

- Definir SLO medido; rampa gradual; datos anonimizados; nunca contra producciÃ³n sin autorizaciÃ³n explÃ­cita escrita.

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

