# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\observability-sre-production\SKILL.md

---

---
name: observability-sre-production
description: >-
  Operates production systems responsibly: structured logging, metrics, tracing,
  SLOs and error budgets, alerting hygiene, runbooks, incident response basics,
  graceful degradation, feature flags for risky releases, and postmortems
  blameless. Use when the user mentions logs, metrics, traces, Sentry, Datadog,
  Grafana, Prometheus, on-call, incident, outage, latency p99, dashboards, or
  production debugging.
---

# Observabilidad y SRE (producciÃ³n)

## CuÃ¡ndo aplicar

Post-deploy, errores en prod, diseÃ±o de alertas, instrumentaciÃ³n, incidentes, performance en runtime, capacidad.

## Tres pilares â€” quÃ© capturar

| Pilar | MÃ­nimo viable |
|-------|----------------|
| Logs | JSON estructurado, nivel, `requestId`, `userId` opaco si aplica |
| MÃ©tricas | latencia histogram, ratio 5xx, colas depth, jobs failed |
| Trazas | spans en handlers externos y DB lenta |

## SLO (disciplina)

- Elegir **SLI** medible (p. ej. Ã©xito de `GET /api/orders` < 500ms p95).
- **Error budget**: si se agota, congelar features riesgosas y priorizar estabilidad.

## Alertas â€” anti-fatiga

- Alertar sÃ­ntoma usuario/servicio, no â€œCPU > 80%â€ sin contexto.
- Cada alerta con **runbook** mÃ­nimo: quÃ© mirar, quÃ© mitigar, quÃ© escalar.

## Logs â€” higiene

- Niveles consistentes; no INFO masivo en hot path.
- Muestreo en logs de alta cardinalidad si volumen explota.

## Trazas â€” prÃ¡ctica

- Propagar trace context a workers y webhooks salientes cuando el stack lo soporte.
- Nombrar spans con verbos de negocio (`checkout.authorize`), no solo nombres de funciÃ³n.

## Incidentes (respuesta)

1. Mitigar (rollback, feature flag, rate limit).
2. Comunicar estado (interno/externo segÃºn polÃ­tica).
3. Root cause **sin culpar personas**; acciones preventivas con dueÃ±o.

## DefiniciÃ³n de hecho (DoD) observabilidad

- [ ] Nueva dependencia crÃ­tica tiene mÃ©trica o log de fallo accionable.
- [ ] Dashboard o query guardada para el feature en sistemas existentes (si hay).

## Referencia

Plantilla runbook, RED/USE methods lite, mapa mÃ©tricas: [reference.md](reference.md).

