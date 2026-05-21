# Hub: arquetipos de producto a escala (referencia de patrones)

> Este documento **no** representa a ninguna marca ni reproduce su interfaz, marca registrada ni API. Los nombres comerciales aparecen solo como **ejemplos públicos** de categorías de producto software. Implementa **tus** políticas, términos y cumplimiento legal con abogado y DPO donde aplique.

---

## 1. Cómo usar este hub

1. Identifica tu producto en la **tabla maestra** (sección 2).
2. Abre la **plantilla profunda** del arquetipo (secciones 3–9).
3. Cruza con plantillas **transversales** del repo: auth (**BE-001**, **BE-003**), CRUD (**BE-002**, **BE-005**), e-commerce (**BE-004**), Stripe (**BE-006** + checklist **BE-011**), rate limit (**BE-010**), formularios/a11y (**FE-010**), sesión UI (**FE-011**), SaaS (**FS-001**), starters (**FS-002**).
4. Para **hostelería** (menú, pedido, reserva): **`12-restaurant-ui-ux-premium.md`** (**FE-006**) + **`13-restaurant-menu-order-reservation-platform.md`** (**FS-003**) — no duplicados en este hub más allá de enlaces.

---

## 2. Tabla maestra — ejemplo de mercado → arquetipo → plantilla

| Ejemplo de mercado (referencia) | Arquetipo | Plantilla profunda | Transversales típicos |
|----------------------------------|-----------|---------------------|------------------------|
| Red social tipo “feed” | Grafo social + moderación | [`15-archetype-social-graph-feed-moderation.md`](./15-archetype-social-graph-feed-moderation.md) | BE-001, BE-002, BE-010, FE-010, FE-011 |
| Microblogging / grafo público | Mismo + énfasis en descubrimiento público | **15** | BE-010, BE-011 si hay pagos por suscripción |
| Transporte / servicio bajo demanda | Marketplace **bilateral** + ubicación + pagos | [`16-archetype-two-sided-three-sided-marketplace.md`](./16-archetype-two-sided-three-sided-marketplace.md) | BE-004, BE-006, BE-011, BE-010 |
| Delivery comida tres actores | Marketplace **trilateral** | **16** + **FS-003** (restaurante) | BE-006, BE-011 |
| Motor de búsqueda de producto (no índice desde cero) | Portal búsqueda + descubrimiento | [`17-archetype-search-discovery-portal.md`](./17-archetype-search-discovery-portal.md) | BE-002, BE-010, BE-007 |
| Retail catálogo masivo | Catálogo + variantes + cumplimiento | [`18-archetype-retail-catalog-reviews-fulfillment.md`](./18-archetype-retail-catalog-reviews-fulfillment.md) | BE-004, BE-006, BE-009 |
| Marketplace C2C regional | Reputación + envíos + disputas | [`19-archetype-regional-c2c-reputation-shipping.md`](./19-archetype-regional-c2c-reputation-shipping.md) | BE-004, BE-008, BE-010 |
| Listados inmobiliarios / terrenos | Propiedades + parcelas + compliance | [`20-real-estate-listings-parcels-legal-ux.md`](./20-real-estate-listings-parcels-legal-ux.md) | BE-002, BE-007, BE-008, FE-011 |
| Restaurante (web/app) | UX + plataforma pedido/reserva | **FE-006**, **FS-003**, **FS-006** (mapa mesas / POS) | BE-006, BE-011, BE-010 |

---

## 3. Mapa de lectura por rol (IA / dev)

| Si construyes… | Orden sugerido |
|----------------|----------------|
| MVP social mínimo | **15** → BE-001 → BE-002 → BE-010 → FE-010 |
| Uber-like (matching + pago) | **16** → BE-004 → BE-006 → BE-011 → BE-010 |
| Solo búsqueda en tu catálogo | **17** → BE-002 → integración OpenSearch/Meilisearch docs |
| Tienda tipo “todo a domicilio” retail | **18** → BE-004 → 06-payment |
| Clasificados C2C | **19** → BE-004 → BE-008 |
| Portal inmobiliario + terrenos | **20** → **17** (facetas) → BE-007 |

---

## 4. Riesgos transversales (todos los arquetipos)

- **Abuso y fraude:** rate limiting (**BE-010**), verificación de identidad escalonada, listas grises.
- **Datos personales:** minimización, retención, export/borrado según ley aplicable (**FE-011** para cookies/sesión).
- **Pagos:** nunca secretos en cliente; webhooks con firma e idempotencia (**BE-011**).
- **Contenido generado por usuarios:** moderación, reportes, retención de evidencia con base legal.
- **Ubicación:** consentimiento explícito, precisión degradada cuando basta, TTL de puntos en mapa.

---

## 5. Enlace al catálogo máquina

- **Alexandria:** [`index.meta.yaml`](./alexandria/index.meta.yaml) — `id`: **FS-004** (este hub), **BE-012** (doc 15), **BE-013** (16), **FE-007** (17), **BE-014** (18), **BE-015** (19), **FS-005** (20), **FS-006** (21 mapa mesas).
- **Índice humano:** [`INDEX.md`](./alexandria/INDEX.md).

---

## 6. Checklist “¿estamos en el arquetipo correcto?”

- [ ] ¿Hay **dos lados** con incentivos opuestos (comprador/vendedor, rider/cliente)? → **16** o **19**.
- [ ] ¿El núcleo es **relaciones** entre usuarios y contenido en timeline? → **15**.
- [ ] ¿El núcleo es **encontrar** entre millones de ítems con facets? → **17** + **18** según dominio.
- [ ] ¿Hay **inmueble o parcela** y riesgo legal de publicidad? → **20**.
