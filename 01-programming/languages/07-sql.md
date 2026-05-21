# SQL

## 📌 Reglas para IA / AI Rules
- **NUNCA concatenes input del usuario en SQL** — usa siempre parámetros (`$1`, `?`, `@param`)
- Toda modificación de múltiples tablas debe estar en una **transacción**
- Usa **EXPLAIN ANALYZE** para verificar que se usan índices antes de hacer deployment
- **Nunca `SELECT *` en producción** — especifica siempre las columnas necesarias

---

## 📖 DDL — Diseño de Tablas

```sql
-- ✅ Tabla bien diseñada
CREATE TABLE users (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    email       VARCHAR(255) NOT NULL UNIQUE,
    name        VARCHAR(100) NOT NULL,
    role        VARCHAR(50)  NOT NULL DEFAULT 'user'
                             CHECK (role IN ('admin', 'user', 'guest')),
    is_active   BOOLEAN      NOT NULL DEFAULT true,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    deleted_at  TIMESTAMPTZ  -- soft delete: null = no eliminado

    CONSTRAINT users_email_format CHECK (email ~* '^[^@]+@[^@]+\.[^@]+$')
);

-- Índices para queries frecuentes
CREATE INDEX idx_users_email     ON users (email);
CREATE INDEX idx_users_role      ON users (role) WHERE is_active = true;
CREATE INDEX idx_users_created   ON users (created_at DESC);

-- Trigger para auto-actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

---

## 📖 DML — Consultas Correctas

### SELECT — Siempre específico
```sql
-- ❌ Nunca en producción
SELECT * FROM users;

-- ✅ Columnas específicas
SELECT id, name, email, role, created_at
FROM users
WHERE is_active = true
  AND deleted_at IS NULL
ORDER BY created_at DESC
LIMIT 20 OFFSET 0;

-- ✅ Paginación con cursor (más eficiente que OFFSET para tablas grandes)
SELECT id, name, email, created_at
FROM users
WHERE is_active = true
  AND created_at < $1    -- cursor: timestamp del último elemento de la página anterior
ORDER BY created_at DESC
LIMIT 20;
```

### JOINs correctos
```sql
-- ✅ JOIN explícito (más legible que CROSS JOIN implícito)
SELECT
    o.id        AS order_id,
    u.name      AS user_name,
    u.email     AS user_email,
    o.total,
    o.status,
    o.created_at
FROM orders o
INNER JOIN users u ON u.id = o.user_id
WHERE o.status = 'completed'
  AND o.created_at >= NOW() - INTERVAL '30 days'
ORDER BY o.created_at DESC;

-- ✅ LEFT JOIN para datos opcionales
SELECT
    u.id,
    u.name,
    COUNT(o.id)  AS total_orders,
    COALESCE(SUM(o.total), 0) AS lifetime_value
FROM users u
LEFT JOIN orders o ON o.user_id = u.id AND o.status = 'completed'
WHERE u.is_active = true
GROUP BY u.id, u.name
HAVING COUNT(o.id) > 5
ORDER BY lifetime_value DESC;
```

### Transacciones
```sql
-- ✅ Operaciones relacionadas en una sola transacción
BEGIN;

INSERT INTO orders (id, user_id, total, status)
VALUES ($1, $2, $3, 'pending');

INSERT INTO order_items (order_id, product_id, quantity, unit_price)
SELECT $1, unnest($4::uuid[]), unnest($5::int[]), unnest($6::decimal[]);

UPDATE inventory
SET available_quantity = available_quantity - quantity
FROM order_items
WHERE inventory.product_id = order_items.product_id
  AND order_items.order_id = $1;

COMMIT;
-- En caso de error en cualquier línea: ROLLBACK automático
```

---

## 📖 Queries de Optimización

```sql
-- ✅ EXPLAIN ANALYZE — verificar uso de índices
EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)
SELECT id, name FROM users WHERE email = 'alice@example.com';

-- Salida ideal: "Index Scan using idx_users_email"
-- Señal de problema: "Seq Scan" en tablas grandes

-- ✅ CTEs (Common Table Expressions) para legibilidad
WITH active_users AS (
    SELECT id, name, email
    FROM users
    WHERE is_active = true AND deleted_at IS NULL
),
user_stats AS (
    SELECT user_id, COUNT(*) AS order_count, SUM(total) AS total_spent
    FROM orders
    WHERE status = 'completed'
    GROUP BY user_id
)
SELECT
    u.name,
    u.email,
    COALESCE(s.order_count, 0) AS orders,
    COALESCE(s.total_spent, 0) AS spent
FROM active_users u
LEFT JOIN user_stats s ON s.user_id = u.id
ORDER BY spent DESC;

-- ✅ Window Functions
SELECT
    id,
    user_id,
    total,
    SUM(total) OVER (PARTITION BY user_id ORDER BY created_at) AS running_total,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS order_rank
FROM orders
WHERE status = 'completed';
```

---

## 📖 Seguridad SQL

```sql
-- ❌ SQL INJECTION — NUNCA hacer esto en el backend
-- query = "SELECT * FROM users WHERE email = '" + userInput + "'"
-- Input malicioso: ' OR '1'='1 → acceso a todos los usuarios

-- ✅ Parameterized queries (PostgreSQL)
SELECT id, name FROM users WHERE email = $1;

-- ✅ Node.js con pg
const result = await pool.query(
    'SELECT id, name FROM users WHERE email = $1',
    [userEmail]
);

-- ✅ Python con psycopg2
cursor.execute("SELECT id, name FROM users WHERE email = %s", (user_email,))
```

---

## ❌ Anti-Patrones SQL

- 🔴 **SQL concatenado con input del usuario** — inyección SQL
- 🔴 **Sin transacciones en operaciones multi-tabla** — datos inconsistentes
- 🔴 **`SELECT *`** en queries de producción
- 🔴 **Sin LIMIT en queries de listado** — puede traer millones de filas
- 🟠 **N+1 queries** — hacer una query por cada elemento de una lista
- 🟠 **Sin índices en columnas de filtrado frecuente** — full table scan
- 🟠 **`NOT IN` con subquery** — usa `NOT EXISTS` que es más eficiente
- 🟡 **OFFSET grande para paginación** — lento en tablas grandes; usa cursor-based pagination

---

## 📚 Referencias / References
- [Use The Index, Luke — SQL indexing guide](https://use-the-index-luke.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [SQL Style Guide — Simon Holywell](https://www.sqlstyle.guide/)
- [Mode SQL Tutorial](https://mode.com/sql-tutorial/)
