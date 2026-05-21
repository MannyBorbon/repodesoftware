# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\devops-containers-cicd\reference.md

---

# DevOps â€” referencia extendida

## BuildKit cache (mental)

- Mount cache para `npm ci`/`pnpm install` en CI si el runner lo permite.

## Kubernetes lite

- Deployment + Service + Ingress; probes `liveness` vs `readiness` separadas.
- Recursos `requests`/`limits` definidos para evitar OOMKill silencioso.

## Plataformas PaaS

- Vercel: variables server vs client; lÃ­mites de funciÃ³n serverless para jobs largos â†’ mover a worker.
- Fly/Railway: volÃºmenes persistentes y backups si hay estado en disco.

## Observabilidad en deploy

- Exportar `OTEL_*` o integraciÃ³n APM si el proyecto ya la tiene; no duplicar vendors.

## Anti-patrones

- `latest` en prod sin digest.
- Secretos en args de build que quedan en capas historia.

## Disaster table

| Fallo | MitigaciÃ³n tÃ­pica |
|-------|-------------------|
| Registry caÃ­do | cache local runner / mirror |
| MigraciÃ³n mala | rollback imagen + plan DB forward-fix |

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

