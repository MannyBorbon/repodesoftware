# Dashboards V2.2 — Dark mode, skeleton loaders y filtros avanzados (React + Tailwind)

> Objetivo: extender V2.1 con componentes copy-paste enterprise para tema oscuro, estados de carga skeleton y filtros avanzados (`date range`, `multi-select`, `saved views`).

---

## 1) Fundamentos de esta v2.2

- Compatibilidad `light/dark` sin duplicar componentes.
- Skeletons con estructura equivalente al layout final.
- Filtros avanzados desacoplados del render de widgets.
- “Saved views” versionables por usuario/rol.

---

## 2) Dark mode wrapper (copy-paste)

```tsx
import { useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";

export function DashboardThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    const stored = localStorage.getItem("dashboard_theme") as Theme | null;
    const nextTheme = stored ?? "system";
    setTheme(nextTheme);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = theme === "dark" || (theme === "system" && prefersDark);
    root.classList.toggle("dark", isDark);
    localStorage.setItem("dashboard_theme", theme);
  }, [theme]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <header className="border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <h1 className="text-sm font-semibold">Dashboard Theme</h1>
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as Theme)}
            className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs dark:border-gray-700 dark:bg-gray-800"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </select>
        </div>
      </header>
      {children}
    </div>
  );
}
```

---

## 3) Skeleton loaders premium

```tsx
function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded bg-gray-200 dark:bg-gray-800 ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <main className="mx-auto max-w-7xl space-y-6 p-6">
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="mt-3 h-8 w-32" />
          <SkeletonBlock className="mt-2 h-3 w-20" />
        </article>
        <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <SkeletonBlock className="h-3 w-20" />
          <SkeletonBlock className="mt-3 h-8 w-24" />
          <SkeletonBlock className="mt-2 h-3 w-16" />
        </article>
        <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="mt-3 h-8 w-28" />
          <SkeletonBlock className="mt-2 h-3 w-24" />
        </article>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <SkeletonBlock className="h-4 w-40" />
        <div className="mt-4 space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-10 w-full" />
          ))}
        </div>
      </section>
    </main>
  );
}
```

---

## 4) Filtros avanzados — Date range + Multi-select + Saved views

```tsx
import { useMemo, useState } from "react";

type DateRangePreset = "7d" | "30d" | "90d" | "custom";
type SavedView = {
  id: string;
  name: string;
  datePreset: DateRangePreset;
  tags: string[];
};

const SAMPLE_TAGS = ["finance", "content", "ecommerce", "critical", "ops"];

export function DashboardAdvancedFilters() {
  const [datePreset, setDatePreset] = useState<DateRangePreset>("30d");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>(["finance"]);
  const [savedViews, setSavedViews] = useState<SavedView[]>([]);
  const [viewName, setViewName] = useState("");

  const canSave = useMemo(() => viewName.trim().length >= 3, [viewName]);

  function toggleTag(tag: string) {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  function saveView() {
    if (!canSave) return;
    const entry: SavedView = {
      id: crypto.randomUUID(),
      name: viewName.trim(),
      datePreset,
      tags: selectedTags,
    };
    setSavedViews((prev) => [entry, ...prev]);
    setViewName("");
  }

  function loadView(view: SavedView) {
    setDatePreset(view.datePreset);
    setSelectedTags(view.tags);
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Advanced Filters</h3>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">Date Range</label>
          <select
            value={datePreset}
            onChange={(e) => setDatePreset(e.target.value as DateRangePreset)}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="custom">Custom</option>
          </select>
          {datePreset === "custom" ? (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="rounded-md border border-gray-300 bg-white px-2 py-2 text-xs dark:border-gray-700 dark:bg-gray-800"
              />
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="rounded-md border border-gray-300 bg-white px-2 py-2 text-xs dark:border-gray-700 dark:bg-gray-800"
              />
            </div>
          ) : null}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">Multi-select tags</label>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full border px-3 py-1 text-xs ${
                    active
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-gray-300 bg-white text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">Saved views</label>
          <div className="flex gap-2">
            <input
              value={viewName}
              onChange={(e) => setViewName(e.target.value)}
              placeholder="View name"
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
            />
            <button
              onClick={saveView}
              disabled={!canSave}
              className="rounded-md bg-gray-900 px-3 py-2 text-xs font-medium text-white disabled:opacity-50 dark:bg-gray-100 dark:text-gray-900"
            >
              Save
            </button>
          </div>
          <ul className="mt-2 max-h-28 space-y-1 overflow-auto text-xs">
            {savedViews.map((view) => (
              <li key={view.id} className="flex items-center justify-between rounded border border-gray-200 px-2 py-1 dark:border-gray-700">
                <span className="truncate">{view.name}</span>
                <button onClick={() => loadView(view)} className="text-blue-600 dark:text-blue-400">
                  Load
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
```

---

## 5) Página ensamblada (v2.2 template)

```tsx
import { DashboardThemeProvider } from "./DashboardThemeProvider";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { DashboardAdvancedFilters } from "./DashboardAdvancedFilters";

export function DashboardV22Page() {
  const isLoading = false;

  return (
    <DashboardThemeProvider>
      {isLoading ? (
        <DashboardSkeleton />
      ) : (
        <main className="mx-auto max-w-7xl space-y-6 p-6">
          <DashboardAdvancedFilters />
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <h2 className="text-sm font-semibold">Widgets area</h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              Inserta aquí los componentes de V2.1 (cards/tablas/alerts/states).
            </p>
          </section>
        </main>
      )}
    </DashboardThemeProvider>
  );
}
```

---

## 6) Checklist de aceptación v2.2

- [ ] Light/dark con contraste AA.
- [ ] Skeletons reflejan layout final.
- [ ] Date range soporta preset + custom.
- [ ] Multi-select estable con 20+ opciones.
- [ ] Saved views cargan filtros correctos.
- [ ] Sin regresión de performance por filtros.

---

## 7) Referencias internas

- `03-web-development/22-enterprise-dashboards-v2-1-visual-widget-templates-react-tailwind.md`
- `03-web-development/21-enterprise-dashboards-v2-premium-widgets-sql-audit.md`
- `03-web-development/20-react-vite-tailwind-enterprise-v3-1-operational-pack.md`
