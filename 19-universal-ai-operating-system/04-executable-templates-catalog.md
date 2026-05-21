# 04 — Executable Templates Catalog

## Objetivo

Definir templates completos por dominio, listos para ejecutar y validar.

## Plantillas obligatorias

1. Website marketing/corporativo: [`templates/01-website-corporate-template.md`](./templates/01-website-corporate-template.md)
2. SaaS dashboard multi-tenant: [`templates/02-saas-multitenant-template.md`](./templates/02-saas-multitenant-template.md)
3. E-commerce (catalog/cart/checkout/webhooks): [`templates/03-ecommerce-template.md`](./templates/03-ecommerce-template.md)
4. CMS/content platform: [`templates/04-cms-platform-template.md`](./templates/04-cms-platform-template.md)
5. Mobile-first app + backend API: [`templates/05-mobile-api-template.md`](./templates/05-mobile-api-template.md)

## Contrato mínimo de cada template

- Estructura de carpetas.
- Configuración de entorno (`.env.example`).
- Scripts (`dev`, `build`, `test`, `lint`, `typecheck`).
- Validación de input y error contract.
- Base de datos/migraciones (si aplica).
- CI básica con gates.
- Guía de rollback.

## Matriz de módulos por dominio

| Dominio | Auth | Datos | API | UI | Testing | Deploy |
|--------|------|-------|-----|----|---------|--------|
| Website | Opcional | CMS | Sí | Sí | Sí | Sí |
| SaaS | Sí | Multi-tenant | Sí | Sí | Sí | Sí |
| Ecommerce | Sí | Órdenes/pagos | Sí | Sí | Sí | Sí |
| CMS Platform | Sí | Contenido/media | Sí | Sí | Sí | Sí |
| Mobile+API | Sí | Usuario/sync | Sí | Sí | Sí | Sí |

## Cierre de fase

- [x] Hay template ejecutable para cada dominio.
- [x] Todos incluyen verificación local y checklist de producción.
