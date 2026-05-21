# Playbook — JS/TS (Next.js + Node/Express)

## Instrucciones

1. Inicializar `TypeScript strict`.
2. Definir contrato de errores estable (`code`, `message`, `requestId`).
3. Aplicar validación con Zod en todos los boundaries.
4. Asegurar AuthN/AuthZ por recurso.

## Código base (referencia ejecutable)

```ts
import { z } from "zod";

export const CreateUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
});

export type ApiError = {
  code: string;
  message: string;
  requestId: string;
};
```

## Validación mínima

- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run build`

## CI/CD mínimo

- Lint + typecheck + tests + build.
- Security scan de dependencias.
- Bloqueo de merge en fallo.

## Runbook (incidente API 5xx)

1. Revisar tasa de error y endpoint afectado.
2. Correlacionar por `requestId`.
3. Activar mitigación (feature flag / degradación).
4. Rollback si no baja en 15 min.

## Checklist

- [ ] Input validado.
- [ ] Error contract uniforme.
- [ ] Logs sin PII.
- [ ] RBAC/ownership verificado.

## Rollback

1. Revertir release anterior.
2. Invalidar cachés si cambia payload.
3. Confirmar recuperación de SLO.
