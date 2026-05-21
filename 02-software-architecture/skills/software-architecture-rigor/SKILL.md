# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\software-architecture-rigor\SKILL.md

---

---
name: software-architecture-rigor
description: >-
  Produces defensible architecture: goals/non-goals, constraints, option
  comparison with trade-offs, boundaries, failure modes, evolution and migration
  paths, ADR-style decisions, and operational concerns (observability, backups,
  security). Use for system design, monolith vs services, modularization,
  multi-tenant, ecommerce domain, scalability, refactors, or technical direction.
---

# Arquitectura rigurosa â€” cÃ³mo entregar sin ambigÃ¼edad

## CuÃ¡ndo aplicar

Preguntas â€œÂ¿cÃ³mo estructuroâ€¦?â€, â€œÂ¿microservicios o monolito?â€, â€œÂ¿dÃ³nde pongo X?â€, refactor grande, nuevo dominio (pagos, inventario, multi-tenant), o dudas de evoluciÃ³n a 12â€“24 meses.

## Salida obligatoria (estructura del razonamiento)

Toda respuesta de arquitectura debe incluir, en este orden:

1. **Contexto reafirmado**: objetivo de negocio + restricciones explÃ­citas (equipo, presupuesto, compliance, latencia, trÃ¡fico esperado orden de magnitud).
2. **No-objetivos**: quÃ© *no* harÃ¡ esta fase (evita scope creep).
3. **Al menos dos opciones** nombradas (A y B), no solo la â€œÃ³ptima teÃ³ricaâ€.
4. **Tabla comparativa** (pros / contras / coste operativo / riesgo / complejidad de equipo).
5. **RecomendaciÃ³n** con criterio explÃ­cito (â€œelegimos A porqueâ€¦â€).
6. **LÃ­mites de mÃ³dulo**: quÃ© exporta cada mÃ³dulo, quÃ© no puede importar (reglas de dependencia si aplica).
7. **Plan incremental**: primer entregable en dÃ­as/semanas, no big-bang.
8. **Riesgos y mitigaciones**: top 3 riesgos con seÃ±al temprana (mÃ©trica o test).
9. **Observabilidad y datos**: backups, migraciones, estrategia de rollback.

Si falta dato crÃ­tico (volumen, SLA, compliance), **preguntar** o declarar supuesto explÃ­cito etiquetado como SUPUESTO.

## Principios guÃ­a (por defecto)

- **Modular monolith** antes de microservicios sin presiÃ³n operativa clara.
- **Bounded contexts** explÃ­citos aunque el deploy sea uno solo.
- **Contratos claros** entre mÃ³dulos (tipos/DTO/eventos versionados).
- **Idempotencia y consistencia eventual** donde haya integraciones externas.
- **Seguridad y datos** en el diseÃ±o inicial, no como â€œfase 2â€.

## ADRs

Si el proyecto usa `docs/adr/` o similar: proponer nombre de archivo `NNNN-titulo-kebab.md` con estado Proposed/Accepted y consecuencias. Si no existe carpeta: sugerir crearla solo si el usuario acepta mantenimiento de ADRs.

## Anti-patrones a no recomendar

- Microservicios por moda con equipo pequeÃ±o sin platform engineering.
- â€œEvent-driven everywhereâ€ sin modelo de consistencia ni idempotencia.
- Reescrituras completas sin hitos entregables a producciÃ³n.

## Checklist de calidad de la propuesta

- [ ] Opciones comparadas con trade-offs honestos (incluye coste operativo).
- [ ] LÃ­mites y responsabilidades nombrados.
- [ ] Plan incremental con primer merge pequeÃ±o.
- [ ] Riesgos top con mitigaciÃ³n medible.
- [ ] Sin buzzwords sin anclaje a requisito concreto.

## Multi-tenant (si aplica)

Declarar modelo de aislamiento:

| Modelo | CuÃ¡ndo | Riesgo |
|--------|--------|--------|
| Row-level (`tenant_id`) | SaaS estÃ¡ndar | Filtrar mal = fuga crÃ­tica |
| Schema por tenant | compliance fuerte | coste operativo mayor |
| DB por tenant | mÃ¡ximo aislamiento | provisioning y migraciones complejas |

Regla: **cada query** de datos de cliente debe incluir el filtro de tenant salvo tablas globales explÃ­citas.

## Datos y migraciones en diseÃ±o

- Versionar contratos (API/events) con compatibilidad hacia atrÃ¡s o ventana dual-write.
- Plan de **rollback de migraciÃ³n** o feature flag que permita cÃ³digo viejo+nuevo coexistir brevemente.

## Coste operativo explÃ­cito

En cada opciÃ³n, mencionar al menos: nÃºmero de servicios a desplegar, necesidad de cola/worker, backups, secretos, alertas mÃ­nimas.

## DefiniciÃ³n de hecho (DoD) arquitectura

- [ ] Diagrama o lista C4-lite actualizada al texto.
- [ ] Lista de decisiones pendientes con dueÃ±o sugerido (humano).
- [ ] Ninguna recomendaciÃ³n contradictoria con restricciones declaradas.

## Referencia

Plantilla breve de ADR, diagramas mentales C4-lite, preguntas de descubrimiento: [reference.md](reference.md).

