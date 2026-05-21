# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-027-database-indices-explain-migraciones.md

---

# VOL-027 â€” Ãndices, EXPLAIN, migraciones seguras

**Skills:** `database-postgresql-design-ops`

## Ãndices

- FK siempre indexada salvo excepciÃ³n documentada.
- Ãndice parcial para queries `WHERE deleted_at IS NULL`.

## EXPLAIN

- `ANALYZE, BUFFERS` en staging con dataset realista.
- Seq scan inesperado â†’ estadÃ­sticas o Ã­ndice.

## Migraciones

- Expand â†’ backfill â†’ contract.
- `CONCURRENTLY` en prod para Ã­ndices grandes si runbook lo permite.

## Checklist

- [ ] SQL de migraciÃ³n revisado en PR.
- [ ] Riesgo de lock en tabla grande documentado.

## Anti-patrones

- AÃ±adir columna NOT NULL sin default en tabla enorme en versiÃ³n antigua de PG sin plan.

## Cruce

- Vol **028**, **029**.

