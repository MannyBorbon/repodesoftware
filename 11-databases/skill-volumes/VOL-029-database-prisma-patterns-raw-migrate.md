# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-029-database-prisma-patterns-raw-migrate.md

---

# VOL-029 â€” Prisma: patrones, raw, migrate

**Skills:** `database-postgresql-design-ops`, `fullstack-next-prisma`

## Cliente singleton

- Evitar mÃºltiples instancias en serverless sin adaptador adecuado.

## Raw SQL

- Template tagged con parÃ¡metros; revisar en PR.

## Migrate

- No editar migraciones ya aplicadas en otros entornos.
- `prisma migrate diff` / backups antes de destructivo.

## Select

- Proyectar campos; no exponer columnas sensibles a capas superiores.

## Checklist

- [ ] `@@index` en nuevas FKs.
- [ ] Seeds sin secretos.

## Anti-patrones

- `include` profundo masivo en hot path sin necesidad.

## Cruce

- Vol **010**, **027**.

