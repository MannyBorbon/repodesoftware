# Playbook — .NET (ASP.NET Core)

## Instrucciones

1. Validación de modelos en API boundary.
2. Manejo de errores con middleware global.
3. AuthN/AuthZ con policies por recurso.
4. Logging estructurado con correlation ID.

## Código base (referencia ejecutable)

```csharp
public record ApiError(string Code, string Message, string RequestId);

public record CreateUserRequest(
    [property: EmailAddress] string Email,
    [property: MinLength(2)] string Name
);
```

## Validación mínima

- `dotnet test`
- `dotnet build`

## CI/CD mínimo

- Build + tests + dependency scan.
- Gate de calidad bloqueante para merge.

## Runbook (degradación de dependencia externa)

1. Confirmar timeout/fallo en proveedor.
2. Activar fallback y retry con backoff.
3. Deshabilitar feature afectada si es no crítica.
4. Rollback en caso de impacto sostenido.

## Checklist

- [ ] Policy-based authorization aplicada.
- [ ] Error contract uniforme.
- [ ] Healthchecks configurados.
- [ ] Logs sin secretos.

## Rollback

1. Revertir deployment slot.
2. Verificar health + smoke tests.
3. Confirmar recuperación de métricas.
