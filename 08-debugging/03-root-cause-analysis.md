# Root Cause Analysis / Análisis de Causa Raíz

## 📌 Reglas para IA / AI Rules
- **Distingue síntoma de causa** — el error 500 es el síntoma; el null pointer es la causa; la falta de validación es la causa raíz
- **Los 5 Whys** llevan a la causa raíz sistémica, no solo técnica
- **Un postmortem sin acciones concretas no sirve** — cada RCA debe producir cambios medibles
- **Blameless culture** — los bugs son fallas del sistema, no de personas

---

## 📖 Los 5 Whys

```
Técnica: pregunta "¿por qué?" 5 veces (o hasta llegar a la causa raíz).

Incidente: Pagos fallando en producción durante 45 minutos

Why 1: ¿Por qué fallaban los pagos?
  → El servicio de pagos retornaba error 503

Why 2: ¿Por qué retornaba 503?
  → La base de datos de pagos se quedó sin conexiones disponibles

Why 3: ¿Por qué se agotaron las conexiones?
  → Un deploy nuevo introdujo un leak de conexiones de BD

Why 4: ¿Por qué pasó el leak a producción?
  → Los tests de integración no detectaron el leak porque usan mocks de BD

Why 5: ¿Por qué los tests usan mocks en lugar de BD real?
  → No hay un entorno de integración con BD real en el pipeline de CI

CAUSA RAÍZ: El pipeline de CI no valida el comportamiento con conexiones reales de BD.

ACCIONES:
  → Agregar test con BD real en el pipeline (previene este tipo de bug)
  → Configurar connection pool monitoring con alertas (detecta más rápido)
  → Agregar leak detection en tests locales (node-postgres tiene opción)
```

---

## 📖 Template de Postmortem

```markdown
# Postmortem: [Nombre del Incidente]

**Fecha del incidente**: 2024-01-15
**Duración**: 45 minutos (14:30 - 15:15 UTC)
**Severidad**: P1 (servicio crítico caído)
**Redactado por**: [nombre]
**Revisado por**: [nombres del equipo]

## Resumen Ejecutivo
En 1-2 oraciones: qué pasó, impacto, causa raíz.
"Los pagos fallaron durante 45 minutos afectando ~2,300 transacciones 
debido a un connection pool leak introducido en el deploy v2.3.1."

## Impacto
- Usuarios afectados: ~2,300
- Transacciones fallidas: ~840
- Ingresos potencialmente perdidos: $X
- SLO afectado: Availability cayó a 94.2% (SLO: 99.9%)

## Línea de Tiempo
| Hora (UTC) | Evento |
|------------|--------|
| 14:30 | Deploy de v2.3.1 completado |
| 14:42 | Alertas de error rate > 5% disparan |
| 14:45 | On-call engineer paged |
| 14:52 | Identificado el deploy como causa probable |
| 15:10 | Rollback a v2.3.0 iniciado |
| 15:15 | Servicio restaurado, error rate < 0.1% |

## Causa Raíz
[Descripción técnica detallada de qué causó el problema]

El PR #1234 cambió el QueryBuilder para usar async iterators.
La implementación no cerraba las conexiones en el path de error.
En el happy path, las conexiones se cerraban correctamente.

## Factores Contribuyentes
- Los tests usaban mocks de BD, no detectaron el leak
- El connection pool monitoring no tenía alertas configuradas
- El código review no identificó el problema porque el test suite pasaba

## Lo que funcionó bien
- El sistema de alertas detectó el problema en 12 minutos
- El rollback fue ejecutado eficientemente (18 min desde alerta a restauración)
- La comunicación con el equipo fue clara y coordinada

## Lo que no funcionó bien
- Los tests no detectaron el bug antes del deploy
- No había runbook para este tipo de falla específica
- Tiempo hasta identificar el deploy como causa: 10 minutos (podría ser más rápido)

## Acciones (con dueño y fecha)
| Acción | Dueño | Fecha límite | Estado |
|--------|-------|-------------|--------|
| Agregar integration tests con BD real en CI | @alice | 2024-01-29 | En progreso |
| Configurar alertas de connection pool en Prometheus | @bob | 2024-01-22 | Pendiente |
| Crear runbook para connection pool exhaustion | @charlie | 2024-01-31 | Pendiente |
| Habilitar pg-pool leak detection en desarrollo | @alice | 2024-01-19 | Completado |

## Métricas de Seguimiento
- Connection pool utilization monitoreada desde: 2024-01-19
- Coverage de integration tests con BD real: 0% → meta 80% para 2024-02-15
```

---

## 📖 Taxonomía de Causas Raíz

```
Categorías comunes de causas raíz (para acciones sistémicas):

PROCESO:
  - Falta de code review
  - Deploy sin canary / feature flags
  - Sin runbook para escenarios conocidos
  - Postmortems sin seguimiento de acciones

TESTING:
  - Tests que usan mocks donde deberían usar implementaciones reales
  - Sin tests de performance / load
  - Sin tests de edge cases / error paths
  - Coverage insuficiente en código crítico

MONITORING:
  - Sin alertas en métricas de negocio relevantes
  - SLOs no definidos
  - Sin distributed tracing
  - Logs sin suficiente contexto

DISEÑO:
  - Single point of failure
  - Sin circuit breakers para servicios externos
  - Sin timeout en operaciones externas
  - Acoplamiento fuerte entre servicios

CONOCIMIENTO:
  - Documentación desactualizada
  - Solo una persona conoce el sistema
  - Nuevo miembro del equipo sin onboarding suficiente
```

---

## 📖 Severidades de Incidente

```
P0 — CRÍTICO: Sistema completamente caído, impacto en todos los usuarios
  → Notificar inmediatamente, all-hands, comunicación a stakeholders
  → Postmortem obligatorio dentro de 48h

P1 — ALTA: Feature crítica caída, impacto significativo en usuarios
  → On-call engineer, investigación inmediata
  → Postmortem obligatorio dentro de 1 semana

P2 — MEDIA: Feature degradada, workaround disponible
  → Asignar en el próximo sprint
  → Postmortem opcional

P3 — BAJA: Bug menor, mínimo impacto
  → Agregar al backlog
  → Sin postmortem

Criterios para P0:
  - Pagos no funcionan
  - Login no funciona
  - Data corruption
  - Breach de seguridad
```

---

## 📚 Referencias / References
- [Google SRE Book — Postmortem Culture](https://sre.google/sre-book/postmortem-culture/)
- [Blameless Postmortems — Etsy](https://www.etsy.com/codeascraft/blameless-postmortems/)
- [Incident Management for Operations — Rob Barrett](https://www.oreilly.com/library/view/incident-management-for/9781491917466/)
