# Checklist: Database / Base de Datos

> Usar al crear o modificar schemas, queries, índices o migraciones.

---

## ✅ Schema Design

- [ ] Las tablas tienen nombres en snake_case plural (`users`, `order_items`)
- [ ] Las columnas tienen nombres descriptivos en snake_case (`user_id`, `created_at`, `is_active`)
- [ ] Hay columnas de auditoría en tablas importantes (`created_at`, `updated_at`, `deleted_at`)
- [ ] Los campos que deben ser únicos tienen constraint UNIQUE
- [ ] Los foreign keys tienen índices asociados (muchos ORMs no los crean automáticamente)
- [ ] Los campos NOT NULL tienen DEFAULT apropiado o son realmente requeridos
- [ ] Los tipos de datos son apropiados (`TIMESTAMPTZ` no `VARCHAR` para fechas, `NUMERIC` no `FLOAT` para dinero)
- [ ] Los IDs de entidades son UUIDs v4 (no integers secuenciales predecibles)

---

## ✅ Queries

- [ ] Todas las queries usan parámetros preparados — CERO concatenación de strings con input del usuario
- [ ] Las queries de lista tienen LIMIT (nunca `SELECT *` sin límite en producción)
- [ ] Los JOINs no producen productos cartesianos inesperados (verifica la cardinalidad)
- [ ] Las queries en loops están reemplazadas por JOINs o batch queries
- [ ] Las queries de lectura usan la réplica si está disponible (no la primary)
- [ ] Las queries complejas tienen comentarios explicando el propósito

---

## ✅ Índices

- [ ] Hay índices en todas las columnas usadas en WHERE frecuentemente
- [ ] Hay índices en todas las columnas usadas en JOIN (especialmente foreign keys)
- [ ] Los índices compuestos están en el orden correcto (columna de mayor selectividad primero)
- [ ] Los índices innecesarios han sido identificados y eliminados (ralentizan escrituras)
- [ ] Los índices en columnas de texto largo usan prefix index o full-text search
- [ ] `EXPLAIN ANALYZE` confirma que los índices se están usando

---

## ✅ Transacciones

- [ ] Las operaciones que deben ser atómicas están dentro de una transacción
- [ ] Las transacciones son lo más cortas posible (no hacer I/O externo dentro de una transacción)
- [ ] Los deadlocks son manejados con retry logic
- [ ] El nivel de aislamiento es el apropiado para el caso de uso (`READ COMMITTED` por defecto, `SERIALIZABLE` solo cuando necesario)
- [ ] Los locks pesimistas (`SELECT FOR UPDATE`) tienen timeouts configurados

---

## ✅ Migraciones

- [ ] La migración es backward compatible (el código anterior puede correr con el schema nuevo)
- [ ] Hay migración de rollback (`down`) además del `up`
- [ ] La migración fue probada en staging con un dump de datos similar a producción
- [ ] Las migraciones de tablas grandes se ejecutan en horario de bajo tráfico
- [ ] Los índices en tablas grandes se crean con `CONCURRENTLY` (no bloquea la tabla)
- [ ] Las columnas NOT NULL tienen DEFAULT o los datos existentes fueron migrados primero
- [ ] El tiempo estimado de ejecución de la migración es conocido

---

## ✅ Proceso de Migración Segura (Zero-Downtime)

```
Para renombrar una columna sin downtime:
  Paso 1: Agregar nueva columna (null permitido)
  Paso 2: Escribir en ambas columnas (código actualizado)
  Paso 3: Rellenar datos históricos (script batch)
  Paso 4: Leer de la nueva columna
  Paso 5: Eliminar la columna vieja (sprint siguiente, cuando todo estable)

Para agregar columna NOT NULL:
  Paso 1: Agregar columna nullable con DEFAULT
  Paso 2: Backfill datos existentes
  Paso 3: Agregar constraint NOT NULL (cuando todos los rows tienen valor)

Para eliminar una tabla/columna:
  Paso 1: Quitar referencias en código (deploy)
  Paso 2: Confirmar que nadie la usa (monitorear queries por 1 sprint)
  Paso 3: Eliminar en la BD (sprint siguiente)
```

---

## ✅ Datos Sensibles

- [ ] Los datos PII están identificados (email, nombre, teléfono, IP, etc.)
- [ ] Los datos altamente sensibles están cifrados (tarjetas, SSN, tokens)
- [ ] Las contraseñas están hasheadas (nunca en texto plano ni MD5)
- [ ] Hay política de retención definida (¿cuánto tiempo se guardan los logs, auditorías?)
- [ ] El acceso a la BD de producción está restringido (mínimo privilegio por rol)

---

## ✅ Backup y Recovery

- [ ] Los backups automáticos están habilitados y configurados
- [ ] El RTO (Recovery Time Objective) y RPO (Recovery Point Objective) son conocidos
- [ ] Se ha probado la restauración del backup (no solo que existe, sino que funciona)
- [ ] La BD tiene replicación para alta disponibilidad en producción

---

## ✅ Performance

- [ ] Las queries lentas (> 100ms) están identificadas con `pg_stat_statements` o equivalente
- [ ] El connection pool está dimensionado correctamente (no más de 10-20 conexiones por instancia de app)
- [ ] Las estadísticas de la BD están actualizadas (`ANALYZE` si hay queries con malos planes)
- [ ] El autovacuum está habilitado y configurado (PostgreSQL)
