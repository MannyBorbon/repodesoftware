# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\database-postgresql-design-ops\reference.md

---

# PostgreSQL â€” referencia extendida

## Queries lentas â€” checklist

- [ ] `EXPLAIN` muestra seq scan inesperado â†’ Â¿estadÃ­sticas? `ANALYZE`
- [ ] FunciÃ³n en columna WHERE â†’ indexar expresiÃ³n o reformular
- [ ] Offset profundo â†’ cursor keyset

## Particionamiento

- Solo cuando tamaÃ±o y retenciÃ³n lo exijan; particionar por tiempo es comÃºn en logs/eventos.

## Extensions comunes

- `citext` email case-insensitive con trade-offs.
- `pg_trgm` para bÃºsqueda aproximada con lÃ­mites de performance.

## Conexiones y pool

- PgBouncer/Neon/serverless: modo transaction vs session y prepared statements (compatibilidad Prisma).

## Anti-patrones

- JSONB como dumping ground sin Ã­ndice GIN acotado.
- Triggers opacos que esconden reglas de negocio sin tests.

## Restore drill (runbook)

1. Crear instancia limpia.
2. Restaurar backup mÃ¡s reciente.
3. Verificar conteos checksum de tablas crÃ­ticas.
4. Documentar tiempo total (RTO real).

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

