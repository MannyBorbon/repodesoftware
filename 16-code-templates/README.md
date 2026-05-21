# 16 — Code Templates / Bloques de Código Reutilizables

> **Motor Alexandria (catálogo + guías IA):** [`./alexandria/README.md`](./alexandria/README.md) — usar cuando necesites descubrir plantilla por situación o tags antes de abrir cada `.md` suelto.

> Bloques de código listos para copiar, pegar y adaptar.
> Cada bloque sigue las mejores prácticas y es production-ready.
> **Stack principal:** TypeScript + Node.js/Express + React + Tailwind + PostgreSQL + React Native

---

## Archivos en disco (mayo 2026)

`.md` en esta carpeta (además de `README.md` y `alexandria/`). Catálogo máquina: [alexandria/index.meta.yaml](./alexandria/index.meta.yaml).

| Archivo | Rol |
|---------|-----|
| [01-auth-system.md](./01-auth-system.md) | Auth / JWT |
| [01-nextjs-project-structure.md](./01-nextjs-project-structure.md) | Estructura Next |
| [02-crud-completo.md](./02-crud-completo.md) | CRUD Next + Prisma |
| [02-ecommerce-blocks.md](./02-ecommerce-blocks.md) | E-commerce: carrito, pedidos, Stripe |
| [03-auth-completo.md](./03-auth-completo.md) | Flujo auth ampliado |
| [03-crud-api.md](./03-crud-api.md) | CRUD Express + Zod |
| [04-dashboard-layout.md](./04-dashboard-layout.md) | Layout dashboard |
| [05-mobile-screens.md](./05-mobile-screens.md) | Pantallas Expo / RN |
| [05-ui-components.md](./05-ui-components.md) | Componentes UI |
| [06-payment-integration.md](./06-payment-integration.md) | Stripe checkout + webhook |
| [06-saas-starter.md](./06-saas-starter.md) | Starter SaaS |
| [07-file-upload.md](./07-file-upload.md) | Upload presign S3 |
| [08-email-notifications.md](./08-email-notifications.md) | Email Resend / contacto |
| [09-database-schemas.md](./09-database-schemas.md) | Recetas Prisma / SQL |
| [10-project-starters.md](./10-project-starters.md) | Órdenes de lectura por tipo de app |
| [11-galleries-inspired-ui-elements.md](./11-galleries-inspired-ui-elements.md) | UI tipo galerías |
| [12-restaurant-ui-ux-premium.md](./12-restaurant-ui-ux-premium.md) | Restaurante: diseño menú / pedido / reserva |
| [13-restaurant-menu-order-reservation-platform.md](./13-restaurant-menu-order-reservation-platform.md) | Restaurante: Prisma + API + reservas |
| [14-archetype-platforms-hub.md](./14-archetype-platforms-hub.md) | Hub: arquetipos tipo grandes plataformas (**FS-004**) |
| [15-archetype-social-graph-feed-moderation.md](./15-archetype-social-graph-feed-moderation.md) | Social: grafo, feed, moderación (**BE-012**) |
| [16-archetype-two-sided-three-sided-marketplace.md](./16-archetype-two-sided-three-sided-marketplace.md) | Marketplace 2/3 lados + geo (**BE-013**) |
| [17-archetype-search-discovery-portal.md](./17-archetype-search-discovery-portal.md) | Búsqueda con índice externo (**FE-007**) |
| [18-archetype-retail-catalog-reviews-fulfillment.md](./18-archetype-retail-catalog-reviews-fulfillment.md) | Retail SKU, reseñas, envíos (**BE-014**) |
| [19-archetype-regional-c2c-reputation-shipping.md](./19-archetype-regional-c2c-reputation-shipping.md) | C2C regional, reputación (**BE-015**) |
| [20-real-estate-listings-parcels-legal-ux.md](./20-real-estate-listings-parcels-legal-ux.md) | Inmuebles y terrenos (**FS-005**) |
| [21-restaurant-floor-map-reservations-trinity.md](./21-restaurant-floor-map-reservations-trinity.md) | Mapa mesas + reglas grupo + POS (**FS-006**) |
| [alexandria/](./alexandria/README.md) | Motor de catálogo + capítulos |

Más guías en `../03-web-development/`, `../11-databases/`, `../13-mobile/` y tickets futuros en [alexandria/BACKLOG.md](./alexandria/BACKLOG.md).

## Diseño UI (volúmenes)

| Recurso | Uso |
|---------|-----|
| [../06-design/design-volumes/README.md](../06-design/design-volumes/README.md) | Método y patrones antes de componer UI nueva |
| [../06-design/design-volumes/REFERENCIAS-GALERIAS-EVIDENCIA-Y-USO.md](../06-design/design-volumes/REFERENCIAS-GALERIAS-EVIDENCIA-Y-USO.md) | Referencias tipo galería con criterio y a11y |

---

## Quick start (rutas que existen hoy)

### Tienda / cobros online

1. Modelo tienda + carrito: [02-ecommerce-blocks.md](./02-ecommerce-blocks.md) (**BE-004** en Alexandria).
2. Stripe: [06-payment-integration.md](./06-payment-integration.md) (**BE-006**) + checklist [alexandria/chapters/be-011-payments-webhooks-checklist.md](./alexandria/chapters/be-011-payments-webhooks-checklist.md) (**BE-011**).
3. Auth API: [01-auth-system.md](./01-auth-system.md); flujo amplio: [03-auth-completo.md](./03-auth-completo.md).
4. API: [02-crud-completo.md](./02-crud-completo.md) (Next) o [03-crud-api.md](./03-crud-api.md) (Express).
5. UI: [05-ui-components.md](./05-ui-components.md); landings: [11-galleries-inspired-ui-elements.md](./11-galleries-inspired-ui-elements.md).
6. Esquemas: [09-database-schemas.md](./09-database-schemas.md); más en [../11-databases/README.md](../11-databases/README.md).

### App móvil (React Native / patrones)

1. Pantallas Expo: [05-mobile-screens.md](./05-mobile-screens.md) (**FE-005**).
2. Guía móvil del repo: [../13-mobile/README.md](../13-mobile/README.md) (p. ej. [../13-mobile/01-react-native.md](../13-mobile/01-react-native.md)).
3. Auth y API: [01-auth-system.md](./01-auth-system.md); [03-crud-api.md](./03-crud-api.md) o [02-crud-completo.md](./02-crud-completo.md).

### SaaS / plataforma web

1. [10-project-starters.md](./10-project-starters.md) (**FS-002**) y [06-saas-starter.md](./06-saas-starter.md).
2. [01-auth-system.md](./01-auth-system.md) + [03-auth-completo.md](./03-auth-completo.md).
3. Pagos: [06-payment-integration.md](./06-payment-integration.md) + **BE-011**.
4. UI y login: [05-ui-components.md](./05-ui-components.md); [alexandria/chapters/fe-011-auth-session-ui-boundaries.md](./alexandria/chapters/fe-011-auth-session-ui-boundaries.md), **FE-010**.
5. Cliente → API: [alexandria/chapters/fs-010-client-api-happy-path.md](./alexandria/chapters/fs-010-client-api-happy-path.md).
6. Email: [08-email-notifications.md](./08-email-notifications.md); uploads: [07-file-upload.md](./07-file-upload.md).

### Restaurante / bar / cafetería (menú, pedido, reserva)

1. Diseño y UX: [12-restaurant-ui-ux-premium.md](./12-restaurant-ui-ux-premium.md) (**FE-006**) — tipografía, tarjetas de plato, reservas, alérgenos, estados.
2. Datos y API: [13-restaurant-menu-order-reservation-platform.md](./13-restaurant-menu-order-reservation-platform.md) (**FS-003**) — Prisma, slots, pedidos, enlaces a pago **BE-006**/**BE-011**.
3. E-commerce genérico y Stripe: [02-ecommerce-blocks.md](./02-ecommerce-blocks.md), [06-payment-integration.md](./06-payment-integration.md).
4. Fotos de carta: [07-file-upload.md](./07-file-upload.md); confirmaciones: [08-email-notifications.md](./08-email-notifications.md).
5. App móvil: [05-mobile-screens.md](./05-mobile-screens.md) + misma guía **12**.
6. Mapa de mesas (comedor / patio / terraza) y liberación POS + tiempo + manual: [21-restaurant-floor-map-reservations-trinity.md](./21-restaurant-floor-map-reservations-trinity.md) (**FS-006**) — después de **FS-003** y **FE-006**.

### Plataformas a escala (referencia de patrones, no marcas)

1. Mapa y lecturas: [14-archetype-platforms-hub.md](./14-archetype-platforms-hub.md) (**FS-004**).
2. Red social / microblogging: [15-archetype-social-graph-feed-moderation.md](./15-archetype-social-graph-feed-moderation.md) (**BE-012**).
3. Servicio bajo demanda / delivery tres actores: [16-archetype-two-sided-three-sided-marketplace.md](./16-archetype-two-sided-three-sided-marketplace.md) (**BE-013**) + restaurante **FS-003** si aplica.
4. Búsqueda y facets: [17-archetype-search-discovery-portal.md](./17-archetype-search-discovery-portal.md) (**FE-007**).
5. Retail masivo: [18-archetype-retail-catalog-reviews-fulfillment.md](./18-archetype-retail-catalog-reviews-fulfillment.md) (**BE-014**).
6. Clasificados C2C: [19-archetype-regional-c2c-reputation-shipping.md](./19-archetype-regional-c2c-reputation-shipping.md) (**BE-015**).

### Bienes raíces / terrenos

1. [20-real-estate-listings-parcels-legal-ux.md](./20-real-estate-listings-parcels-legal-ux.md) (**FS-005**) + búsqueda **17** + fotos **BE-007** + leads **BE-008** + **FE-011**.

### Website / portfolio / blog

1. Estructura Next: [01-nextjs-project-structure.md](./01-nextjs-project-structure.md).
2. Componentes: [05-ui-components.md](./05-ui-components.md).
3. Marketing / galerías: [11-galleries-inspired-ui-elements.md](./11-galleries-inspired-ui-elements.md) + enlaces de diseño arriba.
4. Email de contacto: [08-email-notifications.md](./08-email-notifications.md) (**BE-008**); push móvil: [../13-mobile/README.md](../13-mobile/README.md).

---

## 🎨 Stack de Referencia

```
Frontend Web:
  Framework:  Next.js 14 (App Router)
  Styling:    Tailwind CSS + shadcn/ui
  Estado:     Zustand (global) + TanStack Query (server state)
  Forms:      React Hook Form + Zod
  Icons:      Lucide React

Backend API:
  Runtime:    Node.js 20
  Framework:  Express + TypeScript
  BD:         PostgreSQL 16 + Prisma ORM
  Auth:       JWT (jsonwebtoken) + bcryptjs
  Validación: Zod
  Logging:    Pino

Mobile:
  Framework:  React Native + Expo SDK 51
  Navegación: Expo Router
  Estado:     Zustand + TanStack Query
  UI:         NativeWind (Tailwind para RN)

Infraestructura:
  Frontend:   Vercel
  Backend:    Railway (o Render)
  BD:         Supabase (o Railway PostgreSQL)
  Storage:    Cloudinary (imágenes) / AWS S3 (archivos)
  Email:      Resend
  Pagos:      Stripe
  Monitoreo:  Sentry
```
