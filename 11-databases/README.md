# 11 — Databases Deep Dive / Bases de Datos en Profundidad

## Archivos en esta sección

| Archivo | Contenido |
|---------|-----------|
| [01-postgresql.md](./01-postgresql.md) | PostgreSQL avanzado: índices, EXPLAIN, particionado, extensiones |
| [02-redis-patterns.md](./02-redis-patterns.md) | Redis: estructuras, patterns, pub/sub, streams, Lua scripts |
| [03-mongodb.md](./03-mongodb.md) | MongoDB: schema design, aggregation pipeline, índices, transactions |
| [04-elasticsearch.md](./04-elasticsearch.md) | Elasticsearch: full-text search, mappings, aggregations, relevance |
| [05-database-design.md](./05-database-design.md) | Diseño de esquemas: normalización, multi-tenancy, time-series, audit |
| [06-phpmyadmin-dashboard-data-operations.md](./06-phpmyadmin-dashboard-data-operations.md) | Manual operativo avanzado para datos de dashboard con phpMyAdmin (seguridad, performance, fixes, trazabilidad) |

## Regla maestra de IA

> **La base de datos es el estado del sistema — protégela sobre todo.** Nunca ejecutes migraciones destructivas sin backup. Nunca hagas queries sin LIMIT en producción. Nunca almacenes contraseñas en texto plano. La mayoría de los problemas de rendimiento son problemas de queries o índices, no del hardware.
