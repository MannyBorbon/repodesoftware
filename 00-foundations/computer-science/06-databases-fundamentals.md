# Database Fundamentals / Fundamentos de Bases de Datos

## 📌 Reglas para IA / AI Rules
- NUNCA concatenes input del usuario en queries SQL — usa siempre parámetros o ORMs
- Toda operación que modifique múltiples tablas debe estar en una transacción
- Diseña el schema antes de escribir código — un schema malo es costosísimo de cambiar
- Indexa columnas usadas en WHERE, JOIN, y ORDER BY frecuentes

---

## 📖 SQL y Bases de Datos Relacionales

### ACID Properties (Propiedades ACID)
```
Atomicity    → Una transacción es todo o nada. Si falla, hace rollback completo.
Consistency  → La BD pasa de un estado válido a otro estado válido.
Isolation    → Transacciones concurrentes no se interfieren entre sí.
Durability   → Datos committed sobreviven fallas del sistema (escritos en disco).
```

### Normalización / Normalization
```
1NF (Primera Forma Normal):
  ├── Cada celda tiene un solo valor (sin arrays en celdas)
  ├── Cada fila es única (tiene primary key)
  └── Sin grupos repetitivos

2NF (Segunda Forma Normal):
  ├── Cumple 1NF
  └── Cada columna no-clave depende COMPLETAMENTE de la PK (no parcialmente)

3NF (Tercera Forma Normal):
  ├── Cumple 2NF
  └── Sin dependencias transitivas (col no-clave no depende de otra col no-clave)

BCNF (Boyce-Codd NF):
  └── Versión más estricta de 3NF

Denormalización intencional:
  → Aceptable para performance en queries de lectura intensiva (reporting, analytics)
  → Documentar por qué se viola la normalización
```

### Índices / Indexes
```
B-Tree Index:   Default, bueno para equality y range queries
Hash Index:     Solo equality, más rápido que B-Tree para eso
Full-Text:      Búsqueda de texto completo (LIKE '%word%' es slow, full-text es fast)
Composite:      Múltiples columnas — el orden importa (leftmost prefix rule)
Partial:        Indexa solo un subconjunto de filas

Cuándo indexar:
  ✅ WHERE clause frecuente en esa columna
  ✅ JOIN conditions
  ✅ ORDER BY frecuente
  ✅ Columnas con alta cardinalidad (muchos valores únicos)

Cuándo NO indexar:
  ❌ Tablas muy pequeñas
  ❌ Columnas con baja cardinalidad (ej: boolean, tipo con 3 valores)
  ❌ Columnas que se actualizan muy frecuentemente
```

### SQL — Operaciones Fundamentales
```sql
-- Transacción correcta con manejo de errores
BEGIN;
  UPDATE accounts SET balance = balance - 100 WHERE id = 1;
  UPDATE accounts SET balance = balance + 100 WHERE id = 2;
  -- Si algo falla aquí, el BEGIN garantiza que ambas actualizaciones se revierten
COMMIT;
-- En caso de error: ROLLBACK;

-- Query parametrizado (NUNCA concatenar strings)
-- MAL:  SELECT * FROM users WHERE email = '" + userInput + "'  ← SQL Injection
-- BIEN (PostgreSQL):
SELECT * FROM users WHERE email = $1;

-- Uso de índice - verificar con EXPLAIN ANALYZE
EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 123 AND status = 'pending';

-- Paginación eficiente con cursor (mejor que OFFSET para tablas grandes)
SELECT * FROM posts
WHERE created_at < $cursor
ORDER BY created_at DESC
LIMIT 20;
```

---

## 📖 NoSQL Databases

### Tipos de bases de datos NoSQL

| Tipo | Ejemplo | Modelo | Caso de uso ideal |
|------|---------|--------|-------------------|
| Document | MongoDB, Firestore | JSON documents | Datos jerárquicos, esquema flexible |
| Key-Value | Redis, DynamoDB | key → value | Caché, sesiones, counters |
| Column-Family | Cassandra, HBase | Columnas agrupadas | Writes masivos, series temporales |
| Graph | Neo4j, Amazon Neptune | Nodos y aristas | Relaciones complejas, redes sociales |
| Time-Series | InfluxDB, TimescaleDB | Timestamps | Métricas, IoT, logs |

### CAP Theorem / Teorema CAP
```
Un sistema distribuido solo puede garantizar 2 de 3:
  C — Consistency    → todos los nodos ven los mismos datos al mismo tiempo
  A — Availability   → el sistema siempre responde (puede ser desactualizado)
  P — Partition Tol. → funciona aunque haya fallos de red entre nodos

En la práctica, P es obligatorio en sistemas distribuidos.
Entonces la elección real es: CP vs AP.

CP (Consistency over Availability): MongoDB, HBase, Zookeeper
AP (Availability over Consistency): Cassandra, DynamoDB, CouchDB
```

### Eventual Consistency / Consistencia Eventual
- Los datos se sincronizan eventualmente entre todos los nodos
- Puede haber ventanas de inconsistencia
- Aceptable para: likes, views, inventarios aproximados
- NO aceptable para: transacciones financieras, autenticación, inventarios críticos

---

## ✅ Buenas Prácticas / Best Practices

1. **Diseña para las queries, no solo para el modelo**: en NoSQL especialmente
2. **Usa transacciones** para operaciones multi-tabla que deben ser atómicas
3. **Nunca `SELECT *` en producción** — especifica columnas, evita sobrecarga
4. **Monitorea slow queries** — todo sistema de BD debe tener log de queries lentas
5. **Backups automáticos** — y prueba la restauración regularmente
6. **Separa read replicas de write primary** en sistemas de alto tráfico
7. **Usa connection pooling** — no abras una conexión por request

### Connection Pool (Node.js / PostgreSQL)
```javascript
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT ?? '5432'),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20,                 // máximo de conexiones en el pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export async function query(text: string, params?: unknown[]) {
  const client = await pool.connect();
  try {
    return await client.query(text, params);
  } finally {
    client.release(); // SIEMPRE liberar la conexión al pool
  }
}
```

---

## ❌ Anti-Patrones / Anti-Patterns

- 🔴 **SQL Injection** — nunca concatenes input del usuario en queries
- 🔴 **N+1 Query Problem** — una query por cada item en una lista; usa JOINs o batch loading
- 🔴 **Sin transacciones para operaciones relacionadas** — puede dejar BD en estado inconsistente
- 🔴 **`SELECT *` en producción** — trae datos innecesarios, rompe cuando cambia el schema
- 🟠 **Sin índices en columnas de búsqueda frecuente** — full table scan en cada query
- 🟠 **Guardar passwords en texto plano** — siempre hashear con bcrypt/Argon2
- 🟠 **Sin connection pooling** — crear una conexión por request agota recursos del servidor
- 🟡 **Almacenar datos en JSON blobs cuando deberían ser columnas** — pierde las ventajas relacionales

---

## 📚 Referencias / References
- [Use The Index, Luke — guía de índices SQL](https://use-the-index-luke.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [MongoDB University (gratis)](https://university.mongodb.com/)
- [Designing Data-Intensive Applications — Martin Kleppmann](https://dataintensive.net/)
- [Database Internals — Alex Petrov](https://www.databass.dev/)
