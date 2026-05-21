# KNOWLEDGE EXPANSION BACKLOG

> Backlog maestro para ampliar este repositorio con mayor nivel de detalle.
> Objetivo: que ningun modelo "batalle" por falta de contexto operativo.

**Motor Alexandria (plantillas FE/BE/FS):** cola operativa y DoR en [`16-code-templates/alexandria/BACKLOG.md`](./16-code-templates/alexandria/BACKLOG.md).

---

## Prioridad P0 (critico)

1. **Guia de contratos de error estandar**
   - Formato de error JSON por stack
   - Catalogo de `error.code` por dominio
   - Mapping HTTP <-> negocio <-> UX

2. **Playbooks por industria**
   - Ecommerce, restauracion, salud, fintech, educacion, logistica
   - Riesgos, compliance basico, modelos de datos base

3. **Runbooks de incidentes**
   - API 500 en produccion
   - Caida de DB / latencia alta
   - Webhooks duplicados o fuera de orden
   - Fallo de despliegue con migracion

4. **Paquetes de bootstrap por stack**
   - Vite + React
   - Next + Prisma
   - Express + PostgreSQL
   - RN + Expo

---

## Prioridad P1 (alto)

1. **Playbooks de seguridad por vector**
   - SSRF, XSS, CSRF, IDOR, inyeccion, subida de archivos
   - Evidencia de mitigacion esperada

2. **Guia de performance por capa**
   - Frontend (CWV, bundles, rendering)
   - Backend (timeouts, cache, colas)
   - DB (indices, explain, locking)

3. **Contratos de integracion externa**
   - Stripe, email, storage, mensajeria
   - Idempotencia y retries

4. **Matriz de testing obligatoria**
   - que test minimo exige cada tipo de cambio

---

## Prioridad P2 (medio)

1. **Plantillas de documentacion tecnica**
   - RFC corta
   - ADR
   - changelog
   - guia de integracion para terceros

2. **Patrones de observabilidad**
   - logs, metricas, trazas, SLO, alertas
   - dashboard minimo por servicio

3. **Matriz de evolucion por etapa**
   - MVP -> crecimiento -> escala
   - que cambiar en arquitectura y operaciones en cada etapa

---

## Criterio de calidad para cada nuevo documento

Todo archivo nuevo debe incluir:

- Reglas para IA (que hacer siempre)
- Anti-patrones (que no hacer)
- Ejemplos concretos listos para adaptar
- Checklist de verificacion final
- Referencias cruzadas a otras carpetas del repo

---

## Definicion de "repositorio suficientemente detallado"

Se considera "suficientemente detallado" cuando:

- [ ] Cada dominio tiene guia conceptual + guia operativa + checklist
- [ ] Cada integracion externa tiene contrato + errores + reintentos
- [ ] Cada tipo de incidente comun tiene runbook
- [ ] Cada stack principal tiene bootstrap reproducible
- [ ] Hay matrices de decisiones para modelos menos capaces

---

## Modo de ejecucion recomendado

Implementar este backlog en ciclos:

1. Ciclo 1 (P0): contratos de error + playbooks industria + runbooks
2. Ciclo 2 (P1): seguridad/performance/testing matrices
3. Ciclo 3 (P2): docs/observabilidad/evolucion

Cada ciclo debe cerrar con:
- actualizacion de `README.md`
- actualizacion del indice de seccion afectada
- checklist de coherencia con `AI-GLOBAL-RULES.md`

