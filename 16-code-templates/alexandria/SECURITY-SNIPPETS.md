# Seguridad y snippets — Alexandria

## Secretos prohibidos en texto

No incluir en `chapters/`, `snippets/`, `index.meta.yaml` ni ejemplos de comando:

- Claves Stripe live (`sk_live_`), AWS (`AKIA…`), PEM privados (`BEGIN RSA PRIVATE KEY`, `BEGIN OPENSSH PRIVATE KEY`).
- DSN con usuario/contraseña real (`postgresql://user:pass@`).
- JWT largos que parezcan tokens reales (usar prefijos `eyJ` solo en ejemplos claramente ficticios y acortados).

## PII en ejemplos

Usar nombres, emails, teléfonos y documentos **ficticios**. Declararlo en el capítulo cuando el patrón toque datos personales.

## Licencias (orientación)

- Texto/código **MIT, Apache-2.0, BSD-2/3-Clause, ISC, CC-BY-4.0** (solo texto): suele bastar con atribución y URL de origen.
- **GPL/LGPL/AGPL** u otras copyleft fuertes: no pegar bloques sustanciales sin ADR y revisión humana.
- Si hay duda: parafrasear o enlazar sin copia literal.

## OWASP (recordatorio)

Capítulos que toquen uploads, SQL dinámico, HTML desde usuario, webhooks o cookies de sesión deben enlazar controles del repo (`05-security/`, plantillas `01`–`11`) y marcar DoD correspondiente.
