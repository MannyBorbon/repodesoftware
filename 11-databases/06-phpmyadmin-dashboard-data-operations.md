# phpMyAdmin para Dashboards — Manual de Operación de Datos (Seguro y Avanzado)

> Objetivo: administrar datos y contenido para dashboards en entornos MySQL/phpMyAdmin (como hosting compartido) sin romper integridad ni performance.

---

## 1) Casos de uso válidos en phpMyAdmin

- Validar y corregir datos inconsistentes.
- Ejecutar consultas de diagnóstico (`SELECT`) para soporte.
- Crear índices y vistas para acelerar widgets de dashboard.
- Exportar/importar datasets para respaldo controlado.

No usar phpMyAdmin para:
- Cambios masivos directos sin backup.
- Borrados destructivos sin `WHERE`.
- “Hotfixes” sin trazabilidad en documento de cambios.

---

## 2) Protocolo seguro antes de tocar datos

1. Confirmar entorno correcto (staging/prod).
2. Generar backup (export SQL o snapshot hosting).
3. Definir query exacta y efecto esperado.
4. Probar primero en `SELECT`.
5. Ejecutar `UPDATE/DELETE` dentro de transacción si el motor lo permite.
6. Verificar filas afectadas.
7. Registrar cambio en historial operativo.

---

## 3) Snippet largo — patrón de corrección segura

```sql
-- 1) Diagnóstico previo
SELECT id, status, published_at
FROM posts
WHERE status = 'published'
  AND published_at IS NULL
LIMIT 200;

-- 2) Backup rápido lógico de subset (si aplica)
CREATE TABLE posts_backup_20260427 AS
SELECT *
FROM posts
WHERE status = 'published'
  AND published_at IS NULL;

-- 3) Corrección controlada
START TRANSACTION;

UPDATE posts
SET published_at = updated_at
WHERE status = 'published'
  AND published_at IS NULL;

-- 4) Verificación de impacto
SELECT ROW_COUNT() AS rows_updated;

SELECT COUNT(*) AS remaining_bad_rows
FROM posts
WHERE status = 'published'
  AND published_at IS NULL;

-- 5) Commit sólo si validación es correcta
COMMIT;
```

---

## 4) Optimización para dashboards en phpMyAdmin

### 4.1 Índices recomendados

Para dashboard editorial:
- `posts(status, updated_at)`
- `posts(author_id, status)`
- `posts(category_id, published_at)`

Para dashboard ecommerce:
- `orders(status, created_at)`
- `orders(user_id, created_at)`
- `order_items(product_id)`

### 4.2 Views para métricas

```sql
CREATE OR REPLACE VIEW dashboard_orders_daily AS
SELECT
  DATE(created_at) AS day,
  COUNT(*) AS total_orders,
  SUM(total_amount) AS revenue
FROM orders
GROUP BY DATE(created_at);
```

Ventajas:
- Reutilización de lógica.
- Menor riesgo de inconsistencias entre widgets.
- Simplifica endpoints backend.

---

## 5) Gestión de contenido desde phpMyAdmin

Buenas prácticas:
- Usar campos de auditoría: `updated_by`, `updated_at`.
- Evitar edición manual de HTML sin sanitización en app.
- Registrar cambios editoriales sensibles (status, slug, publish date).
- Mantener consistencia de estados (`draft`, `review`, `published`, `archived`).

---

## 6) Matriz síntoma -> causa -> fix

| Síntoma | Causa raíz | Fix exacto |
|---------|------------|------------|
| Widget tarda > 5s | sin índice en filtro principal | crear índice compuesto según `WHERE` y `ORDER BY` |
| KPI no cuadra con tabla | lógica distinta entre queries | centralizar en `VIEW` o query única en backend |
| Conteos inconsistentes | datos huérfanos por FKs ausentes | agregar FK + script de limpieza |
| Export CSV incompleto | timeout o límite de memoria | export por rangos (fecha/id) |

---

## 7) Seguridad y control de acceso en phpMyAdmin

- Crear usuario solo con permisos mínimos requeridos.
- No usar root para operación diaria.
- Restringir IP si el hosting lo permite.
- Rotar contraseñas y no compartir credenciales por chat.
- Exportar solo datos necesarios (principio de mínimo privilegio).

---

## 8) Checklist de intervención en producción

- [ ] backup realizado y verificado.
- [ ] query probada con `SELECT` previo.
- [ ] alcance de filas conocido.
- [ ] cambio ejecutado y validado.
- [ ] dashboard confirmado post-cambio.
- [ ] registro en `08-live-errors-and-fixes-registry.md` si fue incidente.

---

## 9) Integración con workflows de equipo

Después de cada cambio manual significativo:

1. Documentar qué se cambió y por qué.
2. Convertir fix manual en migración/script repetible cuando aplique.
3. Crear ticket de deuda técnica si el cambio fue workaround.
4. Agregar caso al catálogo de errores/fixes del repo.

---

## 10) Definition of Done (phpMyAdmin ops)

- [ ] Ningún cambio crítico sin backup.
- [ ] Sin operaciones destructivas no trazables.
- [ ] Performance de consultas críticas mejorada o estable.
- [ ] Evidencia de verificación post-cambio.
- [ ] Documentación operativa actualizada.
