# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-016-governance-approval-workflow-enterprise.md

---

# VOL-GSAP-016 â€” Governance y approval workflow para motion enterprise

**Skills:** `software-architecture-rigor`, `observability-sre-production`, `product-ux-design-critique`  
**Objetivo:** establecer gobernanza formal para aprobar cambios de motion en equipos grandes.

## Roles y responsabilidades

- **Design owner:** intenciÃ³n visual y consistencia de marca.
- **Frontend owner:** implementaciÃ³n y performance.
- **QA owner:** validaciÃ³n cross-browser/a11y.
- **Product owner:** impacto en conversiÃ³n/objetivo de negocio.

## Flujo de aprobaciÃ³n

1. RFC corta de motion (`quÃ© cambia`, `por quÃ©`, `riesgo`).
2. Prototipo validado con fallback.
3. QA matrix ejecutada.
4. Release gated por feature flag.
5. Monitoreo post-release + decisiÃ³n de expandir o rollback.

## Template de aprobaciÃ³n (copy/paste)

```md
# Motion Change Approval

## Scope
- Feature:
- Ruta(s):
- Tipo de motion:

## Riesgo
- Nivel: Low / Medium / High
- Fallback definido:
- Kill switch:

## ValidaciÃ³n
- QA matrix completada: SÃ­/No
- A11y reduce motion validado: SÃ­/No
- Impacto en performance medido: SÃ­/No

## Aprobaciones
- Design owner:
- Frontend owner:
- QA owner:
- Product owner:

## DecisiÃ³n
- [ ] Aprobar rollout gradual
- [ ] Aprobar canary
- [ ] Rechazar y pedir ajustes
```

## Guardrails enterprise

- No merge de motion high-risk sin feature flag.
- No rollout global sin datos de canary.
- No cambios masivos de motion sin benchmark previo.

## Checklist

- [ ] Documento de aprobaciÃ³n adjunto a PR.
- [ ] Rollback plan concreto.
- [ ] MÃ©tricas post-release definidas.

