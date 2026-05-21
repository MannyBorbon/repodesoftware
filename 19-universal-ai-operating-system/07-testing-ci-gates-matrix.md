# 07 — Testing and CI Gates Matrix

## Objetivo

Definir calidad verificable y bloqueante antes de merge/deploy.

## Matriz de pruebas mínima

| Tipo | Objetivo | Gate |
|------|----------|------|
| Unit | Lógica de negocio | Obligatorio |
| Integration | Contratos entre módulos | Obligatorio |
| E2E | Flujos críticos | Obligatorio |
| Contract | API estable | Obligatorio |
| Security | AuthZ, input abuse, headers | Obligatorio |
| Visual | Regresión UI en flujos clave | Recomendado alto |
| Performance | p95/p99 básico | Recomendado alto |

## Quality gates CI/CD

1. Lint.
2. Typecheck/compile.
3. Unit + integration.
4. Contract + smoke e2e.
5. Security scan (deps + secretos).
6. Build artifact + metadata.

## Política de bloqueo

- Cualquier fallo en gates obligatorios bloquea merge.
- Cobertura mínima configurable por módulo crítico.
- Release requiere changelog y plan de rollback.

## Evidencia de calidad por PR

- [x] Resultado CI verde.
- [x] Riesgos y mitigación declarados.
- [x] Pruebas de regresión ejecutadas.

## Seccion operativa de evidencia

Usar este bloque en cada PR/release para evidencia trazable:

```md
### Quality Gate Evidence Record
- Commit: <sha>
- Pipeline: <url>
- Entorno: <staging|prod>
- Lint/typecheck: <pass|fail>
- Unit/integration: <pass|fail> (coverage: <n>%)
- Contract/e2e smoke: <pass|fail>
- Security scan: <pass|fail> (critical: <n>)
- Aprobador: <name>
- Fecha UTC: <yyyy-mm-ddThh:mm:ssZ>
```

Referencia detallada: [`14-quality-gates-operational-evidence.md`](./14-quality-gates-operational-evidence.md)
