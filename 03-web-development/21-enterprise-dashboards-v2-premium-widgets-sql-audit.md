# Dashboards V2 Premium — Widgets, SQL phpMyAdmin y Auditoría Final Enterprise

> Objetivo: entregar una guía lista para producción de dashboards premium con componentes de alto nivel, catálogo SQL operativo en `phpMyAdmin`, y checklist final para aprobación cliente enterprise.

---

## 1) Widgets premium por dominio

## 1.1 Finanzas

### Widget A — `FinanceRevenueKpi`
- Métrica principal: `MRR`/`ARR`/Revenue neto.
- Complementos: variación vs periodo anterior, tendencia 7d/30d.
- Estado degradado: mostrar último snapshot válido + timestamp.

### Widget B — `CashflowBridge`
- Muestra inflow/outflow con waterfall.
- Incluye explicación de picos: cobros extraordinarios, refunds, fees.

### Widget C — `CollectionsRiskPanel`
- Facturas vencidas por bucket (`1-30`, `31-60`, `60+`).
- Acción directa: exportar morosidad y crear tareas de cobranza.

## 1.2 Contenido (CMS/medios)

### Widget A — `ContentPipelineStatus`
- Draft, review, approved, published.
- SLA editorial por etapa.

### Widget B — `SeoQualityScore`
- Páginas sin `title`, sin `meta description`, sin imagen OG.
- Priorización automática por tráfico estimado.

### Widget C — `AuthorPerformance`
- Publicaciones por autor, tiempo a publicación, engagement.

## 1.3 Ecommerce

### Widget A — `ConversionFunnel`
- `product_view -> add_to_cart -> checkout_start -> purchase`.
- Drop-off por etapa con comparación semanal.

### Widget B — `AovAndMargin`
- Ticket promedio (`AOV`) y margen neto por categoría.
- Alertar caída de margen > umbral configurado.

### Widget C — `InventoryHealth`
- SKU sin stock, cobertura de días, rotación lenta.
- Acción: exportar SKUs críticos para compras.

---

## 2) Snippet largo — shell premium con widgets por dominio

```tsx
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

type Domain = "finance" | "content" | "ecommerce";
type Range = "7d" | "30d" | "90d";

type DashboardPayload = {
  updatedAt: string;
  finance?: {
    revenue: number;
    revenueDeltaPct: number;
    overdueInvoices: number;
  };
  content?: {
    draftCount: number;
    reviewCount: number;
    seoIssues: number;
  };
  ecommerce?: {
    conversionRate: number;
    aov: number;
    lowStockSkus: number;
  };
};

async function fetchPremiumDashboard(domain: Domain, range: Range): Promise<DashboardPayload> {
  const res = await fetch(`/api/dashboard/premium?domain=${domain}&range=${range}`);
  if (!res.ok) throw new Error("No se pudo cargar dashboard premium");
  return res.json();
}

export function PremiumDashboardV2() {
  const [domain, setDomain] = useState<Domain>("finance");
  const [range, setRange] = useState<Range>("30d");

  const query = useQuery({
    queryKey: ["dashboard-premium-v2", domain, range],
    queryFn: () => fetchPremiumDashboard(domain, range),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });

  const updatedText = useMemo(() => {
    if (!query.data?.updatedAt) return "-";
    return new Intl.DateTimeFormat("es-MX", { dateStyle: "short", timeStyle: "short" }).format(
      new Date(query.data.updatedAt)
    );
  }, [query.data?.updatedAt]);

  if (query.isLoading) return <div className="p-6">Cargando dashboard premium...</div>;
  if (query.isError || !query.data) {
    return (
      <section className="rounded-lg border border-red-200 bg-red-50 p-6">
        <h1 className="text-lg font-semibold text-red-800">Error de dashboard</h1>
        <p className="mt-2 text-sm text-red-700">Valida API, SQL y estado de datos.</p>
      </section>
    );
  }

  return (
    <main className="space-y-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard Premium V2</h1>
          <p className="text-sm text-gray-600">Última actualización: {updatedText}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["finance", "content", "ecommerce"] as Domain[]).map((d) => (
            <button
              key={d}
              onClick={() => setDomain(d)}
              className={`rounded-md px-3 py-2 text-sm ${
                d === domain ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800"
              }`}
            >
              {d}
            </button>
          ))}
          {(["7d", "30d", "90d"] as Range[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`rounded-md px-3 py-2 text-sm ${
                r === range ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-800"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </header>

      {domain === "finance" && query.data.finance ? (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <article className="rounded-lg border bg-white p-4">
            <h2 className="text-sm text-gray-500">Revenue</h2>
            <p className="mt-2 text-2xl font-semibold">${query.data.finance.revenue.toLocaleString("en-US")}</p>
          </article>
          <article className="rounded-lg border bg-white p-4">
            <h2 className="text-sm text-gray-500">Delta</h2>
            <p className="mt-2 text-2xl font-semibold">{query.data.finance.revenueDeltaPct.toFixed(2)}%</p>
          </article>
          <article className="rounded-lg border bg-white p-4">
            <h2 className="text-sm text-gray-500">Overdue</h2>
            <p className="mt-2 text-2xl font-semibold">{query.data.finance.overdueInvoices}</p>
          </article>
        </section>
      ) : null}

      {domain === "content" && query.data.content ? (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <article className="rounded-lg border bg-white p-4"><h2 className="text-sm text-gray-500">Draft</h2><p className="mt-2 text-2xl font-semibold">{query.data.content.draftCount}</p></article>
          <article className="rounded-lg border bg-white p-4"><h2 className="text-sm text-gray-500">Review</h2><p className="mt-2 text-2xl font-semibold">{query.data.content.reviewCount}</p></article>
          <article className="rounded-lg border bg-white p-4"><h2 className="text-sm text-gray-500">SEO Issues</h2><p className="mt-2 text-2xl font-semibold">{query.data.content.seoIssues}</p></article>
        </section>
      ) : null}

      {domain === "ecommerce" && query.data.ecommerce ? (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <article className="rounded-lg border bg-white p-4"><h2 className="text-sm text-gray-500">Conversion</h2><p className="mt-2 text-2xl font-semibold">{query.data.ecommerce.conversionRate.toFixed(2)}%</p></article>
          <article className="rounded-lg border bg-white p-4"><h2 className="text-sm text-gray-500">AOV</h2><p className="mt-2 text-2xl font-semibold">${query.data.ecommerce.aov.toFixed(2)}</p></article>
          <article className="rounded-lg border bg-white p-4"><h2 className="text-sm text-gray-500">Low Stock SKUs</h2><p className="mt-2 text-2xl font-semibold">{query.data.ecommerce.lowStockSkus}</p></article>
        </section>
      ) : null}
    </main>
  );
}
```

---

## 3) Catálogo SQL listo para phpMyAdmin

> Adaptar nombres de tablas/campos al schema real antes de ejecutar en producción.

### 3.1 Finanzas

```sql
-- Revenue diario
SELECT DATE(paid_at) AS day, SUM(amount) AS revenue
FROM invoices
WHERE status = 'paid'
  AND paid_at >= DATE_SUB(CURDATE(), INTERVAL 90 DAY)
GROUP BY DATE(paid_at)
ORDER BY day ASC;
```

```sql
-- Facturas vencidas por bucket
SELECT
  CASE
    WHEN DATEDIFF(CURDATE(), due_date) BETWEEN 1 AND 30 THEN '1-30'
    WHEN DATEDIFF(CURDATE(), due_date) BETWEEN 31 AND 60 THEN '31-60'
    ELSE '60+'
  END AS overdue_bucket,
  COUNT(*) AS invoices,
  SUM(amount_due) AS amount_due
FROM invoices
WHERE status = 'overdue'
GROUP BY overdue_bucket;
```

### 3.2 Contenido

```sql
-- Pipeline editorial por estado
SELECT status, COUNT(*) AS total
FROM posts
GROUP BY status
ORDER BY total DESC;
```

```sql
-- Issues SEO básicas
SELECT
  SUM(CASE WHEN meta_title IS NULL OR meta_title = '' THEN 1 ELSE 0 END) AS missing_title,
  SUM(CASE WHEN meta_description IS NULL OR meta_description = '' THEN 1 ELSE 0 END) AS missing_description,
  SUM(CASE WHEN og_image_url IS NULL OR og_image_url = '' THEN 1 ELSE 0 END) AS missing_og
FROM posts
WHERE status = 'published';
```

### 3.3 Ecommerce

```sql
-- Funnel base
SELECT
  COUNT(DISTINCT CASE WHEN event_name = 'product_view' THEN session_id END) AS product_view_sessions,
  COUNT(DISTINCT CASE WHEN event_name = 'add_to_cart' THEN session_id END) AS add_to_cart_sessions,
  COUNT(DISTINCT CASE WHEN event_name = 'checkout_start' THEN session_id END) AS checkout_start_sessions,
  COUNT(DISTINCT CASE WHEN event_name = 'purchase' THEN session_id END) AS purchase_sessions
FROM event_log
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY);
```

```sql
-- AOV por categoría
SELECT
  p.category_id,
  ROUND(SUM(oi.line_total) / NULLIF(COUNT(DISTINCT o.id), 0), 2) AS aov
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
WHERE o.status = 'paid'
  AND o.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY p.category_id
ORDER BY aov DESC;
```

```sql
-- SKUs con bajo stock
SELECT sku, name, stock_quantity, reorder_point
FROM products
WHERE stock_quantity <= reorder_point
ORDER BY stock_quantity ASC
LIMIT 200;
```

### 3.4 Operación segura en phpMyAdmin (mini-check)

- [ ] Probar primero con `LIMIT`.
- [ ] Confirmar índices en columnas de filtro.
- [ ] No ejecutar `UPDATE/DELETE` sin `WHERE`.
- [ ] Guardar evidencia de query y resultado en ticket/incidente.

---

## 4) Checklist de auditoría final — Dashboard listo para cliente enterprise

## 4.1 Producto y valor negocio
- [ ] Cada vista responde una pregunta de negocio concreta.
- [ ] KPI principales validados por stakeholders.
- [ ] Tendencias y variaciones con contexto temporal.

## 4.2 UX/UI premium
- [ ] Jerarquía visual clara y consistente.
- [ ] Estados loading/empty/error/stale en todos los widgets.
- [ ] Responsive real (mobile/tablet/desktop) validado.
- [ ] Copy accionable (sin mensajes genéricos).

## 4.3 Datos y confiabilidad
- [ ] Definiciones de métricas documentadas.
- [ ] SQL backend/dashboard consistente (sin divergencias).
- [ ] Timezone, currency y formato regional correctos.
- [ ] Última actualización visible por widget o dashboard.

## 4.4 Seguridad y cumplimiento
- [ ] Autorización por rol/tenant validada.
- [ ] PII oculta o enmascarada.
- [ ] Exportaciones auditadas (usuario/fecha/filtros).
- [ ] Sin credenciales ni secretos expuestos.

## 4.5 Performance
- [ ] p95 de carga aceptable por pantalla.
- [ ] Tablas grandes con virtualización/paginación server-side.
- [ ] Queries lentas optimizadas con índices/vistas.
- [ ] Sin bloqueos de UI en interacción común.

## 4.6 Observabilidad y operación
- [ ] Eventos clave instrumentados (`dashboard_loaded`, `dashboard_widget_failed`, `dashboard_export_requested`).
- [ ] Dashboard de monitoreo por entorno activo.
- [ ] Alertas críticas de negocio y técnica activas.
- [ ] Runbook de fallo y rollback disponible.

## 4.7 Entrega cliente enterprise
- [ ] Demo guiada + escenarios críticos preparados.
- [ ] Diccionario de métricas entregado.
- [ ] Manual de operación (incl. phpMyAdmin si aplica) entregado.
- [ ] Riesgos residuales y roadmap de mejora documentados.

---

## 5) DoD v2 Dashboards

- [ ] Widgets premium de al menos 2 dominios implementados.
- [ ] Catálogo SQL validado en entorno no productivo.
- [ ] Checklist de auditoría completado al 100%.
- [ ] Aprobación de negocio + técnico registrada.

---

## 6) Referencias internas

- `03-web-development/19-enterprise-dashboards-advanced-manual.md`
- `03-web-development/20-react-vite-tailwind-enterprise-v3-1-operational-pack.md`
- `11-databases/06-phpmyadmin-dashboard-data-operations.md`
- `15-ai-operating-guide/08-live-errors-and-fixes-registry.md`
