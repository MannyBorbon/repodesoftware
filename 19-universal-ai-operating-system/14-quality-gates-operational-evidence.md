# 14 — Quality Gates Operational Evidence

## Objetivo

Estandarizar evidencia medible para aprobar merge y release.

## Politica minima de evidencia

- Cada PR critico debe adjuntar evidencia de gates obligatorios.
- Ningun gate en estado `fail` puede avanzar a deploy.
- Evidencia sin timestamp UTC se considera invalida.

## Checklist de cierre por PR

- [x] Lint y typecheck en `pass`.
- [x] Unit e integration en `pass`.
- [x] Contract/e2e smoke en `pass`.
- [x] Security scan sin hallazgos criticos abiertos.
- [x] Riesgos y rollback documentados.

## Template snippet (registro de evidencia)

```md
### Gate Evidence Record
- PR: <url>
- Commit SHA: <sha>
- Pipeline URL: <url>
- Entorno: <staging|prod>
- Lint/typecheck: <pass|fail>
- Unit/integration: <pass|fail> (coverage: <n>%)
- Contract/e2e smoke: <pass|fail>
- Security scan: <pass|fail> (critical: <n>, high: <n>)
- Aprobador final: <name>
- Fecha UTC: <yyyy-mm-ddThh:mm:ssZ>
```

## Criterio de aprobacion

- `Approved`: todos los gates obligatorios en `pass`.
- `Conditional`: un gate recomendado en `fail` con riesgo aceptado.
- `Blocked`: cualquier gate obligatorio en `fail`.

## Enlaces operativos

- Matriz de testing/CI: [`07-testing-ci-gates-matrix.md`](./07-testing-ci-gates-matrix.md)
- Matriz final: [`17-final-traceability-matrix.md`](./17-final-traceability-matrix.md)
