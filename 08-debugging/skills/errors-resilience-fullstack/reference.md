# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\errors-resilience-fullstack\reference.md

---

# Errores y resiliencia â€” referencia extensa

## 1. CatÃ¡logo de cÃ³digos `error.code` (ejemplos; unificar en el proyecto)

| code | HTTP | Uso |
|------|------|-----|
| `VALIDATION_FAILED` | 400 | Zod / input |
| `UNAUTHORIZED` | 401 | Sin sesiÃ³n |
| `FORBIDDEN` | 403 | Sin permiso |
| `NOT_FOUND` | 404 | Recurso ausente |
| `CONFLICT` | 409 | Duplicado, estado ilegal |
| `RATE_LIMITED` | 429 | Demasiadas peticiones |
| `INTERNAL` | 500 | Fallback (mensaje genÃ©rico) |

Evitar cÃ³digos nuevos por cada lÃ­nea de cÃ³digo: agrupar por dominio (`ORDER_*`, `AUTH_*`).

## 2. ValidaciÃ³n Zod â†’ respuesta 400

- `safeParse` en boundary; si falla, mapear `issues` a `details` sin incluir valores de contraseÃ±as ni tokens.
- No devolver el objeto completo recibido en el error (puede contener datos sensibles).

## 3. TypeScript: capturar sin `any`

```ts
try {
  await op();
} catch (e: unknown) {
  const message = e instanceof Error ? e.message : "unknown";
  // log con code interno; no enviar message crudo al cliente si puede ser de DB
}
```

## 4. Next.js App Router â€” `notFound()` vs error

- Recurso legÃ­timamente ausente: `notFound()` â†’ `not-found.tsx`.
- Fallo inesperado en render/middleware: `error.tsx` del segmento.

## 5. Server Actions â€” patrÃ³n mental

- Retornar `{ ok: false, error: { code, message } }` si el proyecto usa Result en lugar de throw para errores de negocio.
- Si se usa throw, asegurar que el error propagado no sea instancia con stack de Prisma hacia el cliente.

## 6. React Query / TanStack Query

- `isError`, `error`, `refetch`; `retry` fino en queries GET; mutaciones con `onError` toast + rollback optimista si aplica.
- No reintentar mutaciones POST no idempotentes por defecto.

## 7. Toasts y `aria-live`

- Ã‰xito: `polite`; fallo crÃ­tico que bloquea: valorar `assertive` solo si no hay spam.
- Toasts no deben ser la Ãºnica copia de un error de formulario (duplicar en inline).

## 8. i18n de mensajes

- Clave = `error.code`; argumentos interpolados validados (no concatenar strings de usuario en plantilla sin escape).
- Fallback: si falta traducciÃ³n, mostrar `message` del servidor en idioma por defecto.

## 9. Colas y workers

- Reintentos con backoff; mÃ¡ximo de intentos; luego **DLQ** (dead letter) + alerta.
- Poison message: detectar y aislar sin reintentar infinito.

## 10. Idempotencia y errores de pago

- Misma clave idempotencia + mismo payload â†’ misma respuesta lÃ³gica o estado ya aplicado.
- Respuesta explÃ­cita â€œya procesadoâ€ con 200 o 409 segÃºn semÃ¡ntica acordada.

## 11. Webhooks â€” cÃ³digos de respuesta

- Firma invÃ¡lida: 400 (o lo que exija el proveedor tras verificar docs).
- Error transitorio DB: 5xx para que el proveedor reintente.
- Error lÃ³gico no transitorio: 2xx con â€œack + dead letter internoâ€ **solo** si el contrato del proveedor obliga no reintentar; de lo contrario preferir fix antes de ack.

## 12. `global-error.tsx` (Next)

- Ãšltimo recurso UI; mÃ­nimo branding; botÃ³n recargar; log server-side agresivo.

## 13. Middleware y auth

- RedirecciÃ³n a login vs JSON 401: consistente entre rutas API y RSC que esperan sesiÃ³n.

## 14. LÃ­mites de tamaÃ±o

- Body demasiado grande: 413 si el proxy lo expone; si no, 400 con code dedicado documentado.

## 15. Timeout unificado

- Constantes por tipo de outbound (p.ej. 5s Stripe, 10s email); no magic numbers dispersos.

## 16. DegradaciÃ³n

- Si servicio B cae, feature A puede: mostrar datos cacheados, modo solo lectura, banner â€” **decisiÃ³n explÃ­cita** en cÃ³digo o feature flag.

## 17. Copy orientada al usuario (plantillas)

- Red: â€œNo pudimos guardar. Comprueba tu conexiÃ³n e intÃ©ntalo de nuevo.â€
- ValidaciÃ³n: â€œRevisa el campo marcado abajo.â€
- Pago: â€œEl banco rechazÃ³ el pago. Prueba otro mÃ©todo o contacta a tu banco.â€

## 18. Anti-patrones

- `console.error(e)` en prod sin estructura.
- Devolver `e.message` de Prisma al cliente.
- Tragar excepciÃ³n en `catch {}` vacÃ­o.
- Toast Ãºnico para 10 errores de campo sin lista.

## 19. Tests de errores

- Caso 400 validaciÃ³n; 401; 403/404 IDOR; 429; timeout simulado.
- Webhook: cuerpo invÃ¡lido, firma mala, duplicado.

## 20. Problem Details (RFC 7807) â€” opcional

Si el proyecto adopta `application/problem+json`, alinear `type` URI estable por cÃ³digo, `title`, `status`, `detail`, `instance` (requestId).

## 21. GraphQL (si aplica)

- No filtrar stack en `errors[0].extensions` en prod; usar `code` en extensions alineado al catÃ¡logo.

## 22. SSE / WebSocket

- ReconexiÃ³n exponencial; mensaje de error al usuario tras N fallos; estado visible â€œdesconectadoâ€.

## 23. Uploads

- Tipo no permitido, tamaÃ±o excedido: cÃ³digos dedicados; no confundir con 500.

## 24. Mapa mental: Â¿dÃ³nde va el error?

| Capa | Responsabilidad |
|------|-----------------|
| ValidaciÃ³n | 400 + details |
| Authn | 401 |
| Authz | 403/404 |
| Dominio | 409 u otro 4xx semÃ¡ntico |
| Infra / bug | 500 + log |

## 25. Checklist rÃ¡pido pre-merge

- [ ] Nuevo `code` aÃ±adido al doc o enum compartido
- [ ] Prueba negativa aÃ±adida o manual script en PR description
- [ ] Sin PII en payload de error

## 26. Prisma â€” errores frecuentes (no filtrar al cliente)

| CÃ³digo Prisma (ejemplo) | Respuesta cliente | Log interno |
|-------------------------|-------------------|-------------|
| `P2002` unique | 409 CONFLICT + code | Incluir tabla/campo sin valor Ãºnico en claro si es sensible |
| `P2025` not found | 404 | ok |
| `P2003` FK | 400 o 409 segÃºn caso | detalle tÃ©cnico solo server |
| Resto genÃ©rico | 500 INTERNAL | `code` interno + requestId |

## 27. fetch() en servidor â€” matriz de fallo

| SÃ­ntoma | Tratamiento |
|---------|-------------|
| `AbortError` | Timeout; mensaje â€œservicio lentoâ€ |
| HTTP 5xx proveedor | Reintento si idempotente; si no, fallar claro |
| HTTP 429 proveedor | Respetar `Retry-After` si existe |

## 28. HTML estÃ¡tico / marketing

- Formulario netlify-like: mensaje de error visible sin JS obligatorio si el HTML lo permite.

## 29. CSV / export masivo

- Si falla a mitad: no dejar archivo parcial sin aviso; transacciÃ³n o chunk con reporte de filas fallidas.

## 30. Optimistic UI rollback

- Al confirmar error del servidor: revertir estado local y mostrar error; no dejar UI â€œexitosaâ€ falsa.

## 31. NavegaciÃ³n Next tras error de mutaciÃ³n

- `router.refresh()` tras Ã©xito; en error, no invalidar cache de Ã©xito inexistente.

## 32. Cookies / sesiÃ³n expirada

- 401 en API + en cliente redirigir a login con `returnUrl` sanitizado (open redirect skill `security-owasp-hardening`).

## 33. LÃ­mite de concurrencia propio

- `503` + `Retry-After` si el servicio se protege a sÃ­ mismo bajo carga (degradaciÃ³n controlada).

## 34. Feature flag fallando closed

- Si flag provider cae: decidir default **fail-closed** vs **fail-open** por criticidad; documentar.

## 35. Multi-step wizard

- Persistir paso y errores por paso; al volver atrÃ¡s no perder mensajes sin razÃ³n.

## 36. Doble submit botÃ³n

- Deshabilitar botÃ³n al enviar; re-habilitar en error; idempotencia en servidor.

## 37. Errores en SSR que rompen pÃ¡gina entera

- Acotar con boundaries por layout; error global solo para catÃ¡strofe.

## 38. ImÃ¡genes remotas rotas

- `onError` placeholder; no loop infinito de reintentos.

## 39. Audio / video

- Mensaje si codec no soportado; fallback texto.

## 40. InternacionalizaciÃ³n RTL

- Iconos de error que no dependan de direcciÃ³n LTR solamente.

## 41. Offline (PWA)

- Cola local de mutaciones con estado â€œpendiente / errorâ€; resoluciÃ³n manual o sync.

## 42. CLI / scripts

- CÃ³digo de salida distinto de 0; stderr para errores; no tragar excepciones en scripts CI.

## 43. Cron job fallido

- Marcar job `failed` con razÃ³n; alerta si tasa de fallo > umbral.

## 44. MigraciÃ³n fallida al deploy

- Rollback imagen + instrucciÃ³n DB forward-fix; no â€œdejar migraciÃ³n a mediasâ€ sin runbook.

## 45. Cache stale con error

- Si revalidaciÃ³n falla: servir stale con banner â€œdatos pueden estar desactualizadosâ€ solo si negocio lo acepta.

## 46. Socket timeout en DB

- Mensaje 503 genÃ©rico; circuit breaker hacia DB en capa superior si existe.

## 47. Jest / Vitest â€” assert de error

- `await expect(p).rejects.toMatchObject({ code: 'â€¦' })` alineado al contrato.

## 48. Playwright â€” assert de error visible

- `getByRole('alert')` o texto accesible; no depender solo de color.

## 49. Storybook (si existe)

- Story â€œError stateâ€ obligatoria para componentes de datos.

## 50. DocumentaciÃ³n

- Tabla en README: columna `code`, HTTP, significado, acciÃ³n usuario.

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md)
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md)
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md)

