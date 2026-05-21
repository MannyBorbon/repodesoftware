# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\backend-api-solid\reference.md

---

# Backend â€” referencia

## Headers Ãºtiles

- `Idempotency-Key`: reutilizar en reintentos del mismo intento de pago/orden.
- `X-Request-Id`: propagar desde edge/gateway si existe; si no, generar UUID por request.

## Prisma raw

```ts
// Bien: parÃ¡metros enlazados
await prisma.$queryRaw`SELECT * FROM "Order" WHERE id = ${id} LIMIT 1`;
```

Evitar strings armadas con interpolaciÃ³n de valores usuario.

## Colas y workers

- Mensaje con versiÃ³n de esquema; migraciÃ³n backward-compatible o doble escritura planificada.
- Dead letter queue para fallos persistentes; no perder silenciosamente.

## Anti-patrones

- â€œAdmin bypassâ€ oculto en cÃ³digo sin auditorÃ­a.
- Confiar en cabeceras `X-User-Id` sin criptografÃ­a o sin mapeo desde identidad verificada.

## Cron / jobs

- Idempotencia: mismo job puede ejecutarse dos veces (reintento del scheduler).
- Marcar `startedAt` / `lockedBy` si hay mÃºltiples workers.
- Timezone: UTC en servidor; mostrar local solo en UI.

## File uploads (API)

- Stream a almacenamiento; no cargar archivos gigantes enteros en RAM sin lÃ­mite.
- Generar nombre de objeto opaco; no reflejar nombre original usuario en URL pÃºblica.

## Health checks

- `/health` liviano (sin dependencias lentas) vs `/ready` que verifica BD; Ãºtil en orquestadores.

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

