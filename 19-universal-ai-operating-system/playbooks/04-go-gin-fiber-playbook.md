# Playbook — Go (Gin/Fiber)

## Instrucciones

1. Definir contratos JSON estrictos.
2. Validar request payload antes de lógica.
3. Middleware para auth, rate limit y request ID.
4. Separar handlers, services y repositories.

## Código base (referencia ejecutable)

```go
type ApiError struct {
  Code      string `json:"code"`
  Message   string `json:"message"`
  RequestID string `json:"requestId"`
}

type CreateUserInput struct {
  Email string `json:"email" validate:"required,email"`
  Name  string `json:"name" validate:"required,min=2"`
}
```

## Validación mínima

- `go test ./...`
- `go vet ./...`

## CI/CD mínimo

- Unit tests + build + security lint.
- Artifact inmutable por release.

## Runbook (error spike 5xx)

1. Identificar ruta y despliegue asociado.
2. Correlacionar logs por request ID.
3. Activar rollback de binario.
4. Abrir postmortem si afecta SLO.

## Checklist

- [ ] Middleware de seguridad activo.
- [ ] Contratos JSON consistentes.
- [ ] Timeouts en client HTTP.
- [ ] Métricas RED exportadas.

## Rollback

1. Revertir binario a versión previa.
2. Reiniciar servicio.
3. Verificar endpoints críticos.
