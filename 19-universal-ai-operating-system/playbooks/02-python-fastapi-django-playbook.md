# Playbook — Python (FastAPI/Django)

## Instrucciones

1. Usar `Pydantic` para validación de entrada/salida.
2. Estandarizar errores con `code` y `message`.
3. Separar capa de servicio de capa HTTP.
4. Aplicar permisos por recurso.

## Código base (referencia ejecutable)

```py
from pydantic import BaseModel, EmailStr

class CreateUserIn(BaseModel):
    email: EmailStr
    name: str

class ApiError(BaseModel):
    code: str
    message: str
    request_id: str
```

## Validación mínima

- `ruff check .`
- `mypy .`
- `pytest -q`

## CI/CD mínimo

- Lint, tipos, tests, build Docker.
- Escaneo de dependencias y secretos.

## Runbook (degradación de latencia)

1. Identificar endpoint con p95 degradado.
2. Revisar queries lentas y pool DB.
3. Aplicar límite temporal o caché.
4. Rollback si se mantiene fuera de SLO.

## Checklist

- [ ] Schemas de entrada/salida definidos.
- [ ] Permisos por ownership.
- [ ] Timeouts en llamadas externas.
- [ ] Logging estructurado.

## Rollback

1. Desplegar imagen previa.
2. Revertir migración solo si compatible.
3. Verificar healthchecks.
