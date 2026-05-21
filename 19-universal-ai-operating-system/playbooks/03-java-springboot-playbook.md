# Playbook — Java (Spring Boot)

## Instrucciones

1. DTOs con validación (`javax.validation`).
2. Manejo global de excepciones (`@ControllerAdvice`).
3. Seguridad con Spring Security y RBAC.
4. Persistencia con transacciones explícitas.

## Código base (referencia ejecutable)

```java
public record ApiError(String code, String message, String requestId) {}

public record CreateUserRequest(
  @Email String email,
  @NotBlank String name
) {}
```

## Validación mínima

- `./mvnw test`
- `./mvnw verify`

## CI/CD mínimo

- Build + tests + static analysis.
- Policy check de dependencias críticas.

## Runbook (falla de proveedor externo)

1. Detectar incremento de timeouts.
2. Activar circuit breaker/fallback.
3. Degradar funcionalidad no crítica.
4. Revertir release si afecta flujo principal.

## Checklist

- [ ] Validaciones en DTO.
- [ ] Errores unificados.
- [ ] Seguridad por endpoint y recurso.
- [ ] Observabilidad (logs/metrics/traces).

## Rollback

1. Restaurar artefacto anterior.
2. Confirmar compatibilidad de schema.
3. Validar endpoints críticos.
