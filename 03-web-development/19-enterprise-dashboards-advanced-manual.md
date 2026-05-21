# Dashboards Enterprise Impecables y Avanzados — Manual Operativo

> Objetivo: diseñar e implementar dashboards de nivel enterprise que sean claros para negocio, técnicamente robustos, y operables con datos reales (incluyendo flujos administrados por `phpMyAdmin` cuando aplique).

---

## 1) Principios de un dashboard impecable

- Una pantalla = una pregunta principal de negocio.
- KPI primero, detalle después, acciones al final.
- Estados obligatorios: loading, empty, error, stale-data.
- Todo número debe tener contexto (periodo, unidad, fuente, última actualización).
- Ningún gráfico sin interpretación o acción sugerida.

---

## 2) Arquitectura de dashboard (frontend + data)

### 2.1 Capas recomendadas

1. **UI layer**: tarjetas KPI, tablas, filtros, gráficas.
2. **State/query layer**: TanStack Query (cache, refetch, stale time).
3. **API layer**: endpoints agregados por dominio (`/api/dashboard/sales`).
4. **Data layer**: vistas SQL/materialized views para consultas pesadas.

### 2.2 Reglas de datos

- No construir dashboards complejos sobre queries ad hoc en cliente.
- Agregar en backend (no en frontend) para consistencia y seguridad.
- Preferir endpoints específicos para dashboard, no reutilizar CRUD bruto.

---

## 3) Layout profesional de dashboards

## 3.1 Estructura por bloques

```txt
DashboardPage
├── Header (titulo + rango + filtros globales)
├── KPI Row (3-6 tarjetas max)
├── Main Insights (2-3 graficas principales)
├── Detail Section (tabla + drill-down)
└── Alerts/Actions (riesgos, tareas, botones de accion)
```

### 3.2 Grid recomendado (Tailwind)

- Desktop: `grid-cols-12`, tarjetas principales en `col-span-3` o `4`.
- Tablet: `grid-cols-6`.
- Mobile: `grid-cols-1` con prioridades visibles.

---

## 4) Snippet largo — shell de dashboard enterprise

```tsx
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

type DateRange = "7d" | "30d" | "90d";

type DashboardResponse = {
  summary: {
    revenue: number;
    orders: number;
    conversionRate: number;
    lastUpdatedAt: string;
  };
  topProducts: Array<{ name: string; sales: number }>;
  alerts: Array<{ id: string; level: "info" | "warn" | "critical"; message: string }>;
};

async function fetchDashboard(range: DateRange): Promise<DashboardResponse> {
  const res = await fetch(`/api/dashboard/overview?range=${range}`);
  if (!res.ok) throw new Error("No se pudo cargar dashboard");
  return res.json();
}

export function EnterpriseDashboardPage() {
  const [range, setRange] = useState<DateRange>("30d");

  const dashboardQuery = useQuery({
    queryKey: ["dashboard-overview", range],
    queryFn: () => fetchDashboard(range),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });

  const summary = dashboardQuery.data?.summary;

  const formattedUpdatedAt = useMemo(() => {
    if (!summary?.lastUpdatedAt) return "-";
    return new Intl.DateTimeFormat("es-MX", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(summary.lastUpdatedAt));
  }, [summary?.lastUpdatedAt]);

  if (dashboardQuery.isLoading) {
    return <div className="p-6">Cargando métricas...</div>;
  }

  if (dashboardQuery.isError || !dashboardQuery.data) {
    return (
      <section className="rounded-lg border border-red-200 bg-red-50 p-6">
        <h1 className="text-lg font-semibold text-red-800">Error al cargar dashboard</h1>
        <p className="mt-2 text-sm text-red-700">Reintenta o verifica el estado de la API.</p>
      </section>
    );
  }

  return (
    <main className="space-y-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Executive Dashboard</h1>
          <p className="text-sm text-gray-600">Última actualización: {formattedUpdatedAt}</p>
        </div>
        <div className="flex gap-2">
          {(["7d", "30d", "90d"] as DateRange[]).map((value) => (
            <button
              key={value}
              onClick={() => setRange(value)}
              className={`rounded-md px-3 py-2 text-sm ${
                value === range ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <article className="rounded-lg border bg-white p-4">
          <h2 className="text-sm text-gray-500">Revenue</h2>
          <p className="mt-2 text-2xl font-semibold">${summary?.revenue.toLocaleString("en-US")}</p>
        </article>
        <article className="rounded-lg border bg-white p-4">
          <h2 className="text-sm text-gray-500">Orders</h2>
          <p className="mt-2 text-2xl font-semibold">{summary?.orders.toLocaleString("es-MX")}</p>
        </article>
        <article className="rounded-lg border bg-white p-4">
          <h2 className="text-sm text-gray-500">Conversion</h2>
          <p className="mt-2 text-2xl font-semibold">{summary?.conversionRate.toFixed(2)}%</p>
        </article>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <article className="rounded-lg border bg-white p-4">
          <h2 className="mb-3 text-base font-medium text-gray-900">Top productos</h2>
          <ul className="space-y-2">
            {dashboardQuery.data.topProducts.map((product) => (
              <li key={product.name} className="flex justify-between text-sm">
                <span>{product.name}</span>
                <span className="font-medium">{product.sales.toLocaleString("es-MX")}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-lg border bg-white p-4">
          <h2 className="mb-3 text-base font-medium text-gray-900">Alertas operativas</h2>
          <ul className="space-y-2">
            {dashboardQuery.data.alerts.map((alert) => (
              <li key={alert.id} className="rounded border border-gray-200 px-3 py-2 text-sm">
                <span className="font-semibold uppercase">{alert.level}</span>: {alert.message}
              </li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  );
}
```

---

## 5) Dashboard de contenido (CMS-like)

Casos típicos:
- Publicaciones por estado (draft/published/scheduled).
- Calidad de contenido (SEO score, imágenes faltantes, metadatos).
- Flujo editorial (pendiente revisión, aprobado, publicado).

Recomendación:
- Crear endpoints dedicados para métricas editoriales.
- Guardar `updated_by`, `updated_at`, `status` para auditoría.
- Usar filtros por autor, categoría, y rango temporal.

---

## 6) Dashboard de datos operado con phpMyAdmin

Cuando tu backend está en hosting compartido y administras MySQL con `phpMyAdmin`:

- Mantener tablas con índices para filtros usados en dashboard.
- Crear `VIEW`s para consolidar métricas repetitivas.
- Evitar querys sin `LIMIT` en tablas grandes.
- Exportar snapshots antes de cambios masivos.

Referencia directa: `11-databases/06-phpmyadmin-dashboard-data-operations.md`.

---

## 7) Seguridad y gobernanza en dashboards

- RBAC por módulo: no todos ven todo.
- Multi-tenant: siempre filtrar por `tenant_id`.
- Ocultar PII en UI por defecto.
- Log de auditoría para exportaciones y acciones críticas.

Checklist:
- [ ] autorización por recurso validada.
- [ ] columnas sensibles enmascaradas.
- [ ] exports trazables (usuario, fecha, filtros).

---

## 8) Performance y escalabilidad

- Pre-agregar datos en backend (hour/day/week buckets).
- Caching por consulta (TTL corto para KPI).
- Virtualizar tablas extensas.
- Paginación server-side para datasets grandes.

Objetivos base:
- TTFB dashboard < 600ms (ideal)
- Tiempo de render principal < 2s en red normal
- Error rate frontend < 1%

---

## 9) Observabilidad para dashboards

Eventos mínimos:
- `dashboard_loaded`
- `dashboard_filter_changed`
- `dashboard_widget_failed`
- `dashboard_export_requested`

Métricas:
- Tiempo por widget.
- Widgets con mayor tasa de error.
- Filtro más usado por rol.

---

## 10) Runbook rápido de fallos en dashboard

1. Confirmar alcance (todos los usuarios o un rol).
2. Verificar API y query asociada al widget roto.
3. Revisar cambios recientes en esquema o índices.
4. Activar fallback de widget (estado degradado) si aplica.
5. Registrar error/fix en `15-ai-operating-guide/08-live-errors-and-fixes-registry.md`.

---

## 11) Definition of Done (Dashboard enterprise)

- [ ] Pregunta de negocio principal cubierta con KPI accionables.
- [ ] UX completa con estados loading/empty/error/stale.
- [ ] Seguridad y autorización verificadas.
- [ ] Performance en presupuesto.
- [ ] Observabilidad instrumentada.
- [ ] Operación de datos documentada (incl. `phpMyAdmin` si aplica).
