# Dashboards V2.3 — Domain filters, saved views API persistence y E2E Playwright

> Objetivo: completar el stack de filtros enterprise con dependencias por dominio, persistencia real de saved views en backend y pruebas E2E para filtros + dark mode.

---

## 1) Filtros dependientes por dominio

## 1.1 Modelo de dominio

```ts
type Domain = "finance" | "content" | "ecommerce";

type DomainFilterConfig = {
  metrics: string[];
  segments: string[];
  regions: string[];
  statuses: string[];
};
```

## 1.2 Configuración base (copy-paste)

```ts
export const DOMAIN_FILTERS: Record<Domain, DomainFilterConfig> = {
  finance: {
    metrics: ["revenue", "margin", "overdue_invoices"],
    segments: ["enterprise", "smb", "self-serve"],
    regions: ["mx", "us", "latam"],
    statuses: ["paid", "overdue", "pending"],
  },
  content: {
    metrics: ["published_posts", "seo_score", "editorial_sla"],
    segments: ["blog", "landing", "docs"],
    regions: ["global", "mx", "us"],
    statuses: ["draft", "review", "published", "archived"],
  },
  ecommerce: {
    metrics: ["conversion_rate", "aov", "refund_rate"],
    segments: ["new_users", "returning_users", "vip"],
    regions: ["mx", "us", "latam"],
    statuses: ["processing", "paid", "refunded", "cancelled"],
  },
};
```

## 1.3 Componente de filtros dependientes

```tsx
import { useMemo, useState } from "react";
import { DOMAIN_FILTERS } from "./domain-filters";

type Domain = "finance" | "content" | "ecommerce";

export type DashboardFilterState = {
  domain: Domain;
  metric: string;
  segment: string;
  region: string;
  status: string;
};

export function DomainDependentFilters({
  value,
  onChange,
}: {
  value: DashboardFilterState;
  onChange: (next: DashboardFilterState) => void;
}) {
  const cfg = useMemo(() => DOMAIN_FILTERS[value.domain], [value.domain]);

  function update<K extends keyof DashboardFilterState>(key: K, val: DashboardFilterState[K]) {
    onChange({ ...value, [key]: val });
  }

  function changeDomain(nextDomain: Domain) {
    const nextCfg = DOMAIN_FILTERS[nextDomain];
    onChange({
      domain: nextDomain,
      metric: nextCfg.metrics[0],
      segment: nextCfg.segments[0],
      region: nextCfg.regions[0],
      status: nextCfg.statuses[0],
    });
  }

  return (
    <section className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 md:grid-cols-5">
      <select value={value.domain} onChange={(e) => changeDomain(e.target.value as Domain)} className="rounded-md border px-2 py-2 text-sm dark:bg-gray-800">
        <option value="finance">finance</option>
        <option value="content">content</option>
        <option value="ecommerce">ecommerce</option>
      </select>

      <select value={value.metric} onChange={(e) => update("metric", e.target.value)} className="rounded-md border px-2 py-2 text-sm dark:bg-gray-800">
        {cfg.metrics.map((m) => <option key={m} value={m}>{m}</option>)}
      </select>

      <select value={value.segment} onChange={(e) => update("segment", e.target.value)} className="rounded-md border px-2 py-2 text-sm dark:bg-gray-800">
        {cfg.segments.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>

      <select value={value.region} onChange={(e) => update("region", e.target.value)} className="rounded-md border px-2 py-2 text-sm dark:bg-gray-800">
        {cfg.regions.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>

      <select value={value.status} onChange={(e) => update("status", e.target.value)} className="rounded-md border px-2 py-2 text-sm dark:bg-gray-800">
        {cfg.statuses.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
    </section>
  );
}
```

---

## 2) Persistencia de saved views por API/backend

## 2.1 Contrato de datos

```ts
type SavedViewDto = {
  id: string;
  userId: string;
  name: string;
  domain: "finance" | "content" | "ecommerce";
  filters: Record<string, string | string[]>;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};
```

## 2.2 API client (copy-paste)

```ts
export async function listSavedViews(domain: string): Promise<SavedViewDto[]> {
  const res = await fetch(`/api/saved-views?domain=${domain}`, { method: "GET" });
  if (!res.ok) throw new Error("No se pudieron cargar saved views");
  return res.json();
}

export async function createSavedView(payload: {
  name: string;
  domain: string;
  filters: Record<string, string | string[]>;
}): Promise<SavedViewDto> {
  const res = await fetch("/api/saved-views", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("No se pudo crear saved view");
  return res.json();
}

export async function deleteSavedView(id: string): Promise<void> {
  const res = await fetch(`/api/saved-views/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("No se pudo eliminar saved view");
}
```

## 2.3 Route handlers (Next-style, adaptar si usas Express)

```ts
// app/api/saved-views/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const domain = req.nextUrl.searchParams.get("domain");
  // TODO: reemplazar con DB real + auth real
  return NextResponse.json([{ id: "1", userId: "u1", name: "Ops view", domain, filters: {}, isDefault: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }]);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  // Validar con Zod y guardar en DB
  return NextResponse.json({
    id: crypto.randomUUID(),
    userId: "u1",
    name: body.name,
    domain: body.domain,
    filters: body.filters,
    isDefault: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }, { status: 201 });
}
```

---

## 3) Integración UI + API para saved views

```tsx
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createSavedView, listSavedViews, deleteSavedView } from "./saved-views-api";

export function SavedViewsPanel({
  domain,
  filters,
  onLoadView,
}: {
  domain: string;
  filters: Record<string, string | string[]>;
  onLoadView: (filters: Record<string, string | string[]>) => void;
}) {
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({
    queryKey: ["saved-views", domain],
    queryFn: () => listSavedViews(domain),
  });

  const createMutation = useMutation({
    mutationFn: createSavedView,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["saved-views", domain] }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSavedView,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["saved-views", domain] }),
  });

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Saved views</h3>
        <button
          onClick={() => createMutation.mutate({ name: `View ${Date.now()}`, domain, filters })}
          className="rounded-md bg-gray-900 px-3 py-1.5 text-xs text-white dark:bg-gray-100 dark:text-gray-900"
        >
          Save current
        </button>
      </div>

      {isLoading ? <p className="text-xs text-gray-500">Loading...</p> : null}

      <ul className="space-y-2">
        {data.map((view) => (
          <li key={view.id} className="flex items-center justify-between rounded border border-gray-200 px-2 py-2 text-xs dark:border-gray-700">
            <button onClick={() => onLoadView(view.filters)} className="truncate text-left hover:underline">
              {view.name}
            </button>
            <button onClick={() => deleteMutation.mutate(view.id)} className="text-red-600 dark:text-red-400">
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

---

## 4) E2E Playwright — filtros + dark mode

```ts
import { test, expect } from "@playwright/test";

test.describe("Dashboard v2.3 filters and dark mode", () => {
  test("switch domain updates dependent filters", async ({ page }) => {
    await page.goto("/dashboard");
    await page.getByRole("combobox").first().selectOption("content");
    await expect(page.getByRole("option", { name: "seo_score" })).toBeVisible();
  });

  test("save and load saved view via API", async ({ page }) => {
    await page.goto("/dashboard");
    await page.getByRole("button", { name: "Save current" }).click();
    const item = page.getByText(/View \d+/).first();
    await expect(item).toBeVisible();
    await item.click();
    await expect(page.locator("text=Saved views")).toBeVisible();
  });

  test("dark mode persists across reload", async ({ page }) => {
    await page.goto("/dashboard");
    await page.getByRole("combobox", { name: "" }).nth(1).selectOption("dark");
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
  });
});
```

---

## 5) Checklist de aceptación v2.3

- [ ] Cambiar dominio reconfigura filtros dependientes sin estado inválido.
- [ ] Saved views persisten en backend por usuario y dominio.
- [ ] Create/load/delete de saved views cubiertos con E2E.
- [ ] Dark mode persiste tras recarga.
- [ ] Errores API de saved views muestran estado error recuperable.

---

## 6) Referencias internas

- `03-web-development/23-enterprise-dashboards-v2-2-dark-skeleton-filters-react-tailwind.md`
- `03-web-development/22-enterprise-dashboards-v2-1-visual-widget-templates-react-tailwind.md`
- `03-web-development/20-react-vite-tailwind-enterprise-v3-1-operational-pack.md`
