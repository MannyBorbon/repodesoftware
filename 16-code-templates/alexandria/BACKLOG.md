# BACKLOG — Alexandria

DoR mínimo antes de `estado=listo`: motivación, afectados, búsqueda de duplicados, `data_classification`, riesgo, estimación de tiempo.

## Plantilla DoR (tabla)

| id_propuesto | tipo | titulo | motivacion | afectados | duplicado_buscado | requires_ids | data_classification | riesgo | time_min_est | estado | notas |
|--------------|------|--------|------------|-----------|-------------------|--------------|---------------------|--------|--------------|--------|-------|
| FE-010 | FE | good-first: foco visible en formularios | Onboarding contribuyentes | Devs FE + IA | INDEX+meta 2026-04-28 | — | none | bajo | 90 | hecho | Capítulo `fe-010-focus-visible-forms.md` entregado 2026-04-30 |
| BE-010 | BE | Rate limit en route handlers Next | Abuso API pública | Devs Next | INDEX+meta 2026-04-28 | BE-002 | none | medio | 120 | hecho | `be-010-rate-limit-next-app-router.md` 2026-04-30 |
| FS-010 | FS | Cliente → route handler JSON | Base fullstack Next | Devs FS | INDEX+meta 2026-04-28 | BE-002 | none | medio | 60 | hecho | `fs-010-client-api-happy-path.md` 2026-04-30 |
| BE-011 | BE | Pagos webhooks checklist | Superficie fraude / replay | Devs BE | INDEX+meta 2026-04-30 | BE-001, BE-010 | none | alto | 120 | hecho | `be-011-payments-webhooks-checklist.md` 2026-04-30 |
| FE-011 | FE | Auth UI sesión CSRF | Login accesible sin fugas | Devs FE | INDEX+meta 2026-04-30 | BE-003, FE-010 | pii | medio | 75 | hecho | `fe-011-auth-session-ui-boundaries.md` 2026-04-30 |
| BE-004 | BE | Plantilla e-commerce disco | Tienda real en 16 | Devs FS | meta 2026-04-30 | BE-002 | none | medio | 0 | hecho | `02-ecommerce-blocks.md` |
| BE-005 | BE | Plantilla CRUD Express | API Express | Devs BE | meta 2026-04-30 | — | none | bajo | 0 | hecho | `03-crud-api.md` |
| FE-005 | FE | Plantilla pantallas Expo | Mobile | Devs FE | meta 2026-04-30 | FE-010 | none | bajo | 0 | hecho | `05-mobile-screens.md` |
| BE-006 | BE | Plantilla Stripe | Pagos código | Devs BE | meta 2026-04-30 | BE-001, BE-011 | payment | alto | 0 | hecho | `06-payment-integration.md` |
| BE-007 | BE | Plantilla upload S3 | Assets | Devs BE | meta 2026-04-30 | BE-002 | none | medio | 0 | hecho | `07-file-upload.md` |
| BE-008 | BE | Plantilla email Resend | Contacto | Devs BE | meta 2026-04-30 | — | none | bajo | 0 | hecho | `08-email-notifications.md` |
| BE-009 | BE | Plantilla schemas Prisma | Datos | Devs BE | meta 2026-04-30 | — | none | bajo | 0 | hecho | `09-database-schemas.md` |
| FS-002 | FS | Plantilla starters guía | Onboarding | Devs FS | meta 2026-04-30 | FS-001 | none | bajo | 0 | hecho | `10-project-starters.md` |
| FE-006 | FE | Plantilla restaurante UI | Hostelería diseño | Devs FE | meta 2026-04-30 | FE-004, FE-010 | none | medio | 0 | hecho | `12-restaurant-ui-ux-premium.md` |
| FS-003 | FS | Plantilla restaurante datos | Menú pedido reserva | Devs FS | meta 2026-04-30 | BE-002, BE-004, FE-006 | pii | alto | 0 | hecho | `13-restaurant-menu-order-reservation-platform.md` |
| FS-004 | FS | Hub arquetipos plataforma | Mapa Facebook/Uber/etc | Devs FS | meta 2026-05-01 | FS-002 | none | bajo | 0 | hecho | `14-archetype-platforms-hub.md` |
| BE-012 | BE | Plantilla social feed | UGC moderación | Devs BE | meta 2026-05-01 | BE-001, BE-002, BE-010 | ugc | alto | 0 | hecho | `15-archetype-social-graph-feed-moderation.md` |
| BE-013 | BE | Plantilla marketplace geo | Dispatch delivery | Devs BE | meta 2026-05-01 | BE-004, BE-006, BE-011, BE-010 | pii | alto | 0 | hecho | `16-archetype-two-sided-three-sided-marketplace.md` |
| FE-007 | FE | Plantilla búsqueda portal | OpenSearch etc | Devs FE | meta 2026-05-01 | FE-001, BE-002, BE-010 | none | medio | 0 | hecho | `17-archetype-search-discovery-portal.md` |
| BE-014 | BE | Plantilla retail fulfillment | SKU reviews | Devs BE | meta 2026-05-01 | BE-004, BE-009, BE-006 | none | alto | 0 | hecho | `18-archetype-retail-catalog-reviews-fulfillment.md` |
| BE-015 | BE | Plantilla C2C regional | ML-like | Devs BE | meta 2026-05-01 | BE-004, BE-008, BE-010 | pii | alto | 0 | hecho | `19-archetype-regional-c2c-reputation-shipping.md` |
| FS-005 | FS | Plantilla inmobiliario terrenos | RE legal UX | Devs FS | meta 2026-05-01 | BE-002, BE-007, BE-008, FE-011, FE-007 | pii | alto | 0 | hecho | `20-real-estate-listings-parcels-legal-ux.md` |
| FS-006 | FS | Mapa mesas trinidad POS | Floor plan reservas | Devs FS | meta 2026-05-01 | FS-003, FE-006, BE-010, BE-011 | pii | alto | 0 | hecho | `21-restaurant-floor-map-reservations-trinity.md` |

## Checklist reconciliación MVP (plan ↔ repo)

Pegar y marcar `[x]` en el PR de **MVP motor**:

1. [ ] `schemas/` + `CONTRIBUTING` con A14 (`span` + `h2`) + A15 OK.
2. [ ] `index.meta.yaml` ingest + `node scripts/validate-meta.mjs` OK.
3. [ ] `README` + `INDEX` mínimos; README ≤25 líneas resumen disparadores enlazando `#disparadores-reasoning`.
4. [ ] Punteros en `AI-GLOBAL-RULES.md` y `AI_SYSTEM_RULES.md`.
5. [ ] `CHANGELOG` motor: modo MVP + desvíos o línea "sin desvíos documentados".

## DoD al cerrar ticket

- [ ] PR fusionado enlazado en columna `notas`.
- [ ] `COVERAGE-MATRIX` actualizado si el ticket cerraba un GAP.
- [ ] Meta `last_reviewed` si el ítem `active` cambió criterio.

## Retro (opcional, tras oleada)

- Qué fricción hubo al encontrar patrones (INDEX, aliases, meta).
- Qué cheque automatizar en Oleada 1.
