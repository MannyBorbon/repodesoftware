# PostgreSQL — Advanced Patterns

## 📌 Reglas para IA / AI Rules
- **EXPLAIN ANALYZE antes de optimizar** — mide el plan real, no asumas dónde está el bottleneck
- **Índices CONCURRENTLY en producción** — no bloquea la tabla mientras se construye
- **VACUUM y autovacuum son críticos** — sin ellos, table bloat degrada el rendimiento
- **Usa connection pooling** (PgBouncer, Prisma pool) — PostgreSQL es costoso en conexiones directas

---

## 📖 EXPLAIN ANALYZE — Leer el Plan de Ejecución

```sql
EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)
SELECT u.id, u.name, COUNT(o.id) as order_count, SUM(o.total) as total_spent
FROM users u
JOIN orders o ON o.user_id = u.id
WHERE u.created_at > NOW() - INTERVAL '30 days'
  AND o.status = 'completed'
GROUP BY u.id, u.name
ORDER BY total_spent DESC
LIMIT 100;

-- Interpretar el output:
-- Seq Scan: escaneo secuencial (malo en tablas grandes) → falta índice
-- Index Scan: usa índice (bueno)
-- Index Only Scan: solo lee el índice, no el heap (muy bueno)
-- Bitmap Heap Scan: combina múltiples índices (bueno)
-- Hash Join: JOIN con hash table (bueno para tablas grandes)
-- Nested Loop: para tablas pequeñas o con muy selectivos índices
-- Merge Join: bueno cuando ambos inputs ya están ordenados

-- Señales de alarma:
-- "rows=1000 width=100" pero "actual rows=100000" → estadísticas desactualizadas → ANALYZE
-- "cost=0.00..99999.00" pero "actual time=50000ms" → query real muy costosa
-- "buffers: shared hit=0 read=10000" → todo vino del disco (no del caché) → I/O bound
```

---

## 📖 Índices Avanzados

```sql
-- Índice parcial: solo indexa filas que cumplen una condición
-- Mucho más pequeño y rápido que indexar toda la tabla
CREATE INDEX idx_orders_pending ON orders(created_at DESC)
WHERE status = 'pending';
-- Solo 5% de filas → índice 20x más pequeño

-- Índice compuesto con orden correcto
-- La columna de mayor selectividad va primero
CREATE INDEX idx_orders_user_status_date ON orders(user_id, status, created_at DESC);
-- Sirve para:
--   WHERE user_id = $1
--   WHERE user_id = $1 AND status = $2
--   WHERE user_id = $1 AND status = $2 ORDER BY created_at DESC
-- NO sirve para solo: WHERE status = $1

-- Índice en expresión
CREATE INDEX idx_users_email_lower ON users(LOWER(email));
-- Para búsquedas case-insensitive: WHERE LOWER(email) = LOWER($1)

-- Índice GIN para arrays y JSONB
CREATE INDEX idx_products_tags ON products USING GIN(tags);
-- Para queries: WHERE tags @> ARRAY['electronics']

CREATE INDEX idx_users_metadata ON users USING GIN(metadata jsonb_path_ops);
-- Para queries: WHERE metadata @> '{"plan": "pro"}'

-- Índice de texto completo
CREATE INDEX idx_articles_search ON articles USING GIN(
    to_tsvector('english', title || ' ' || content)
);
-- Para queries: WHERE to_tsvector(...) @@ plainto_tsquery('search terms')

-- BRIN (Block Range Index): para datos correlacionados con su posición física
-- Ideal para timestamps en append-only tables (logs, time-series)
CREATE INDEX idx_logs_created_at ON logs USING BRIN(created_at);
-- 1000x más pequeño que B-tree, útil para tablas con millones de filas

-- Crear sin bloquear la tabla (IMPORTANTE en producción)
CREATE INDEX CONCURRENTLY idx_orders_user_id ON orders(user_id);
```

---

## 📖 Consultas Avanzadas

### CTEs y Window Functions
```sql
-- Window Functions: cálculos sin reducir el número de filas (sin GROUP BY)
SELECT
    user_id,
    order_id,
    total,
    -- Rank dentro de cada usuario
    RANK() OVER (PARTITION BY user_id ORDER BY total DESC) as rank_for_user,
    -- Total acumulado por usuario
    SUM(total) OVER (PARTITION BY user_id ORDER BY created_at) as running_total,
    -- Comparar con la orden anterior del mismo usuario
    LAG(total, 1) OVER (PARTITION BY user_id ORDER BY created_at) as prev_order_total,
    -- Media móvil de 7 días
    AVG(total) OVER (
        PARTITION BY user_id
        ORDER BY created_at
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ) as rolling_7day_avg
FROM orders;

-- CTE recursivo para jerarquías
WITH RECURSIVE category_tree AS (
    -- Base case: categorías raíz
    SELECT id, name, parent_id, 0 AS depth, name::TEXT AS path
    FROM categories WHERE parent_id IS NULL
    
    UNION ALL
    
    -- Caso recursivo: hijos
    SELECT c.id, c.name, c.parent_id, ct.depth + 1, ct.path || ' > ' || c.name
    FROM categories c
    JOIN category_tree ct ON c.parent_id = ct.id
)
SELECT * FROM category_tree ORDER BY path;

-- Upsert con ON CONFLICT
INSERT INTO user_stats (user_id, date, order_count, total_spent)
VALUES ($1, $2, $3, $4)
ON CONFLICT (user_id, date)
DO UPDATE SET
    order_count = user_stats.order_count + EXCLUDED.order_count,
    total_spent = user_stats.total_spent + EXCLUDED.total_spent,
    updated_at = NOW();
```

### JSONB — Consultas y Manipulación
```sql
-- Crear tabla con JSONB
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insertar datos
INSERT INTO events (type, payload) VALUES
    ('order.created', '{"order_id": "123", "user_id": "456", "total": 99.99, "items": [{"sku": "A1", "qty": 2}]}');

-- Consultar JSONB
SELECT
    id,
    payload->>'order_id' AS order_id,          -- extrae como text
    (payload->>'total')::NUMERIC AS total,      -- extrae y convierte
    payload->'items'->0->>'sku' AS first_item,  -- navega arrays
    jsonb_array_length(payload->'items') AS item_count
FROM events
WHERE type = 'order.created'
  AND payload @> '{"user_id": "456"}'          -- contains operator
  AND (payload->>'total')::NUMERIC > 50;

-- Actualizar JSONB
UPDATE events
SET payload = jsonb_set(payload, '{status}', '"completed"')
WHERE id = $1;

-- Eliminar campo
UPDATE events
SET payload = payload - 'temp_data'
WHERE created_at < NOW() - INTERVAL '7 days';
```

---

## 📖 Particionado de Tablas

```sql
-- Particionado por rango (ideal para datos de tiempo)
CREATE TABLE events (
    id UUID NOT NULL,
    type VARCHAR(100) NOT NULL,
    payload JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
) PARTITION BY RANGE (created_at);

-- Crear particiones por mes
CREATE TABLE events_2024_01 PARTITION OF events
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');
CREATE TABLE events_2024_02 PARTITION OF events
    FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');

-- Automatizar con pg_partman
-- Crear índices en cada partición (se aplican a toda la tabla)
CREATE INDEX ON events(created_at, type);  -- Se replica en cada partición

-- Query routing automático: PostgreSQL solo escanea las particiones relevantes
SELECT * FROM events
WHERE created_at BETWEEN '2024-01-15' AND '2024-01-20';
-- Solo escanea events_2024_01, no el resto

-- Eliminar datos antiguos: simplemente DROP la partición (instantáneo vs DELETE lento)
DROP TABLE events_2023_01;  -- Elimina millones de filas en milisegundos
```

---

## 📖 Optimización de Performance

```sql
-- Configuración básica de postgresql.conf para producción
-- (ajustar según RAM disponible, ejemplo para 16GB RAM)

shared_buffers = 4GB                 -- 25% de RAM
effective_cache_size = 12GB          -- 75% de RAM
work_mem = 256MB                     -- RAM por operación de sort/hash (CUIDADO: multiplica por conexiones)
maintenance_work_mem = 1GB           -- Para VACUUM, CREATE INDEX
max_connections = 100                -- Usar PgBouncer para más conexiones
wal_buffers = 64MB
synchronous_commit = on              -- 'off' para escrituras menos críticas (más rápido)
checkpoint_completion_target = 0.9
random_page_cost = 1.1               -- Para SSD (default 4.0 es para HDD)
effective_io_concurrency = 200       -- Para SSD

-- Monitorear queries lentas
shared_preload_libraries = 'pg_stat_statements'
pg_stat_statements.max = 10000
pg_stat_statements.track = all
log_min_duration_statement = 1000   -- Log queries > 1 segundo
```

---

## 📚 Referencias / References
- [PostgreSQL Documentation](https://www.postgresql.org/docs/current/)
- [Use The Index, Luke!](https://use-the-index-luke.com/)
- [pganalyze — Performance Insights](https://pganalyze.com/)
- [pg_partman — Partition Management](https://github.com/pgpartman/pg_partman)
- [Citus Data — PostgreSQL Scaling](https://www.citusdata.com/)
