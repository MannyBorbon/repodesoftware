---
id: FE-011
title: Auth en UI — límites de sesión, cookies y CSRF (React / Next)
tags:
  - domain:auth
  - stack:react
  - risk:pii
related:
  - ../03-auth-completo.md
  - ../schemas/CHAPTER-DOD-CHECKLIST.md
stack: React 18 / Next.js 14 App Router
risk: pii
verification: schemas/CHAPTER-DOD-CHECKLIST.md#dod-pii
chapter_schema_version: 0.1.0
difficulty: medium
time_to_apply_minutes: 75
---

# FE-011 — Auth en UI: límites y riesgos

## Resumen ejecutable

Cuando el login vive en **React/Next**, definir qué va en cookie `HttpOnly`, qué va en memoria cliente, y cómo evitar **CSRF** en mutaciones que aún usan cookies de sesión. Complementa **BE-003** y **FE-010**.

## Objetivo y alcance

- Guía de decisiones UI (no implementación completa de OAuth).
- Enlace obligatorio a disparadores REASONING si hay multi-tenant o datos sensibles.

## Cuándo no usar este patrón

- Auth delegada 100% a proveedor externo (Hosted UI) sin cookies propias: simplificar según doc del IdP.

## Precondiciones

- `SameSite` y `Secure` definidos por entorno.
- Tabla canónica: [`CONTRIBUTING.md`](../CONTRIBUTING.md#disparadores-reasoning).

## Implementación

1. Formularios login: ver **FE-010** (foco, errores).
2. Mutaciones con cookie: usar token anti-CSRF o patrón equivalente del framework.
3. No almacenar tokens de larga duración en `localStorage` salvo riesgo explícito aceptado.

## Postcondiciones

- Documentar en README de app la política de cookies usada.

## Validación, errores y logging

- Pruebas manuales: sesión expira, refresh (si aplica), logout limpia estado cliente.

## Seguridad y cumplimiento

- XSS: cualquier token en JS es superficie de robo; preferir cookies `HttpOnly` para sesión cuando el modelo lo permita.
- Enlaces a `05-security/` del repo de conocimiento.

## Accesibilidad, i18n y motion

- Mensajes de error de login comprensibles y anunciados (`aria-live`).

## Rendimiento y CWV

N/A.

## API: límites, idempotencia, versionado, paginación, caché

- Rutas `POST` de login: **BE-010** si son públicas y abusables.

## Datos, retención, multi-tenant

- No mostrar email completo de terceros en UI de admin sin autorización; máscaras.

## Transacciones, sagas, concurrencia

N/A en UI pura; coordinar con backend para logout revocado.

## HTTP saliente y resiliencia

- `fetch` con manejo de 401/403 y redirección controlada.

## Observabilidad

N/A en UI salvo telemetría de producto acordada (sin PII).

## Variables de entorno

Solo documentación; valores viven fuera del repo de conocimiento.

## Compatibilidad

- Safari ITP: documentar impacto en cookies de terceros si aplica.

## Micro-detalle / tríadas

- `credentials: 'include'` solo donde sea necesario; evitar CORS amplio.

## Fallos conocidos y límites

- Modelos híbridos (BFF + SPA) requieren diagrama propio; este capítulo no los cubre todos.

## Referencias cruzadas

- [`../03-auth-completo.md`](../03-auth-completo.md)
- [`../schemas/CHAPTER-DOD-CHECKLIST.md#dod-pii`](../schemas/CHAPTER-DOD-CHECKLIST.md#dod-pii)

## Verificación reproducible

1. Revisar cookies en DevTools: flags `HttpOnly`, `Secure`, `SameSite`.
2. Intentar mutación sin token CSRF donde aplique → debe fallar.
3. Revisar checklist **FE-010** en formularios de login.

## Apéndice verbatim / snippet

N/A.
