# Checklist: Deployment / Despliegue

> Usar antes de hacer deploy a staging y OBLIGATORIAMENTE antes de producción.

---

## ✅ Pre-Deploy: Código

- [ ] CI/CD pipeline pasa completamente (todos los checks en verde)
- [ ] Tests unitarios y de integración pasan
- [ ] Sin vulnerabilidades HIGH/CRITICAL en `npm audit` o equivalente
- [ ] El PR/MR fue revisado y aprobado por al menos un reviewer
- [ ] No hay conflictos con la rama de destino
- [ ] El CHANGELOG o release notes están actualizados

---

## ✅ Pre-Deploy: Configuración

- [ ] Las variables de entorno de producción están configuradas correctamente
- [ ] Los secretos están en el vault/secrets manager (no en archivos de config)
- [ ] Las URLs de servicios externos apuntan a producción (no staging/test)
- [ ] Los feature flags están configurados para el nuevo deploy
- [ ] El connection pool de la BD está dimensionado para la carga esperada

---

## ✅ Pre-Deploy: Base de Datos

- [ ] Las migraciones de BD fueron probadas en staging con datos similares a producción
- [ ] Las migraciones son backward compatible (el código anterior puede correr con el schema nuevo)
- [ ] Si hay migraciones destructivas (DROP), hay un plan de rollback
- [ ] El backup de la BD es reciente (< 24h) antes del deploy
- [ ] Las migraciones se ejecutan ANTES de desplegar el nuevo código (no después)

---

## ✅ Deploy: Estrategia

- [ ] Se usa rolling deploy o blue/green (no downtime deploy en producción)
- [ ] El health check endpoint funciona correctamente (`/health` retorna 200)
- [ ] El readiness check está configurado (el load balancer solo envía tráfico cuando el servicio está listo)
- [ ] El deploy se hace en horario de bajo tráfico si es arriesgado
- [ ] Hay un runbook de rollback disponible y probado

---

## ✅ Post-Deploy: Verificación Inmediata (primeros 15 minutos)

- [ ] El error rate no superó el baseline (< 0.1% errors 5xx)
- [ ] La latencia P95 está dentro de los parámetros normales
- [ ] Los logs no muestran errores inesperados
- [ ] Los health checks del orquestador (K8s/ECS) están en verde
- [ ] Las métricas de negocio clave están en rango normal (órdenes por minuto, logins, etc.)
- [ ] El equipo de on-call está monitoreando activamente los primeros 30 minutos

---

## ✅ Post-Deploy: Verificación Funcional

- [ ] Los happy paths críticos funcionan (login, checkout, feature principal)
- [ ] Los nuevos endpoints están respondiendo correctamente
- [ ] Los cambios de UI se ven correctamente en los browsers principales
- [ ] Las integraciones externas (pagos, email, etc.) funcionan

---

## ✅ Rollback — Cuándo y Cómo

```
Hacer rollback INMEDIATAMENTE si:
  → Error rate > 1% por más de 5 minutos
  → P95 latency > 3x el baseline
  → Funcionalidad crítica (pagos, login) no funciona
  → Data corruption detectada

Procedimiento de rollback:
  1. Notificar al equipo y stakeholders
  2. Revertir el deploy (rollback a la versión anterior)
  3. Verificar que los health checks vuelven a verde
  4. Si hay migraciones de BD: evaluar si son reversibles (generalmente NO en producción)
  5. Documentar la decisión y crear ticket para post-mortem

Si la migración NO es reversible:
  → El código anterior debe ser compatible con el schema nuevo
  → Es por eso que las migraciones DEBEN ser backward compatible
```

---

## ✅ Feature Flags — Deploy Seguro

```
Para features de alto riesgo, usar feature flags:

[ ] La feature está detrás de un flag (OFF por defecto en producción)
[ ] El flag tiene kill switch (se puede apagar instantáneamente)
[ ] El código funciona correctamente con el flag ON y OFF
[ ] Hay un plan para habilitar gradualmente (1% → 10% → 100% de usuarios)
[ ] Los métricas correctas están monitoreadas durante el roll-out gradual
```

---

## ✅ Comunicación

- [ ] El equipo de on-call sabe que hay un deploy
- [ ] Los stakeholders relevantes fueron notificados (si es un cambio visible)
- [ ] Hay un canal de comunicación activo durante el deploy
- [ ] El runbook de incidentes está accesible para todos
