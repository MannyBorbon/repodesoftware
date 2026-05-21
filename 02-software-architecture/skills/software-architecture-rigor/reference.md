# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\software-architecture-rigor\reference.md

---

# Arquitectura â€” referencia

## Plantilla ADR corta

```markdown
# ADR NNNN: TÃ­tulo

## Estado
Proposed | Accepted | Deprecated

## Contexto
QuÃ© problema y quÃ© fuerzas (tÃ©cnicas/negocio).

## DecisiÃ³n
QuÃ© elegimos en una frase.

## Consecuencias
Positivas y negativas explÃ­citas.

## Alternativas rechazadas
Por quÃ© B y C no sirven *en este contexto*.
```

## Preguntas de descubrimiento (si el usuario no dio contexto)

- Â¿CuÃ¡ntos equipos tocan el mismo dominio?
- Â¿Multi-tenant a nivel row, schema, o DB?
- Â¿Hay requisitos PCI/HIPAA/GDPR que afecten logs y retenciÃ³n?
- Â¿SLA de disponibilidad y RPO/RTO?

## C4-lite (texto)

- **Contexto**: sistema en relaciÃ³n a usuarios y sistemas externos.
- **Contenedores**: web app, API, worker, BD, cola, bucket.
- **Componentes** (opcional): mÃ³dulos dentro del API.

No dibujar diagrama complejo si una lista basta para la decisiÃ³n.

## Event-driven â€” reglas mÃ­nimas

- Eventos **versionados** (`OrderCreated.v1`).
- Consumidores idempotentes por `eventId` deduplicado.
- Saga vs outbox: si necesitas consistencia fuerte con sistemas externos, nombrar patrÃ³n explÃ­cito (outbox transaccional) y su coste.

## Escalabilidad â€” preguntas de orden de magnitud

- Â¿Requests/s pico esperado en 12 meses?
- Â¿TamaÃ±o mÃ¡ximo de payload y de filas por tenant?
- Â¿Latencia p99 aceptable para lectura vs escritura?

Si no hay nÃºmeros, usar Ã³rdenes de magnitud conservadores y marcarlos como supuesto.

## Deuda tÃ©cnica

- Separar â€œdeuda intencional con fecha de pagoâ€ vs â€œriesgo no acotadoâ€.
- Nunca proponer deuda en seguridad o datos personales como shortcut sin mitigaciÃ³n paralela.

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

