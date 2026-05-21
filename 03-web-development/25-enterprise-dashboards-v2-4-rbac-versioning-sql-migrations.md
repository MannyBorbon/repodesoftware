# Dashboards V2.4 — RBAC de saved views, versionado y migraciones SQL (MySQL/PostgreSQL)

> Objetivo: formalizar persistencia enterprise de saved views con control RBAC (`personal/team/global`), versionado auditable y migraciones SQL para MySQL/PostgreSQL.

---

## 1) RBAC de saved views

## 1.1 Alcance y permisos

- `personal`: solo el creador.
- `team`: miembros del equipo/tenant.
- `global`: todos los usuarios autorizados del tenant.

Permisos mínimos:
- Owner: `read/write/delete/share/set_default`.
- Team editor: `read/write`.
- Team viewer: `read`.

## 1.2 Modelo de permisos (copy-paste)

```ts
type Scope = "personal" | "team" | "global";
type Role = "owner" | "editor" | "viewer";

type SavedViewPermission = {
  canRead: boolean;
  canWrite: boolean;
  canDelete: boolean;
  canShare: boolean;
  canSetDefault: boolean;
};

export function resolveSavedViewPermission(scope: Scope, role: Role): SavedViewPermission {
  if (scope === "personal") {
    return {
      canRead: true,
      canWrite: role !== "viewer",
      canDelete: role === "owner",
      canShare: role === "owner",
      canSetDefault: role !== "viewer",
    };
  }

  if (scope === "team") {
    return {
      canRead: true,
      canWrite: role === "owner" || role === "editor",
      canDelete: role === "owner",
      canShare: role === "owner",
      canSetDefault: role === "owner" || role === "editor",
    };
  }

  return {
    canRead: true,
    canWrite: role === "owner",
    canDelete: role === "owner",
    canShare: role === "owner",
    canSetDefault: role === "owner",
  };
}
```

---

## 2) Versionado de vistas

## 2.1 Reglas

- Toda edición crea una nueva versión.
- `saved_view.current_version` apunta a la versión activa.
- No sobrescribir histórico.
- Guardar `change_reason` y `changed_by`.

## 2.2 Estructura DTO sugerida

```ts
type SavedView = {
  id: string;
  tenantId: string;
  scope: "personal" | "team" | "global";
  name: string;
  domain: "finance" | "content" | "ecommerce";
  currentVersion: number;
  isDefault: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

type SavedViewVersion = {
  id: string;
  savedViewId: string;
  version: number;
  filtersJson: Record<string, unknown>;
  changedBy: string;
  changeReason: string;
  createdAt: string;
};
```

---

## 3) API contracts (RBAC + versioning)

```txt
GET    /api/saved-views?domain=finance&scope=team
POST   /api/saved-views
GET    /api/saved-views/:id
PATCH  /api/saved-views/:id            (create new version)
DELETE /api/saved-views/:id
GET    /api/saved-views/:id/versions
POST   /api/saved-views/:id/rollback   (set current_version to target)
```

Recomendación:
- Validar payload con Zod.
- Enforce `tenant_id` y ownership en backend.
- Nunca confiar en scope enviado por frontend sin autorización backend.

---

## 4) Migraciones SQL — PostgreSQL

```sql
CREATE TABLE dashboard_saved_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  scope VARCHAR(16) NOT NULL CHECK (scope IN ('personal','team','global')),
  name VARCHAR(140) NOT NULL,
  domain VARCHAR(32) NOT NULL CHECK (domain IN ('finance','content','ecommerce')),
  current_version INT NOT NULL DEFAULT 1,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID NOT NULL,
  updated_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE dashboard_saved_view_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  saved_view_id UUID NOT NULL REFERENCES dashboard_saved_views(id) ON DELETE CASCADE,
  version INT NOT NULL,
  filters_json JSONB NOT NULL,
  change_reason VARCHAR(255) NOT NULL DEFAULT '',
  changed_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(saved_view_id, version)
);

CREATE INDEX idx_saved_views_tenant_domain_scope
  ON dashboard_saved_views (tenant_id, domain, scope);

CREATE INDEX idx_saved_versions_saved_view
  ON dashboard_saved_view_versions (saved_view_id, version DESC);
```

---

## 5) Migraciones SQL — MySQL 8+

```sql
CREATE TABLE dashboard_saved_views (
  id CHAR(36) PRIMARY KEY,
  tenant_id CHAR(36) NOT NULL,
  scope ENUM('personal','team','global') NOT NULL,
  name VARCHAR(140) NOT NULL,
  domain ENUM('finance','content','ecommerce') NOT NULL,
  current_version INT NOT NULL DEFAULT 1,
  is_default TINYINT(1) NOT NULL DEFAULT 0,
  created_by CHAR(36) NOT NULL,
  updated_by CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_saved_views_tenant_domain_scope (tenant_id, domain, scope)
);

CREATE TABLE dashboard_saved_view_versions (
  id CHAR(36) PRIMARY KEY,
  saved_view_id CHAR(36) NOT NULL,
  version INT NOT NULL,
  filters_json JSON NOT NULL,
  change_reason VARCHAR(255) NOT NULL DEFAULT '',
  changed_by CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_saved_view_version (saved_view_id, version),
  INDEX idx_saved_versions_saved_view (saved_view_id, version DESC),
  CONSTRAINT fk_saved_view_versions_view
    FOREIGN KEY (saved_view_id) REFERENCES dashboard_saved_views(id)
    ON DELETE CASCADE
);
```

---

## 6) Snippet backend — update con versioning atómico

```ts
// Pseudocódigo transaccional (adaptar a Prisma/SQL client)
async function updateSavedViewWithVersion({
  savedViewId,
  nextFilters,
  changedBy,
  reason,
}: {
  savedViewId: string;
  nextFilters: Record<string, unknown>;
  changedBy: string;
  reason: string;
}) {
  return db.transaction(async (tx) => {
    const view = await tx.savedViews.findUniqueOrThrow({ where: { id: savedViewId } });
    const nextVersion = view.currentVersion + 1;

    await tx.savedViewVersions.create({
      data: {
        savedViewId,
        version: nextVersion,
        filtersJson: nextFilters,
        changedBy,
        changeReason: reason,
      },
    });

    await tx.savedViews.update({
      where: { id: savedViewId },
      data: { currentVersion: nextVersion, updatedBy: changedBy },
    });
  });
}
```

---

## 7) Checklist de rollout v2.4

- [ ] RBAC validado por scope (`personal/team/global`).
- [ ] Versionado sin sobrescribir historial.
- [ ] Migración aplicada en staging y validada con rollback.
- [ ] Índices revisados con query real de producción.
- [ ] E2E mínimo: create/edit/rollback/delete por rol.
- [ ] Auditoría (`changed_by`, `change_reason`) visible en logs.

---

## 8) Referencias internas

- `03-web-development/24-enterprise-dashboards-v2-3-domain-filters-saved-views-api-e2e.md`
- `11-databases/06-phpmyadmin-dashboard-data-operations.md`
- `15-ai-operating-guide/08-live-errors-and-fixes-registry.md`
