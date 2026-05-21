# Template: Project starters — qué clonar mentalmente antes de `create-next-app`

> No sustituye `npx create-next-app` ni `create-expo-app`; define **órdenes de lectura** y **carpetas** alineadas con el resto de `16-code-templates/`.

---

## Starter A — Next.js SaaS / dashboard

1. **06-saas-starter.md** — Prisma, Stripe webhook placeholder, layout marketing + dashboard.
2. **01-nextjs-project-structure.md** — convención de carpetas App Router.
3. **01-auth-system.md** + **03-auth-completo.md** — auth según modelo (JWT vs sesión).
4. **05-ui-components.md** + **04-dashboard-layout.md** — shell de producto.
5. **Alexandria FS-010** — cliente → API feliz.

**Comando típico (ejemplo):**

```bash
npx create-next-app@latest mi-saas --typescript --tailwind --eslint --app --src-dir
```

---

## Starter B — E-commerce

1. **02-ecommerce-blocks.md** — modelo de datos y checkout.
2. **06-payment-integration.md** — Stripe + webhook.
3. **02-crud-completo.md** o **03-crud-api.md** — API de catálogo según stack.
4. **05-ui-components.md** + **11-galleries-inspired-ui-elements.md** — vitrina y marketing.

---

## Starter C — App móvil (Expo)

1. **05-mobile-screens.md** — rutas y pantallas base.
2. **../13-mobile/01-react-native.md** — guía RN del repo.
3. **01-auth-system.md** — contrato de API con el backend.

```bash
npx create-expo-app@latest mi-app --template tabs
```

---

## Starter D — Sitio marketing estático o híbrido

1. **01-nextjs-project-structure.md**
2. **11-galleries-inspired-ui-elements.md**
3. **../06-design/design-volumes/README.md** — método de diseño.
4. **08-email-notifications.md** — formulario de contacto.

Si el hosting **no** tiene Node: export estático (`output: 'export'`) según guías de deploy del repo.

---

## Starter E.1 — Restaurante con mapa de mesas (floor plan)

1. **21-restaurant-floor-map-reservations-trinity.md** (**FS-006**) — zonas, reglas por grupo, solapes, POS + tiempo + manual.
2. **13-restaurant-menu-order-reservation-platform.md** (**FS-003**) + **12-restaurant-ui-ux-premium.md** (**FE-006**).

---

## Starter E — Bienes raíces / terrenos

1. **20-real-estate-listings-parcels-legal-ux.md** (**FS-005**) — modelo, mapas, disclaimers legales en UI.
2. **17-archetype-search-discovery-portal.md** (**FE-007**) — facetas y listados grandes.
3. **07-file-upload.md** — fotos, planos, tours; **08-email-notifications.md** — leads y confirmaciones.
4. **01-auth-system.md** + **03-auth-completo.md** — agentes y área privada.
5. **FE-011** (Alexandria) — cookies, sesión y PII de compradores.

---

## Starter F — Plataforma social o marketplace (referencia de patrones)

1. **14-archetype-platforms-hub.md** (**FS-004**) — mapa de lectura y arquetipo correcto.
2. **Red / feed:** **15-archetype-social-graph-feed-moderation.md** (**BE-012**).
3. **Servicio bajo demanda o delivery:** **16-archetype-two-sided-three-sided-marketplace.md** (**BE-013**) + **06-payment-integration.md** + **BE-011**.
4. **01-nextjs-project-structure.md**, **05-ui-components.md**, **FS-010** (Alexandria) — base app y cliente→API.

---

## Archivos comunes a todos

- `.env.example` sin secretos; documentar variables en README del proyecto.
- **Alexandria** `SECURITY-SNIPPETS.md` — qué no commitear.
- Pruebas mínimas en rutas de pago y auth antes de producción.

---

## Referencias

- **alexandria/INDEX.md** — mapa por `id` (BE/FE/FS).
- **KNOWLEDGE-EXPANSION-BACKLOG.md** (raíz del repo) — huecos planificados.
