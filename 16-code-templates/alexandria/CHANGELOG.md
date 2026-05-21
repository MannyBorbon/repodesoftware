# Changelog — motor Alexandria

Todos los cambios notables de `16-code-templates/alexandria/` se documentan aquí (Keep a Changelog).

## [0.1.7] - 2026-05-01

### Changed

- `21-restaurant-floor-map-reservations-trinity.md`: anexo sección **11** con ejemplo mínimo React + SVG (tipos, componente, demo JSON, siguientes pasos).

## [0.1.6] - 2026-05-01

### Added

- `21-restaurant-floor-map-reservations-trinity.md`: mapa 2D por zonas, `ReservationRule`, anti-solape, mesas unificables, estados operativos (limpieza), webhook POS + cron + manual.
- Catálogo **FS-006**; enlace desde `13-restaurant-menu-order-reservation-platform.md` y README quick start restaurante.

## [0.1.5] - 2026-05-01

### Added

- Plantillas arquetipo **14–19** (hub, social, marketplace 2/3 lados, búsqueda, retail, C2C) y **20** (bienes raíces / terrenos).
- Catálogo **FS-004**, **BE-012**–**BE-015**, **FE-007**, **FS-005** en `index.meta.yaml`.

### Changed

- `README.md` (tabla + quick starts plataformas e inmobiliario), `INDEX.md`, `COVERAGE-MATRIX.md`, `10-project-starters.md` (starters E/F).

## [0.1.4] - 2026-04-30

### Added

- Plantillas **restaurante**: `12-restaurant-ui-ux-premium.md` (diseño menú, pedido, reserva, alérgenos, motion, SEO local) y `13-restaurant-menu-order-reservation-platform.md` (Prisma, pedidos, reservas, slots, APIs).
- Catálogo **FE-006**, **FS-003** en `index.meta.yaml`.

### Changed

- `README.md` (tabla + quick start restaurante), `INDEX.md`, `COVERAGE-MATRIX.md`.

## [0.1.3] - 2026-04-30

### Added

- Plantillas nuevas en `16-code-templates/`: `02-ecommerce-blocks.md`, `03-crud-api.md`, `05-mobile-screens.md`, `06-payment-integration.md`, `07-file-upload.md`, `08-email-notifications.md`, `09-database-schemas.md`, `10-project-starters.md`.
- Entradas de catálogo **BE-004**–**BE-009**, **FE-005**, **FS-002** en `index.meta.yaml`.

### Changed

- `README.md` de `16-code-templates/`: tabla “Archivos en disco” y Quick Starts enlazan las plantillas nuevas.
- `COVERAGE-MATRIX.md` e `INDEX.md` actualizados.

## [0.1.2] - 2026-04-30

### Added

- Capítulos **BE-011** (pagos / webhooks checklist) y **FE-011** (auth en UI: cookies, CSRF, límites).
- Entradas en `index.meta.yaml` con `requires` hacia **BE-001** + **BE-010** y **BE-003** + **FE-010** respectivamente.

### Changed

- `16-code-templates/README.md`: índice y Quick Starts alineados a archivos **reales** en disco + enlaces móvil y diseño.
- `COVERAGE-MATRIX.md` e `INDEX.md` actualizados (cierra GAPs Auth FE y Pagos BE).

## [0.1.1] - 2026-04-30

### Added

- Capítulos faro en `chapters/`: **BE-010** (rate limit Next route handlers), **FE-010** (foco visible / formularios), **FS-010** (cliente → route handler → JSON).
- Entradas correspondientes en `index.meta.yaml` (`requires` hacia **BE-002** donde aplica).

### Changed

- `COVERAGE-MATRIX.md` e `INDEX.md` actualizados para enlazar los nuevos `id`.

## [0.1.0] - 2026-04-28

### Added

- Motor inicial: `schemas/` (`index.meta.schema.json`, `CHAPTER-TEMPLATE.md`, `CHAPTER-DOD-CHECKLIST.md`).
- `index.meta.yaml` con ingest de plantillas **existentes** en `16-code-templates/*.md` (nombres reales en disco; el README de la carpeta puede aún citar archivos legacy).
- `CONTRIBUTING.md`, `SECURITY-SNIPPETS.md`, `COVERAGE-MATRIX.md`, `BACKLOG.md`.
- Guías `AI-GUIDE-FOR-MODELS.md`, `AI-REASONING-ARCHITECT.md` y ancla SSOT **Disparadores REASONING** en CONTRIBUTING.
- Scripts `scripts/validate-meta.mjs`, `scripts/check-alexandria.ps1`.
- `README.md`, `INDEX.md`, carpetas `chapters/`, `snippets/`, `adr/`, ejemplo `snippets/_example-header.yaml`.
- `assistant-rules/alexandria-routing.md` (extracto de enrutamiento para IA).

### Notes

- Modo de entrega: **MVP motor** — oleada de capítulos en `chapters/` pendiente; matriz con GAP explícito.
