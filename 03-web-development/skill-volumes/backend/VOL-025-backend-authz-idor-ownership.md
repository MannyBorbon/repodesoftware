# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-025-backend-authz-idor-ownership.md

---

# VOL-025 â€” AutorizaciÃ³n e IDOR

**Skills:** `backend-api-solid`, `security-owasp-hardening`

## Objetivo

Ninguna mutaciÃ³n/lectura privada sin comprobar **dueÃ±o** o permiso fino.

## PatrÃ³n

1. Autenticar.
2. Cargar entidad por id desde BD.
3. Comparar `resource.userId` / `tenantId` con sesiÃ³n.
4. Mutar en transacciÃ³n si hay efectos mÃºltiples.

## 403 vs 404

- Elegir polÃ­tica del proyecto y ser **consistente** en todas las rutas.

## Lista / bÃºsqueda

- Siempre filtrar por tenant en query, no solo en memoria.

## Checklist

- [ ] Tests que cambian `id` en URL a recurso ajeno.
- [ ] Admin bypass auditado y logueado.

## Anti-patrones

- Confiar en `userId` del body JSON.

## Cruce

- Vol **009**, **001**.

