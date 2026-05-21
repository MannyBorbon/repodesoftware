# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-035-arquitectura-modulos-adr-multi-tenant.md

---

# VOL-035 â€” MÃ³dulos, ADR, multi-tenant

**Skills:** `software-architecture-rigor`

## MÃ³dulos

- LÃ­mites claros; dependencias unidireccionales.
- Contratos pÃºblicos explÃ­citos (tipos/eventos).

## ADR

- Contexto, decisiÃ³n, consecuencias, alternativas rechazadas.

## Multi-tenant

- Row-level `tenant_id` tÃ­pico; **cada query** filtra salvo tablas globales explÃ­citas.

## Checklist

- [ ] Riesgos operativos (backup por tenant si aplica) mencionados.

## Anti-patrones

- Microservicios sin presiÃ³n operativa clara.

## Cruce

- Vol **025**, **027**.

