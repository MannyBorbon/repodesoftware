---
id: BE-010
title: Rate limiting en route handlers Next.js (App Router)
tags:
  - stack:next
  - domain:api
  - pattern:rate-limit
related:
  - ../02-crud-completo.md
  - ../schemas/CHAPTER-DOD-CHECKLIST.md
stack: Next.js 14+ (App Router) + TypeScript
risk: none
verification: schemas/CHAPTER-DOD-CHECKLIST.md#dod-be-errors
chapter_schema_version: 0.1.0
difficulty: medium
time_to_apply_minutes: 90
---

# BE-010 — Rate limiting en route handlers (Next.js App Router)

## Resumen ejecutable

Limitar requests por IP o por cookie de sesión en **Route Handlers** (`app/api/.../route.ts`) para superficies públicas (login, webhooks de prueba, búsquedas). Ver resumen en `index.meta.yaml` (`BE-010`).

## Objetivo y alcance

- Implementar contador en memoria o adaptador Redis (placeholder) con respuesta **429** y cuerpo JSON estable.
- Alcance: un solo handler de ejemplo; no cubre CDN edge rate limit.

## Cuándo no usar este patrón

- Necesitas límites globales en edge (Vercel Firewall, Cloudflare) sin tocar código.
- Tráfico interno autenticado con identidad estable → mejor cuota por `userId` en backend dedicado.

## Precondiciones

- Next.js 14+ con App Router.
- Acuerdo de almacenamiento: memoria (dev) vs Redis/KV (prod).

## Implementación

1. Crear helper `checkRateLimit(key: string): { ok: boolean; retryAfter?: number }`.
2. En `GET`/`POST` del `route.ts`, derivar `key` de `headers().get('x-forwarded-for')` o hash de sesión.
3. Si `!ok`, retornar `NextResponse.json({ error: { code: 'RATE_LIMIT' } }, { status: 429, headers: { 'Retry-After': String(retryAfter) } })`.

## Postcondiciones

- Bajo carga de prueba manual, el cliente recibe 429 tras superar el umbral.

## Validación, errores y logging

- Contrato JSON: `{ error: { code: string, message: string } }` sin stack interno.
- Log estructurado: `rate_limit_exceeded`, `key` hasheado o truncado, sin IP completa si política lo prohíbe.

## Seguridad y cumplimiento

- No loguear API keys ni cookies completas.
- Considerar bypass: IPs de confianza solo vía variable de entorno (`RATE_LIMIT_BYPASS_CIDRS`) documentada.

## Accesibilidad, i18n y motion

N/A — patrón de servidor.

## Rendimiento y CWV

N/A — backend.

## API: límites, idempotencia, versionado, paginación, caché

- **429** + `Retry-After` cuando aplique.
- Idempotencia de negocio no afectada; GET idempotentes pueden cachearse con cautela (no cachear 429).

## Datos, retención, multi-tenant

N/A para contador en memoria; Redis: TTL acorde a ventana de conteo.

## Transacciones, sagas, concurrencia

N/A.

## HTTP saliente y resiliencia

N/A.

## Observabilidad

- Métrica/contador opcional: `rate_limit_hits_total` (labels acotados).

## Variables de entorno

| Variable | Ejemplo | Uso |
|----------|---------|-----|
| `RATE_LIMIT_WINDOW_SEC` | `60` | Ventana fija |
| `RATE_LIMIT_MAX` | `30` | Máx. solicitudes por ventana |

## Compatibilidad

- Node 20 LTS recomendado.

## Micro-detalle / tríadas

- `x-forwarded-for` puede listar varias IPs: usar la primera no confiable con cuidado en proxies anidados.

## Fallos conocidos y límites

- Memoria: no válido multi-instancia; migrar a store compartido antes de producción horizontal.

## Referencias cruzadas

- Plantilla CRUD relacionada: [`../02-crud-completo.md`](../02-crud-completo.md).
- DoD: [`../schemas/CHAPTER-DOD-CHECKLIST.md`](../schemas/CHAPTER-DOD-CHECKLIST.md).

## Verificación reproducible

1. Lanzar `next dev`.
2. Ejecutar bucle de `curl` al endpoint hasta recibir **429**.
3. Confirmar cuerpo JSON y cabecera `Retry-After`.

Enlazar DoD: [dod-be-errors](../schemas/CHAPTER-DOD-CHECKLIST.md#dod-be-errors)

## Apéndice verbatim / snippet

N/A — copiar helper desde tu repo de aplicación o generar mínimo en PR de producto.
