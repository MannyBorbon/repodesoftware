# Dashboards V2.6 — Hardening: idempotencia, auditoría avanzada, soft delete y restore

> Objetivo: reforzar el módulo de saved views para escenarios reales de producción: mutaciones idempotentes, trazabilidad `who/when/what diff`, borrado lógico y recuperación con retención.

---

## 1) Contrato de idempotencia para mutaciones

Mutaciones cubiertas:
- `POST /api/saved-views`
- `PATCH /api/saved-views/:id`
- `DELETE /api/saved-views/:id` (soft delete)
- `POST /api/saved-views/:id/restore`

Header obligatorio:
- `Idempotency-Key: <uuid-v4>`

Reglas:
- La combinación `tenant_id + user_id + endpoint + idempotency_key` debe ser única.
- Si se repite una request con mismo hash de payload:
  - devolver la respuesta original (status + body).
- Si se repite con payload distinto:
  - responder `409 IDEMPOTENCY_CONFLICT`.

---

## 2) Modelo de auditoría avanzada (`who/when/what diff`)

Campos mínimos por evento:
- `who`: `user_id`, `role`, `tenant_id`
- `when`: `created_at`, `request_id`, `idempotency_key`
- `what`: `entity_type`, `entity_id`, `action`, `diff_before`, `diff_after`, `reason`

Ejemplo JSON de evento:

```json
{
  "entityType": "dashboard_saved_view",
  "entityId": "sv_123",
  "action": "UPDATE_VERSION",
  "who": { "userId": "u_1", "role": "owner", "tenantId": "t_1" },
  "when": { "at": "2026-04-28T15:00:00Z", "requestId": "req_abc", "idempotencyKey": "idem_xyz" },
  "what": {
    "before": { "filters": { "domain": "finance", "segment": "smb" } },
    "after": { "filters": { "domain": "finance", "segment": "enterprise" } },
    "reason": "Quarterly reporting update"
  }
}
```

---

## 3) Soft delete + restore con retención

### 3.1 Campos nuevos

En `dashboard_saved_views`:
- `deleted_at` (nullable)
- `deleted_by_id` (nullable)
- `delete_reason` (nullable)
- `retention_until` (nullable)

### 3.2 Política de retención

- Valor recomendado: 90 días (configurable por tenant).
- Durante la retención:
  - la vista no aparece en listados normales.
  - puede restaurarse por usuarios con permiso.
- Al expirar:
  - queda elegible para `purge` definitivo.

---

## 4) Migraciones SQL (patch)

```sql
ALTER TABLE dashboard_saved_views
  ADD COLUMN deleted_at TIMESTAMP NULL,
  ADD COLUMN deleted_by_id TEXT NULL,
  ADD COLUMN delete_reason VARCHAR(255) NULL,
  ADD COLUMN retention_until TIMESTAMP NULL;

CREATE INDEX idx_saved_views_deleted_at ON dashboard_saved_views (deleted_at);
CREATE INDEX idx_saved_views_retention_until ON dashboard_saved_views (retention_until);
```

---

## 5) Endpoints hardening (copy-paste)

```txt
DELETE /api/saved-views/:id
  -> soft delete

POST /api/saved-views/:id/restore
  -> restore if retention_until >= now()

DELETE /api/saved-views/:id/purge
  -> hard delete (admin only, within policy)
```

Errores recomendados:
- `403 FORBIDDEN`
- `404 SAVED_VIEW_NOT_FOUND`
- `409 IDEMPOTENCY_CONFLICT`
- `410 RESTORE_WINDOW_EXPIRED`

---

## 6) Snippet backend — soft delete atómico con auditoría

```ts
async function softDeleteSavedView({
  savedViewId,
  userId,
  retentionDays,
  reason,
}: {
  savedViewId: string;
  userId: string;
  retentionDays: number;
  reason: string;
}) {
  const now = new Date();
  const retentionUntil = new Date(now.getTime() + retentionDays * 24 * 60 * 60 * 1000);

  return prisma.$transaction(async (tx) => {
    const before = await tx.dashboardSavedView.findUniqueOrThrow({ where: { id: savedViewId } });

    const updated = await tx.dashboardSavedView.update({
      where: { id: savedViewId },
      data: {
        deletedAt: now,
        deletedById: userId,
        deleteReason: reason,
        retentionUntil,
      },
    });

    await tx.auditLog.create({
      data: {
        entityType: "dashboard_saved_view",
        entityId: savedViewId,
        action: "SOFT_DELETE",
        actorUserId: userId,
        diffBefore: before as unknown as object,
        diffAfter: updated as unknown as object,
        reason,
      },
    });

    return updated;
  });
}
```

---

## 7) E2E mínimo (hardening)

- owner hace `DELETE` -> no aparece en listado.
- owner hace `RESTORE` dentro de ventana -> vuelve a aparecer.
- viewer intenta `DELETE/RESTORE` -> `403`.
- request duplicada con mismo `Idempotency-Key` no crea doble efecto.

---

## 8) Checklist de aceptación v2.6

- [ ] Idempotencia activa en mutaciones críticas.
- [ ] Auditoría `who/when/what diff` persistida.
- [ ] Soft delete y restore funcionando con retención.
- [ ] Purge restringido por rol/política.
- [ ] Alertas de conflictos de idempotencia configuradas.

---

## 9) Referencias internas

- `03-web-development/26-enterprise-dashboards-v2-5-prisma-rbac-versioning-endpoints-e2e.md`
- `15-ai-operating-guide/08-live-errors-and-fixes-registry.md`
