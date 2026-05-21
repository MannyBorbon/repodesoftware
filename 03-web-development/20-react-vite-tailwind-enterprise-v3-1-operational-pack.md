# React + Vite + Tailwind — Version 3.1 Operational Pack

> Objetivo: proveer artefactos listos para operación diaria de equipos enterprise: dashboard base Sentry/Datadog por entorno, catálogo inicial de feature flags y checklist de release/rollback copy-paste para PRs.

---

## 1) Plantilla de dashboard Sentry/Datadog por entorno

## 1.1 Convención de entornos

- `dev`: alta verbosidad, menor severidad de alertas.
- `staging`: espejo de producción para validación release.
- `prod`: alertas críticas y SLO reales.

## 1.2 Dashboard template (estructura)

```md
# Dashboard Observability — [env]

## A) Salud de frontend
- JS Error Rate (%)
- Error Count por release
- Top rutas con error
- Top excepciones (agrupadas)

## B) Performance UX (RUM)
- LCP p75
- INP p75
- CLS p75
- Time to Interactive / Long tasks

## C) API y backend (APM)
- Request rate (RPS)
- p95 latency por endpoint crítico
- 4xx/5xx ratio
- Timeouts y dependencia externa (Stripe/email/storage)

## D) Negocio
- checkout_started vs checkout_success
- conversion_rate por release
- auth_login_failed rate

## E) Release control
- versión actual
- error spike comparado con versión anterior
- estado de feature flags de alto riesgo
```

## 1.3 Queries sugeridas (adaptar al proveedor)

- **Sentry (issues):** errores por `release` + `environment`.
- **Sentry (performance):** transacciones lentas p95 por `transaction`.
- **Datadog RUM:** `@view.url_path_group`, `@session.type`, `@usr.id` anonimizado.
- **Datadog APM:** `service`, `env`, `version`, `resource_name`, `status`.

## 1.4 Alertas mínimas por entorno

### Dev
- Error rate > 5% por 10 min (warning).
- LCP p75 > 4.5s (warning).

### Staging
- Error rate > 2% por 5 min (warning/critical).
- p95 API crítica > 1200ms (critical).

### Prod
- Error rate > 1% por 5 min (critical).
- `checkout_success` cae > 20% vs baseline (critical).
- Latencia p95 endpoint pago > 1500ms por 10 min (critical).

---

## 2) Catálogo inicial de feature flags (seed)

## 2.1 Formato recomendado

```ts
type FlagType = "boolean" | "variant";
type FlagOwner = "frontend" | "backend" | "growth" | "platform";

type FlagEntry = {
  key: string;
  type: FlagType;
  defaultValue: boolean | string;
  owner: FlagOwner;
  risk: "low" | "medium" | "high";
  expiresAt: string; // YYYY-MM-DD
  description: string;
};
```

## 2.2 Seed catalog (copiar y adaptar)

```json
[
  {
    "key": "checkout.new-flow",
    "type": "boolean",
    "defaultValue": false,
    "owner": "frontend",
    "risk": "high",
    "expiresAt": "2026-09-30",
    "description": "Nuevo flujo de checkout con UX simplificada."
  },
  {
    "key": "pricing.experiment.v2",
    "type": "variant",
    "defaultValue": "control",
    "owner": "growth",
    "risk": "medium",
    "expiresAt": "2026-08-31",
    "description": "Experimento de pricing cards y CTA."
  },
  {
    "key": "dashboard.heavy-widgets",
    "type": "boolean",
    "defaultValue": false,
    "owner": "frontend",
    "risk": "medium",
    "expiresAt": "2026-10-31",
    "description": "Activa widgets analíticos avanzados de alto costo."
  },
  {
    "key": "api.read-replica.enabled",
    "type": "boolean",
    "defaultValue": false,
    "owner": "backend",
    "risk": "high",
    "expiresAt": "2026-12-31",
    "description": "Rutea lecturas a réplica para aliviar primario."
  },
  {
    "key": "auth.passwordless",
    "type": "boolean",
    "defaultValue": false,
    "owner": "platform",
    "risk": "high",
    "expiresAt": "2026-11-30",
    "description": "Login passwordless habilitado por segmentos."
  }
]
```

## 2.3 Reglas de gobernanza de flags

- Toda flag requiere owner y fecha de expiración.
- Toda flag de riesgo alto requiere plan de rollback explícito.
- Toda flag expone evento `feature_flag_exposed` con `flag_key` y `variant`.
- Borrar flags expiradas en cada ciclo de release.

---

## 3) Checklist release/rollback listo para PR

## 3.1 Plantilla copy-paste para descripción de PR

```md
## Release Readiness Checklist

### Scope
- [ ] Este PR está acotado y documenta claramente qué cambia.
- [ ] Incluye links a PRD/ADR relevantes.

### Quality Gates
- [ ] `lint` en verde
- [ ] `typecheck` en verde
- [ ] tests unit/integration en verde
- [ ] smoke test manual ejecutado

### Observability
- [ ] Eventos nuevos documentados (si aplica)
- [ ] Dashboard Sentry/Datadog del entorno revisado
- [ ] Alertas críticas relevantes habilitadas

### Feature Flags
- [ ] Cambios de alto riesgo protegidos por flag
- [ ] Default seguro confirmado (`OFF`/`control`)
- [ ] Kill switch identificado y probado

### Security & Data
- [ ] Sin secretos en frontend o logs
- [ ] Cambios de datos/migraciones revisados y con rollback plan
- [ ] PII protegida en telemetry

### Rollout Plan
- [ ] Estrategia definida (canary/gradual/full)
- [ ] Métricas de éxito definidas
- [ ] Ventana de monitoreo post-release definida

### Rollback Plan
- [ ] Trigger de rollback definido (error rate, conversión, latencia)
- [ ] Pasos exactos documentados (flags/tag redeploy)
- [ ] Responsable on-call asignado

## Rollback Runbook (PR-specific)
1. Desactivar flags de alto riesgo: [...]
2. Validar recuperación por 10 minutos en dashboards.
3. Si persiste, redeploy tag anterior: `vX.Y.Z`.
4. Ejecutar smoke tests críticos.
5. Registrar incidente y causa raíz.
```

## 3.2 Trigger matrix de rollback

| Trigger | Umbral | Acción inmediata |
|--------|--------|------------------|
| JS Error Rate | > 1% en prod por 5 min | kill switch + monitoreo |
| Conversión checkout | -20% vs baseline | rollback parcial por flag |
| p95 API pago | > 1500ms por 10 min | revert release o desactivar flujo nuevo |
| Error auth login | > 3x baseline | rollback de auth changes |

---

## 4) Operational cadence sugerida

- **Por PR:** aplicar checklist 3.1.
- **Por release:** revisar dashboards por entorno + matriz de triggers.
- **Semanal:** limpiar flags expiradas.
- **Mensual:** recalibrar umbrales de alertas con baseline real.

---

## 5) Definition of Done (v3.1 pack)

- [ ] Dashboard template activo por entorno (`dev/staging/prod`).
- [ ] Catálogo inicial de flags creado y versionado.
- [ ] Checklist release/rollback usado en PRs críticos.
- [ ] Runbook de rollback practicado al menos una vez.

---

## 6) Referencias internas

- `03-web-development/18-react-vite-tailwind-enterprise-v3.md`
- `03-web-development/19-enterprise-dashboards-advanced-manual.md`
- `15-ai-operating-guide/08-live-errors-and-fixes-registry.md`
- `18-operational-runbooks/01-api-500-spike.md`
