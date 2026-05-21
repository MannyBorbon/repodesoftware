# 08 — SRE Operations Layer and Runbooks

## Objetivo

Definir operación de producción con señales accionables, incident response y rollback controlado.

## SLI/SLO base por tipo de sistema

- Website: disponibilidad, LCP, error rate JS.
- Web app: disponibilidad API, latencia p95, tasa de errores.
- Mobile: crash-free sessions, latencia API, sync failures.
- Backend: disponibilidad endpoint crítico, saturation, cola/retries.

## Observabilidad mínima

- Logs estructurados con `requestId`.
- Métricas RED (rate, errors, duration).
- Trazas de operaciones críticas.
- Dashboard por entorno (dev/staging/prod).

## Runbooks obligatorios

1. Spike de errores 5xx.
2. Degradación severa de latencia.
3. Corrupción de datos o inconsistencias.
4. Falla de proveedor externo.
5. Incidente de seguridad inicial.

## Templates de runbook operativo

Usar los templates de `15-sre-runbooks-operational-pack.md` para cada incidente:

- `Runbook Incident Header` con severidad, SLI/SLO impactado y owner.
- `Triage Timeline` con timestamps UTC.
- `Mitigation Checklist` con rollback/no rollback y criterio de salida.
- `Post-Incident Evidence` con evidencia enlazada (dashboards, logs, PR).

## Operación de release

- Canary o rollout gradual por feature flag.
- Alertas de guardrail durante 30-60 min post release.
- Rollback inmediato si se rompe SLO crítico.

## Checklist de readiness

- [x] On-call definido.
- [x] Runbooks versionados y accesibles.
- [x] Alertas con owner y umbral útil.

Referencia operativa: [`15-sre-runbooks-operational-pack.md`](./15-sre-runbooks-operational-pack.md)
