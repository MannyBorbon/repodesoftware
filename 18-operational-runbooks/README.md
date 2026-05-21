# 18-operational-runbooks

Runbooks de operacion para diagnosticar, mitigar y recuperar incidentes
de forma repetible.

---

## Objetivo

Reducir MTTR (tiempo medio de recuperacion) y evitar respuestas ad-hoc.

---

## Formato obligatorio de runbook

Cada runbook debe incluir:

1. **Sintoma**
2. **Impacto**
3. **Diagnostico rapido** (5-10 min)
4. **Mitigacion inmediata**
5. **Fix estructural**
6. **Verificacion**
7. **Prevencion**
8. **Rollback** (si aplica)

---

## Runbooks prioritarios a crear

- `01-api-500-spike.md` ✅ creado
- `02-db-latency-locks.md`
- `03-cache-incoherence.md`
- `04-webhook-replay-ordering.md`
- `05-failed-deploy-migration.md`
- `06-auth-session-loop.md`
- `07-payment-reconciliation.md`
- `08-cdn-stale-content.md`

---

## Reglas para IA

- No aplicar fix estructural antes de mitigar impacto.
- No ejecutar cambios destructivos sin plan de rollback.
- Registrar evidencia (logs, metricas, queries) antes de concluir causa raiz.

---

## Referencias internas

- `../08-debugging/README.md`
- `../04-devops/README.md`
- `../11-databases/README.md`
- `../15-ai-operating-guide/README.md`

