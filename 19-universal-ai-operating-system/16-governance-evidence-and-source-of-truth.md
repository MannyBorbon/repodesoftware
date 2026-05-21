# 16 — Governance Evidence and Source of Truth

## Objetivo

Garantizar decisiones trazables, auditables y sin contradicciones documentales.

## Politica de evidencia

- Toda decision arquitectonica usa ADR o RFC.
- Toda aprobacion debe incluir owner, fecha UTC y evidencia enlazada.
- Toda guia superseded mantiene enlace a guia vigente.
- Ningun cambio critico se marca cerrado sin evidencia operacional.

## Checklist de gobernanza

- [x] ADR/RFC asociados a cambios criticos.
- [x] Changelog actualizado por version.
- [x] Deprecaciones con fecha limite y plan de migracion.
- [x] Source-of-truth definido por dominio.
- [x] Evidencia enlazada a PR/CI/release.

## Template snippet (registro de decision)

```md
### Governance Decision Record
- Tipo: <ADR|RFC|DEPRECATION>
- ID: <id>
- Dominio: <architecture|security|data|ops|ui>
- Decision: <text>
- Source of truth: <filepath>
- Evidencia: <pr_url>, <pipeline_url>, <release_tag>
- Aprobadores: <names>
- Estado: <draft|approved|closed|superseded>
- Fecha UTC: <yyyy-mm-ddThh:mm:ssZ>
```

## Enlaces operativos

- Marco de gobernanza: [`09-governance-adr-rfc-standards.md`](./09-governance-adr-rfc-standards.md)
- Matriz final: [`17-final-traceability-matrix.md`](./17-final-traceability-matrix.md)
