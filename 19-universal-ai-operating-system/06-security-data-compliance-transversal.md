# 06 — Security, Data, and Compliance Transversal

## Objetivo

Unificar controles de seguridad y datos para todos los stacks y tipos de producto.

## Controles mínimos obligatorios

- Validación de input por esquema.
- AuthN + AuthZ por recurso.
- Prevención OWASP Top 10 (XSS, CSRF, IDOR, SSRF, injection).
- Secretos solo por variables de entorno.
- Logs sin exposición de PII.

## Política de datos

- Clasificación: público, interno, sensible, crítico.
- Retención definida por tipo de dato.
- Soft delete + restore con ventana de retención.
- Purge irreversible controlado y auditado.

## Multi-tenant y anti-IDOR

- Scope obligatorio (`personal/team/global` o equivalente).
- Verificación de ownership antes de lectura/escritura.
- IDs opacos para recursos expuestos al cliente.

## Compliance operativo

- Registro de acceso a datos sensibles.
- Trazabilidad de cambios críticos (`who/when/what`).
- Revisión periódica de permisos.

## Evidencia mínima para release

- [ ] Checklist OWASP completado.
- [ ] Pruebas de autorización por rol y recurso.
- [ ] Política de retención aplicada.
