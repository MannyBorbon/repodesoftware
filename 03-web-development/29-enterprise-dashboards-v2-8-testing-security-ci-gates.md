# Dashboards V2.8 — Testing, seguridad y quality gates de CI

> Objetivo: asegurar calidad release-ready con pruebas por rol/scope, seguridad de acceso y gates automáticos en CI.

---

## 1) Matriz mínima de pruebas

Unit:
- utilidades de filtros y normalización
- resolutores RBAC
- validación Zod de payloads

Integración:
- endpoints CRUD/versionado
- idempotencia
- soft delete/restore/purge

E2E:
- owner/editor/viewer
- scopes personal/team/global
- dark mode + filtros persistentes

Security:
- IDOR
- tenant isolation
- rate limit

---

## 2) Casos E2E obligatorios

- owner crea/edita/borra/restaura.
- editor edita pero no purge.
- viewer solo lectura.
- cross-tenant access bloqueado.
- request duplicada idempotente no duplica mutación.

---

## 3) Seguridad (checklist)

- [ ] Validación de entrada en todos los endpoints.
- [ ] Autenticación de sesión en servidor.
- [ ] Autorización por recurso + tenant.
- [ ] Sin detalles internos de DB en respuestas.
- [ ] Secrets fuera de logs.

---

## 4) CI quality gates (pipeline)

Pipeline requerido:
1. `lint`
2. `typecheck`
3. `unit + integration tests`
4. `e2e smoke`
5. `security scan` (deps + secrets)
6. `build`

Regla:
- No merge si cualquier gate falla.

---

## 5) Ejemplo workflow (fragmento)

```yaml
name: dashboards-quality-gates
on: [pull_request]

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test
      - run: npm run test:e2e:smoke
      - run: npm run build
```

---

## 6) Checklist de aceptación v2.8

- [ ] Matriz de pruebas completa implementada.
- [ ] Casos críticos de seguridad cubiertos.
- [ ] Gates de CI activos y bloqueantes.
- [ ] Evidencia de ejecución en PR.

---

## 7) Referencias internas

- `07-testing/`
- `05-security/`
- `03-web-development/26-enterprise-dashboards-v2-5-prisma-rbac-versioning-endpoints-e2e.md`
