# 15 — SRE Runbooks Operational Pack

## Objetivo

Operar incidentes con tiempos, responsables y criterios de salida medibles.

## Runbooks incluidos

1. Error spike 5xx.
2. Latencia p95/p99 degradada.
3. Falla de proveedor externo.
4. Incidente de datos.
5. Incidente de seguridad inicial.

## Checklist de readiness SRE

- [x] On-call primario y secundario definidos.
- [x] Dashboards y alertas enlazados por servicio.
- [x] SLO por servicio con umbrales vigentes.
- [x] Politica de rollback por release activa.
- [x] Plantilla de postmortem disponible.

## Template snippet (runbook ejecutable)

```md
### Incident Runbook Header
- Incident ID: <id>
- Servicio: <name>
- Severidad: <sev1|sev2|sev3>
- SLI afectado: <error_rate|latency|availability>
- SLO objetivo: <value>
- Inicio UTC: <yyyy-mm-ddThh:mm:ssZ>
- On-call owner: <name>

### Triage and Mitigation
- Hipotesis inicial: <text>
- Acciones aplicadas: <list>
- Rollback ejecutado: <yes|no> (version: <tag>)
- Estado actual: <mitigated|ongoing|resolved>
- Cierre UTC: <yyyy-mm-ddThh:mm:ssZ>
```

## KPI operativos minimos

- MTTA (ack): <= 10 min.
- MTTR (sev1): <= 60 min.
- Error budget burn diario visible.

## Enlaces operativos

- Capa SRE principal: [`08-sre-operations-runbooks.md`](./08-sre-operations-runbooks.md)
- Matriz final: [`17-final-traceability-matrix.md`](./17-final-traceability-matrix.md)
