# Runbook 01 — API 500 Spike

## Sintoma

Incremento brusco de respuestas 500 en una o varias rutas.

## Impacto

- usuarios no pueden completar acciones
- riesgo de perdida de transacciones
- degradacion de confianza y conversion

---

## Diagnostico rapido (5-10 min)

1. Confirmar alcance:
   - rutas afectadas
   - porcentaje de error
   - ventana temporal
2. Revisar deploy reciente:
   - commit/tag/version
   - migraciones ejecutadas
3. Revisar dependencias externas:
   - DB
   - proveedor de pagos/email/storage
4. Revisar logs con `requestId`:
   - error code interno
   - stack interno (solo observabilidad)

---

## Mitigacion inmediata

Segun severidad:

1. Rollback de version (si el error coincide con ultimo deploy)
2. Feature flag OFF en flujo afectado
3. Degradacion controlada:
   - modo solo lectura
   - ocultar accion no disponible
4. Aumentar timeouts/retries solo para operaciones idempotentes

---

## Fix estructural

1. Definir causa raiz concreta (no sintoma)
2. Aplicar fix minimo verificable
3. Agregar prueba de regresion
4. Validar integracion con DB y terceros

---

## Verificacion

- Error rate vuelve a baseline
- Rutas criticas responden 2xx/4xx esperados
- No hay incremento anomalo de latencia
- Pruebas de smoke en flujo de negocio principal

---

## Prevencion

- Alertas por umbral de 500 + runbook enlazado
- Contract de error consistente (`error.code`)
- Checklist pre-deploy (migraciones y env vars)
- Cobertura de tests para escenario fallado

---

## Rollback

Pasos sugeridos:
1. Revertir release a version estable anterior
2. Confirmar compatibilidad de esquema (si hubo migracion)
3. Monitorear 15-30 min post-rollback
4. Documentar incidente y acciones

---

## Evidencia minima a registrar

- timestamp inicio/fin
- rutas impactadas
- error codes mas frecuentes
- version desplegada y version rollback
- PR del fix

