# Dashboards Enterprise — Backlog maestro ejecutable (P0/P1/P2)

> Objetivo: secuenciar implementación completa sin omitir bloques críticos.

---

## P0 (bloqueante)

1. Contrato API estándar (`data/meta/error/requestId`).
2. Catálogo `error.code` estable.
3. RBAC saved views (`personal/team/global`).
4. Versionado inmutable de vistas.
5. Idempotencia en mutaciones.
6. Soft delete + restore + retention.
7. Tenant isolation + pruebas IDOR.
8. E2E por rol/scope mínimo.
9. CI gates bloqueantes (lint/type/test/build).

---

## P1 (operación robusta)

1. Observabilidad por entorno (Sentry/Datadog).
2. Alertas técnicas y de negocio.
3. Runbooks de incidentes y recuperación.
4. Auditoría avanzada `who/when/what diff`.
5. Pruebas cross-browser + a11y.
6. Caching e invalidación selectiva.
7. Feature flags de mitigación.

---

## P2 (optimización/escala)

1. Deduplicación documental y source-of-truth map.
2. Pipeline de reportes post-release.
3. Purga/retención avanzada.
4. Hardening de costos (query budgets).
5. Roadmap v3 y evolucion de arquitectura.

---

## Estado recomendado por fase

- Fase 0-3 => cubrir todo P0
- Fase 4-5 => cubrir P1
- Fase 6 => cubrir P2 + baseline final

---

## Referencias internas

- `03-web-development/26-enterprise-dashboards-v2-5-prisma-rbac-versioning-endpoints-e2e.md`
- `03-web-development/27-enterprise-dashboards-v2-6-hardening-idempotency-audit-soft-delete-restore.md`
- `03-web-development/28-enterprise-dashboards-v2-7-observability-runbooks-slo.md`
- `03-web-development/29-enterprise-dashboards-v2-8-testing-security-ci-gates.md`
- `03-web-development/30-enterprise-dashboards-v2-9-consolidation-audit-baseline.md`
