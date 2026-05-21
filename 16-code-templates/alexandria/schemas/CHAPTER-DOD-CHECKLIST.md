# Checklist DoD — Alexandria (motor)

Cada capítulo enlaza a la sección que aplica y marca celdas en su propio archivo o en el PR.

## DOD — Objetivo y cuándo no usar
<span id="dod-objetivo"></span>

- [ ] Objetivo claro
- [ ] Cuándo no usar documentado

## DOD — Ejecutable sin placeholders prohibidos
<span id="dod-ejecutable"></span>

- [ ] Sin placeholders prohibidos por reglas del repo

## DOD — Validación errores logging
<span id="dod-validacion"></span>

- [ ] Validación / errores / logging o N/A justificado

## DOD — PII y datos ficticios
<span id="dod-pii"></span>

- [ ] Solo datos ficticios; sin secretos

## DOD — Observabilidad BE/FS
<span id="dod-observabilidad"></span>

- [ ] Tabla evento → nivel → campos o N/A

## DOD — Accesibilidad WCAG 2.2 AA
<span id="dod-a11y"></span>

- [ ] WCAG 2.2 AA objetivo o N/A; reduced-motion si hay motion

## DOD — Seguridad CSP CSRF rate limit SQL XSS uploads
<span id="dod-be-errors"></span>

- [ ] Superficie sensible cubierta o N/A

## DOD — Paginación y caché HTTP
<span id="dod-paginacion-cache"></span>

- [ ] Paginación y/o caché o N/A

## DOD — Diagramas y texto alternativo
<span id="dod-diagramas"></span>

- [ ] Texto alternativo para mermaid complejo o N/A

## DOD — verification_pointer y anclas
<span id="dod-anclas"></span>

- [ ] Puntero verificado contra span o slug documentado

## DOD — HTTP saliente timeouts reintentos
<span id="dod-http-saliente"></span>

- [ ] Timeouts / reintentos idempotentes o N/A

## DOD — Transacciones dinero stock
<span id="dod-transacciones"></span>

- [ ] Transacción/saga/concurrencia o N/A

## DOD — Compatibilidad y verificación manual
<span id="dod-compat"></span>

- [ ] Runtime/navegador + pasos de verificación

## DOD — related internos y verbatim/snippet
<span id="dod-related-verbatim"></span>

- [ ] related ≥ 2; verbatim ≤120 líneas o snippet

## DOD — difficulty y time_to_apply
<span id="dod-difficulty"></span>

- [ ] Frontmatter del capítulo incluye difficulty y time_to_apply_minutes (no en index.meta)
