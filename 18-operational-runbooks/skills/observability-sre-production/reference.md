# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\observability-sre-production\reference.md

---

# Observabilidad â€” referencia extendida

## RED method (requests)

- **Rate**, **Errors**, **Duration** por ruta clave.

## USE method (recursos)

- **Utilization**, **Saturation**, **Errors** para CPU, disco, red, DB conexiones.

## Mapa de mÃ©tricas mÃ­nimas web

| MÃ©trica | Objetivo |
|---------|----------|
| `http.server.duration` p99 | budget por ruta |
| `db.client.operation.duration` | detectar N+1 agregado |
| `queue.lag` | backpressure |

## Sentry / error tracking

- Tags estables (`checkout`, `stripe_webhook`); evitar PII en tags.
- Fingerprint custom solo si agrupa falsos positivos conocidos.

## Postmortem corto

- Timeline; impacto; causa raÃ­z; quÃ© funcionÃ³; acciones con fecha; enlaces a PRs.

## Anti-patrones

- Loggear â€œERRORâ€ sin stack/contexto.
- Dashboard sin dueÃ±o que lo revise en on-call.

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

