# Database Design Patterns / Patrones de Diseño de BD

## 📌 Reglas para IA / AI Rules
- **Soft delete sobre hard delete** — `deleted_at` preserva historial y evita problemas con foreign keys
- **Audit tables para datos críticos** — finanzas, salud, legal requieren trazabilidad de quién cambió qué y cuándo
- **Multi-tenancy desde el día 1** — es difícil agregar después; decidir la estrategia al inicio del proyecto
- **Optimistic locking para concurrencia** — `version` o `updated_at` previene lost updates en recursos compartidos

---

## 📖 Patrones de Auditoría

```sql
-- Columnas de auditoría básicas en toda tabla importante
CREATE TABLE orders (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- ... campos del negocio ...
    
    -- Auditoría estándar
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by  UUID REFERENCES users(id),
    updated_by  UUID REFERENCES users(id),
    
    -- Soft delete
    deleted_at  TIMESTAMPTZ,
    deleted_by  UUID REFERENCES users(id),
    
    -- Optimistic locking
    version     INTEGER NOT NULL DEFAULT 1
);

-- Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    NEW.version = OLD.version + 1;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Vista para queries que excluyen eliminados
CREATE VIEW active_orders AS
    SELECT * FROM orders WHERE deleted_at IS NULL;

-- Tabla de historial completo de cambios (para auditoría estricta)
CREATE TABLE orders_history (
    history_id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id    UUID NOT NULL,           -- referencia sin FK (el order puede estar eliminado)
    operation   VARCHAR(10) NOT NULL,    -- INSERT, UPDATE, DELETE
    changed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    changed_by  UUID,
    old_data    JSONB,                   -- estado anterior
    new_data    JSONB                    -- estado nuevo
);

-- Trigger para registrar historial
CREATE OR REPLACE FUNCTION record_order_history()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO orders_history (order_id, operation, changed_by, old_data, new_data)
    VALUES (
        COALESCE(NEW.id, OLD.id),
        TG_OP,
        COALESCE(NEW.updated_by, OLD.updated_by),
        CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE to_jsonb(OLD) END,
        CASE WHEN TG_OP = 'DELETE' THEN NULL ELSE to_jsonb(NEW) END
    );
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER orders_history
    AFTER INSERT OR UPDATE OR DELETE ON orders
    FOR EACH ROW EXECUTE FUNCTION record_order_history();
```

---

## 📖 Multi-Tenancy Strategies

```sql
-- ESTRATEGIA 1: Columna tenant_id en todas las tablas
-- Más simple, 1 BD, comparte recursos entre tenants
CREATE TABLE users (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id   UUID NOT NULL REFERENCES tenants(id),
    email       VARCHAR(254) NOT NULL,
    -- ... 
    UNIQUE (tenant_id, email)  -- email único por tenant, no global
);

-- CRÍTICO: índice en tenant_id en CADA tabla
CREATE INDEX idx_users_tenant ON users(tenant_id);
CREATE INDEX idx_orders_tenant ON orders(tenant_id);

-- Row-Level Security (RLS) en PostgreSQL para isolation a nivel de BD
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON users
    USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

-- En la aplicación, establecer el tenant antes de cada query
async function runWithTenant<T>(tenantId: string, fn: () => Promise<T>): Promise<T> {
    return db.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT set_config('app.current_tenant_id', ${tenantId}, true)`;
        return fn();
    });
}

-- ESTRATEGIA 2: Schema separado por tenant (mejor isolation, más overhead)
-- Para SaaS con clientes grandes o requisitos regulatorios
CREATE SCHEMA tenant_acme;
CREATE TABLE tenant_acme.users (...);  -- schema propio por tenant

-- ESTRATEGIA 3: BD separada por tenant (máximo isolation, máximo costo)
-- Solo para enterprise con requisitos estrictos de compliance
```

---

## 📖 Optimistic Locking (Concurrencia sin locks)

```typescript
// Prevenir "lost update" cuando dos usuarios editan el mismo registro
async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  expectedVersion: number
): Promise<Order> {
  // UPDATE solo si la versión coincide con lo que el cliente vio
  const result = await db.$executeRaw`
    UPDATE orders
    SET status = ${newStatus}, version = version + 1, updated_at = NOW()
    WHERE id = ${orderId}::uuid
      AND version = ${expectedVersion}     -- Optimistic lock
      AND deleted_at IS NULL
    RETURNING *
  `;
  
  if (result.length === 0) {
    // 0 filas afectadas → alguien más actualizó mientras tanto
    const current = await orderRepo.findById(orderId);
    if (!current) throw new NotFoundError('Order', orderId);
    
    throw new ConflictError(
      `Order was modified by another process. Current version: ${current.version}, expected: ${expectedVersion}`
    );
  }
  
  return result[0];
}

// En el cliente: incluir la versión en el request
// PATCH /orders/:id { status: "completed", version: 5 }
// Si alguien más lo modificó mientras el usuario tenía la pantalla abierta → 409 Conflict
```

---

## 📖 Time-Series Data Patterns

```sql
-- Hypertable con TimescaleDB (extensión de PostgreSQL para time-series)
CREATE EXTENSION IF NOT EXISTS timescaledb;

CREATE TABLE metrics (
    time        TIMESTAMPTZ NOT NULL,
    device_id   VARCHAR(50) NOT NULL,
    metric_name VARCHAR(50) NOT NULL,
    value       DOUBLE PRECISION,
    tags        JSONB
);

-- Convertir a hypertable (automáticamente particionada por tiempo)
SELECT create_hypertable('metrics', 'time', chunk_time_interval => INTERVAL '1 day');

-- Índice compuesto time + device para queries por dispositivo
CREATE INDEX idx_metrics_device_time ON metrics(device_id, time DESC);

-- Continuous Aggregates (materialized views que se actualizan automáticamente)
CREATE MATERIALIZED VIEW metrics_hourly
WITH (timescaledb.continuous) AS
SELECT
    time_bucket('1 hour', time) AS bucket,
    device_id,
    metric_name,
    AVG(value) AS avg_value,
    MAX(value) AS max_value,
    MIN(value) AS min_value,
    COUNT(*) AS sample_count
FROM metrics
GROUP BY bucket, device_id, metric_name;

-- Retention policy (eliminar datos > 90 días automáticamente)
SELECT add_retention_policy('metrics', INTERVAL '90 days');

-- Query eficiente (rango de tiempo + device + metric)
SELECT bucket, avg_value, max_value
FROM metrics_hourly
WHERE device_id = 'sensor_001'
  AND metric_name = 'temperature'
  AND bucket > NOW() - INTERVAL '7 days'
ORDER BY bucket DESC;
```

---

## 📖 Outbox Pattern (Reliable Event Publishing)

```sql
-- Garantizar que los eventos se publiquen exactamente una vez
-- Incluso si la aplicación falla entre el commit de la BD y el publish del evento

CREATE TABLE outbox_events (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    aggregate_type  VARCHAR(100) NOT NULL,  -- 'order', 'user', etc.
    aggregate_id    UUID NOT NULL,
    event_type      VARCHAR(100) NOT NULL,  -- 'OrderCreated', 'PaymentProcessed'
    payload         JSONB NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    processed_at    TIMESTAMPTZ,
    error           TEXT
);

-- Trigger: publicar evento en la misma transacción que el dato
-- En aplicación:
BEGIN;
    INSERT INTO orders (...) VALUES (...);
    
    INSERT INTO outbox_events (aggregate_type, aggregate_id, event_type, payload)
    VALUES ('order', $order_id, 'OrderCreated', $payload);
COMMIT;

-- Poller separado: leer y publicar eventos pendientes
SELECT * FROM outbox_events
WHERE processed_at IS NULL
ORDER BY created_at
LIMIT 100
FOR UPDATE SKIP LOCKED;  -- Para workers en paralelo

-- Marcar como procesado
UPDATE outbox_events
SET processed_at = NOW()
WHERE id = $id;
```

---

## 📚 Referencias / References
- [Database Design Patterns — Martin Fowler](https://martinfowler.com/eaaCatalog/)
- [TimescaleDB Documentation](https://docs.timescale.com/)
- [Row-Level Security in PostgreSQL](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [The Outbox Pattern](https://microservices.io/patterns/data/transactional-outbox.html)
