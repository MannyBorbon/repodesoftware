# Dashboards V2.5 — Implementación Prisma completa (schema + migrations + endpoints + E2E por rol)

> Objetivo: llevar V2.4 a implementación operativa completa con Prisma, RBAC de saved views (`personal/team/global`), versionado auditable y pruebas E2E por rol.

---

## 1) Modelo Prisma (schema)

```prisma
// prisma/schema.prisma
enum DashboardDomain {
  finance
  content
  ecommerce
}

enum SavedViewScope {
  personal
  team
  global
}

enum SavedViewRole {
  owner
  editor
  viewer
}

model DashboardSavedView {
  id             String                     @id @default(cuid())
  tenantId       String
  domain         DashboardDomain
  scope          SavedViewScope
  name           String
  currentVersion Int                        @default(1)
  isDefault      Boolean                    @default(false)
  createdById    String
  updatedById    String
  createdAt      DateTime                   @default(now())
  updatedAt      DateTime                   @updatedAt

  versions       DashboardSavedViewVersion[]
  access         DashboardSavedViewAccess[]

  @@index([tenantId, domain, scope])
  @@index([tenantId, createdById])
}

model DashboardSavedViewVersion {
  id           String             @id @default(cuid())
  savedViewId  String
  version      Int
  filtersJson  Json
  changeReason String             @default("")
  changedById  String
  createdAt    DateTime           @default(now())

  savedView    DashboardSavedView @relation(fields: [savedViewId], references: [id], onDelete: Cascade)

  @@unique([savedViewId, version])
  @@index([savedViewId, version(sort: Desc)])
}

model DashboardSavedViewAccess {
  id          String             @id @default(cuid())
  savedViewId String
  userId      String
  role        SavedViewRole
  createdAt   DateTime           @default(now())

  savedView   DashboardSavedView @relation(fields: [savedViewId], references: [id], onDelete: Cascade)

  @@unique([savedViewId, userId])
  @@index([userId, role])
}
```

---

## 2) Migración SQL (referencia rápida)

> Prisma generará SQL; usa esta guía para revisar el output antes de aplicar.

```sql
-- Tabla principal saved views
CREATE TABLE dashboard_saved_views (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  domain TEXT NOT NULL CHECK (domain IN ('finance','content','ecommerce')),
  scope TEXT NOT NULL CHECK (scope IN ('personal','team','global')),
  name TEXT NOT NULL,
  current_version INTEGER NOT NULL DEFAULT 1,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_by_id TEXT NOT NULL,
  updated_by_id TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_saved_views_tenant_domain_scope
  ON dashboard_saved_views (tenant_id, domain, scope);
```

```sql
-- Versionado
CREATE TABLE dashboard_saved_view_versions (
  id TEXT PRIMARY KEY,
  saved_view_id TEXT NOT NULL REFERENCES dashboard_saved_views(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  filters_json JSON NOT NULL,
  change_reason TEXT NOT NULL DEFAULT '',
  changed_by_id TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(saved_view_id, version)
);

CREATE INDEX idx_saved_view_versions_lookup
  ON dashboard_saved_view_versions (saved_view_id, version DESC);
```

```sql
-- RBAC por vista
CREATE TABLE dashboard_saved_view_access (
  id TEXT PRIMARY KEY,
  saved_view_id TEXT NOT NULL REFERENCES dashboard_saved_views(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner','editor','viewer')),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(saved_view_id, user_id)
);
```

---

## 3) Zod schemas para endpoints

```ts
import { z } from "zod";

export const dashboardDomainSchema = z.enum(["finance", "content", "ecommerce"]);
export const savedViewScopeSchema = z.enum(["personal", "team", "global"]);

export const savedViewFiltersSchema = z.record(
  z.string(),
  z.union([z.string(), z.array(z.string())])
);

export const createSavedViewSchema = z.object({
  name: z.string().min(3).max(140),
  domain: dashboardDomainSchema,
  scope: savedViewScopeSchema,
  filters: savedViewFiltersSchema,
});

export const updateSavedViewSchema = z.object({
  filters: savedViewFiltersSchema,
  changeReason: z.string().min(3).max(255).default("Manual update"),
});
```

---

## 4) Endpoints (Next route handlers, copy-paste)

## 4.1 GET + POST `/api/saved-views`

```ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSavedViewSchema, dashboardDomainSchema } from "@/lib/schemas/saved-views";
import { getSessionOrThrow } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSessionOrThrow();
  const domain = dashboardDomainSchema.parse(req.nextUrl.searchParams.get("domain"));

  const rows = await prisma.dashboardSavedView.findMany({
    where: {
      tenantId: session.tenantId,
      domain,
      OR: [
        { scope: "global" },
        { scope: "team" },
        { scope: "personal", createdById: session.userId },
      ],
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const session = await getSessionOrThrow();
  const body = createSavedViewSchema.parse(await req.json());

  const created = await prisma.$transaction(async (tx) => {
    const view = await tx.dashboardSavedView.create({
      data: {
        tenantId: session.tenantId,
        domain: body.domain,
        scope: body.scope,
        name: body.name,
        createdById: session.userId,
        updatedById: session.userId,
      },
    });

    await tx.dashboardSavedViewVersion.create({
      data: {
        savedViewId: view.id,
        version: 1,
        filtersJson: body.filters,
        changeReason: "Initial version",
        changedById: session.userId,
      },
    });

    await tx.dashboardSavedViewAccess.create({
      data: {
        savedViewId: view.id,
        userId: session.userId,
        role: "owner",
      },
    });

    return view;
  });

  return NextResponse.json(created, { status: 201 });
}
```

## 4.2 PATCH + DELETE `/api/saved-views/[id]`

```ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateSavedViewSchema } from "@/lib/schemas/saved-views";
import { getSessionOrThrow, canEditSavedView, canDeleteSavedView } from "@/lib/authz";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSessionOrThrow();
  const body = updateSavedViewSchema.parse(await req.json());

  const view = await prisma.dashboardSavedView.findUniqueOrThrow({
    where: { id: params.id },
  });

  await canEditSavedView(session, view.id);

  const updated = await prisma.$transaction(async (tx) => {
    const nextVersion = view.currentVersion + 1;

    await tx.dashboardSavedViewVersion.create({
      data: {
        savedViewId: view.id,
        version: nextVersion,
        filtersJson: body.filters,
        changeReason: body.changeReason,
        changedById: session.userId,
      },
    });

    return tx.dashboardSavedView.update({
      where: { id: view.id },
      data: {
        currentVersion: nextVersion,
        updatedById: session.userId,
      },
    });
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSessionOrThrow();
  await canDeleteSavedView(session, params.id);

  await prisma.dashboardSavedView.delete({ where: { id: params.id } });
  return new NextResponse(null, { status: 204 });
}
```

---

## 5) AuthZ helper (RBAC)

```ts
import { prisma } from "@/lib/prisma";

export async function getSavedViewRole(userId: string, savedViewId: string) {
  const row = await prisma.dashboardSavedViewAccess.findUnique({
    where: { savedViewId_userId: { savedViewId, userId } },
  });
  return row?.role ?? null;
}

export async function canEditSavedView(
  session: { userId: string; tenantId: string },
  savedViewId: string
) {
  const role = await getSavedViewRole(session.userId, savedViewId);
  if (!role || (role !== "owner" && role !== "editor")) {
    throw new Error("FORBIDDEN");
  }
}

export async function canDeleteSavedView(
  session: { userId: string; tenantId: string },
  savedViewId: string
) {
  const role = await getSavedViewRole(session.userId, savedViewId);
  if (role !== "owner") throw new Error("FORBIDDEN");
}
```

---

## 6) E2E Playwright por rol

```ts
import { test, expect } from "@playwright/test";

test.describe("Saved views RBAC by role", () => {
  test("owner can create/edit/delete", async ({ page }) => {
    await page.goto("/dashboard?role=owner");
    await page.getByRole("button", { name: "Save current" }).click();
    await expect(page.getByText(/View \d+/)).toBeVisible();
    await page.getByRole("button", { name: "Delete" }).first().click();
    await expect(page.getByText(/View \d+/)).not.toBeVisible();
  });

  test("editor can edit but not delete", async ({ page }) => {
    await page.goto("/dashboard?role=editor");
    await expect(page.getByRole("button", { name: "Save current" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Delete" }).first()).toBeHidden();
  });

  test("viewer can only read/load", async ({ page }) => {
    await page.goto("/dashboard?role=viewer");
    await expect(page.getByRole("button", { name: "Save current" })).toBeHidden();
    await expect(page.getByText("Saved views")).toBeVisible();
  });
});
```

---

## 7) Comandos operativos sugeridos

```bash
# crear migración Prisma
npx prisma migrate dev --name add_dashboard_saved_views_rbac_versioning

# regenerar cliente
npx prisma generate

# ejecutar tests E2E
npx playwright test tests/dashboard-saved-views-rbac.spec.ts
```

---

## 8) Checklist de aceptación v2.5

- [ ] Schema Prisma aplicado sin errores.
- [ ] Migración validada en staging (forward + rollback).
- [ ] RBAC por rol cubierto por tests E2E.
- [ ] Versionado crea historial y actualiza `currentVersion`.
- [ ] Endpoints no filtran vistas de otro tenant.
- [ ] Logging/auditoría mínima (`changedById`, `changeReason`) presente.

---

## 9) Referencias internas

- `03-web-development/25-enterprise-dashboards-v2-4-rbac-versioning-sql-migrations.md`
- `03-web-development/24-enterprise-dashboards-v2-3-domain-filters-saved-views-api-e2e.md`
- `11-databases/05-database-design.md`
