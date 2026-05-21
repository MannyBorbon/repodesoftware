# Dashboards V2.7 — Observabilidad, SLO y runbooks operativos

> Objetivo: operar el módulo dashboards con señales confiables (logs/métricas/trazas), alertas accionables y runbooks de respuesta.

---

## 1) SLO/SLI recomendados

- SLI disponibilidad API dashboard: `% requests 2xx/3xx`.
- SLI latencia p95 endpoints críticos:
  - `/api/saved-views` GET < 400ms
  - `/api/saved-views/:id` PATCH < 700ms
- SLI frescura de datos: `now - lastUpdatedAt`.
- SLI errores frontend: JS error rate < 1%.

SLO inicial:
- Disponibilidad mensual >= 99.9%
- p95 <= umbral definido
- error budget mensual documentado

---

## 2) Eventos y métricas mínimas

Eventos:
- `dashboard_loaded`
- `dashboard_filter_applied`
- `saved_view_created`
- `saved_view_restored`
- `saved_view_idempotency_conflict`

Métricas backend:
- `saved_view_mutation_total{action,status}`
- `saved_view_idem_conflicts_total`
- `saved_view_restore_total`
- `saved_view_restore_window_expired_total`
- `dashboard_query_latency_ms{endpoint}`

---

## 3) Alertas mínimas (prod)

- Error rate API > 1% por 5 min.
- p95 `PATCH /saved-views/:id` > 1200ms por 10 min.
- `idempotency_conflict` > baseline + 3x.
- `restore_window_expired` > umbral (posible UX/confusión).

---

## 4) Runbooks

## 4.1 Runbook — error spike en saved views

1. Confirmar release/version activa.
2. Revisar logs por `error.code`.
3. Verificar migración reciente y lock DB.
4. Activar kill-switch de feature afectada.
5. Ejecutar rollback si no recupera en 10 min.

## 4.2 Runbook — degradación latencia SQL

1. Identificar query con mayor p95.
2. Revisar `EXPLAIN` y uso de índices.
3. Activar caché temporal si aplica.
4. Mitigar con limit/paginación de emergencia.
5. Registrar fix estructural.

## 4.3 Runbook — corrupción de versiones

1. Bloquear mutaciones temporalmente.
2. Validar integridad `currentVersion` vs tabla de versiones.
3. Restaurar a versión íntegra más reciente.
4. Auditar diffs y actor asociado.

---

## 5) Checklist de aceptación v2.7

- [ ] SLO/SLI definidos y publicados.
- [ ] Dashboards Sentry/Datadog por entorno activos.
- [ ] Alertas críticas activas y testeadas.
- [ ] Runbooks ejecutables documentados.

---

## 6) Referencias internas

- `03-web-development/20-react-vite-tailwind-enterprise-v3-1-operational-pack.md`
- `18-operational-runbooks/01-api-500-spike.md`
