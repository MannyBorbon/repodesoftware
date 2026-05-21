# Dashboards V2.1 — Plantillas visuales premium (React + Tailwind)

> Objetivo: proveer componentes copy-paste de nivel enterprise para dashboards: cards KPI, tablas premium, alert panels y estados empty/error.

---

## 1) Reglas de uso rápido

- Copiar componente y ajustar tipos/datos del dominio.
- Mantener tokens visuales consistentes (`rounded-xl`, `shadow-sm`, `border-gray-200`).
- Todos los widgets deben manejar loading/empty/error de forma explícita.
- Evitar lógica de fetch dentro de componentes presentacionales.

---

## 2) Cards premium (KPI)

```tsx
type KpiCardProps = {
  title: string;
  value: string;
  deltaLabel?: string;
  deltaTone?: "positive" | "negative" | "neutral";
  subtitle?: string;
};

export function KpiCard({
  title,
  value,
  deltaLabel,
  deltaTone = "neutral",
  subtitle,
}: KpiCardProps) {
  const toneClass =
    deltaTone === "positive"
      ? "text-emerald-700 bg-emerald-50 border-emerald-200"
      : deltaTone === "negative"
      ? "text-red-700 bg-red-50 border-red-200"
      : "text-gray-700 bg-gray-50 border-gray-200";

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <header className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-medium text-gray-600">{title}</h3>
        {deltaLabel ? (
          <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${toneClass}`}>
            {deltaLabel}
          </span>
        ) : null}
      </header>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-gray-900">{value}</p>
      {subtitle ? <p className="mt-1 text-xs text-gray-500">{subtitle}</p> : null}
    </article>
  );
}
```

---

## 3) Tabla premium (sticky header + acciones)

```tsx
type TableColumn<T> = {
  key: keyof T;
  label: string;
  align?: "left" | "right";
};

type PremiumTableProps<T extends Record<string, unknown>> = {
  title: string;
  rows: T[];
  columns: TableColumn<T>[];
  rowKey: (row: T, idx: number) => string;
  onRowClick?: (row: T) => void;
};

export function PremiumTable<T extends Record<string, unknown>>({
  title,
  rows,
  columns,
  rowKey,
  onRowClick,
}: PremiumTableProps<T>) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
      <header className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        <button className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
          Exportar CSV
        </button>
      </header>

      <div className="max-h-[420px] overflow-auto">
        <table className="min-w-full border-collapse">
          <thead className="sticky top-0 z-10 bg-gray-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  className={`border-b border-gray-200 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-600 ${
                    col.align === "right" ? "text-right" : "text-left"
                  }`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row, idx) => (
              <tr
                key={rowKey(row, idx)}
                className={`border-b border-gray-100 ${onRowClick ? "cursor-pointer hover:bg-gray-50" : ""}`}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((col) => (
                  <td
                    key={String(col.key)}
                    className={`px-4 py-3 text-sm text-gray-700 ${
                      col.align === "right" ? "text-right tabular-nums" : "text-left"
                    }`}
                  >
                    {String(row[col.key] ?? "-")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
```

---

## 4) Alert panels (info/warn/critical)

```tsx
type AlertPanelProps = {
  title: string;
  message: string;
  tone: "info" | "warn" | "critical";
  actionLabel?: string;
  onAction?: () => void;
};

export function AlertPanel({
  title,
  message,
  tone,
  actionLabel,
  onAction,
}: AlertPanelProps) {
  const toneMap = {
    info: "border-blue-200 bg-blue-50 text-blue-900",
    warn: "border-amber-200 bg-amber-50 text-amber-900",
    critical: "border-red-200 bg-red-50 text-red-900",
  } as const;

  return (
    <section role="status" className={`rounded-xl border p-4 ${toneMap[tone]}`}>
      <h4 className="text-sm font-semibold">{title}</h4>
      <p className="mt-1 text-sm">{message}</p>
      {actionLabel && onAction ? (
        <button
          onClick={onAction}
          className="mt-3 rounded-md border border-current px-3 py-1.5 text-xs font-semibold hover:bg-white/40"
        >
          {actionLabel}
        </button>
      ) : null}
    </section>
  );
}
```

---

## 5) Estado vacío premium

```tsx
type EmptyStateProps = {
  title: string;
  description: string;
  ctaLabel?: string;
  onCta?: () => void;
};

export function DashboardEmptyState({
  title,
  description,
  ctaLabel,
  onCta,
}: EmptyStateProps) {
  return (
    <section className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
      <div className="mx-auto mb-3 h-10 w-10 rounded-full bg-gray-100" />
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">{description}</p>
      {ctaLabel && onCta ? (
        <button
          onClick={onCta}
          className="mt-4 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          {ctaLabel}
        </button>
      ) : null}
    </section>
  );
}
```

---

## 6) Estado error premium con retry

```tsx
type ErrorStateProps = {
  title?: string;
  message: string;
  requestId?: string;
  onRetry?: () => void;
};

export function DashboardErrorState({
  title = "No se pudo cargar el dashboard",
  message,
  requestId,
  onRetry,
}: ErrorStateProps) {
  return (
    <section className="rounded-xl border border-red-200 bg-red-50 p-6">
      <h3 className="text-lg font-semibold text-red-800">{title}</h3>
      <p className="mt-2 text-sm text-red-700">{message}</p>
      {requestId ? <p className="mt-1 text-xs text-red-600">requestId: {requestId}</p> : null}

      {onRetry ? (
        <button
          onClick={onRetry}
          className="mt-4 rounded-md bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
        >
          Reintentar
        </button>
      ) : null}
    </section>
  );
}
```

---

## 7) Layout de ensamblaje (copy-paste rápido)

```tsx
import { KpiCard, PremiumTable, AlertPanel, DashboardEmptyState, DashboardErrorState } from "./widgets";

export function DashboardTemplatePage() {
  const isLoading = false;
  const isError = false;
  const rows = [
    { sku: "SKU-100", name: "Producto A", stock: 3, sales: 120 },
    { sku: "SKU-200", name: "Producto B", stock: 0, sales: 95 },
  ];

  if (isLoading) return <div className="p-6">Cargando...</div>;
  if (isError) return <DashboardErrorState message="Error de red o API." onRetry={() => {}} />;
  if (rows.length === 0) {
    return (
      <DashboardEmptyState
        title="Sin datos para este rango"
        description="Ajusta filtros o espera la próxima sincronización."
        ctaLabel="Cambiar filtros"
        onCta={() => {}}
      />
    );
  }

  return (
    <main className="space-y-6 p-6">
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <KpiCard title="Revenue" value="$120,450" deltaLabel="+8.3%" deltaTone="positive" subtitle="vs 30d anterior" />
        <KpiCard title="Conversion" value="2.84%" deltaLabel="-0.4%" deltaTone="negative" subtitle="últimos 30 días" />
        <KpiCard title="AOV" value="$48.20" deltaLabel="+1.1%" deltaTone="neutral" subtitle="promedio por orden" />
      </section>

      <AlertPanel
        tone="warn"
        title="Stock crítico detectado"
        message="12 SKUs están por debajo del reorder point."
        actionLabel="Ver SKUs"
        onAction={() => {}}
      />

      <PremiumTable
        title="Inventario crítico"
        rows={rows}
        rowKey={(row) => row.sku as string}
        columns={[
          { key: "sku", label: "SKU" },
          { key: "name", label: "Producto" },
          { key: "stock", label: "Stock", align: "right" },
          { key: "sales", label: "Sales", align: "right" },
        ]}
      />
    </main>
  );
}
```

---

## 8) Checklist rápido de calidad visual

- [ ] Componentes legibles en 320px, 768px y 1440px.
- [ ] Estados empty/error presentes por widget o pantalla.
- [ ] Contraste AA en títulos, valores y alertas.
- [ ] Tablas con encabezado sticky y scroll usable.
- [ ] Números críticos en `tabular-nums` para lectura estable.

---

## 9) Referencias internas

- `03-web-development/21-enterprise-dashboards-v2-premium-widgets-sql-audit.md`
- `03-web-development/19-enterprise-dashboards-advanced-manual.md`
- `03-web-development/20-react-vite-tailwind-enterprise-v3-1-operational-pack.md`
