# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\database-postgresql-design-ops\SKILL.md

---

---
name: database-postgresql-design-ops
description: >-
  Designs and operates PostgreSQL for web apps: schema design, migrations at
  scale, indexing strategy, EXPLAIN analysis, transactions and isolation, locking,
  partial indexes, partitioning when warranted, backups, restore drills, and
  Prisma-specific migration safety. Use when the user mentions PostgreSQL, SQL,
  Prisma migrate, slow query, index, deadlock, vacuum, replication, RPO, backup,
  or data model normalization.
---

# PostgreSQL diseÃ±o y operaciones

## CuÃ¡ndo aplicar

Cualquier cambio de esquema, consulta lenta, estrategia de migraciÃ³n cero-downtime, backup/restore, o decisiones de modelado relacional.

## Modelado â€” reglas

- **Claves forÃ¡neas** con Ã­ndice en la columna hija salvo razÃ³n documentada.
- **Unicidad de negocio** expresada con `UNIQUE`/`EXCLUDE` cuando corresponda (no solo en app).
- **Soft delete**: columna `deleted_at` + Ã­ndices parciales para queries â€œactivasâ€.
- **Money**: `numeric` o enteros en menor unidad; evitar `float`.

## Migraciones â€” orden seguro

1. Expandir (aÃ±adir columnas nullable o con default seguro).
2. Backfill en batches si tabla grande (job controlado).
3. Contraer (hacer NOT NULL, quitar columnas viejas) solo tras doble escritura/compatibilidad.
4. **Nunca** bloquear tabla gigante con `ADD COLUMN` sin default en PG antiguo sin plan; verificar versiÃ³n.

## Ãndices

- Crear Ã­ndice **CONCURRENTLY** en producciÃ³n cuando el runbook lo permita.
- Ãndice compuesto: orden de columnas = selectividad y orden de filtros tÃ­picos.
- `EXPLAIN (ANALYZE, BUFFERS)` en staging con dataset representativo.

## Transacciones

- Mantener transacciones cortas; no llamar HTTP externo dentro de transacciÃ³n abierta.
- Nivel de aislamiento explÃ­cito solo si hay bug de fantasma/lectura sucia demostrado.

## Concurrencia

- `SELECT â€¦ FOR UPDATE` solo donde haya contienda real; timeout.
- Evitar deadlocks: orden fijo de bloqueo de tablas en transacciones multi-tabla.

## Backups y recuperaciÃ³n

- Definir **RPO/RTO** aunque sea supuesto documentado.
- Probar restore **antes** de confiar; checksums; retenciÃ³n alineada a compliance.

## Prisma â€” notas

- `schema.prisma` coherente con migraciones; no editar migraciones ya aplicadas en otros entornos.
- `@@index` en FKs faltantes es fuente comÃºn de regresiÃ³n de latencia.

## DefiniciÃ³n de hecho (DoD) datos

- [ ] MigraciÃ³n revisada SQL + impacto en locks.
- [ ] Ãndices justificados; sin Ã­ndices duplicados triviales.
- [ ] Plan de rollback o ventana dual documentado para cambios grandes.

## Referencia

Patrones de particiÃ³n, vacuum, mÃ©tricas: [reference.md](reference.md).

