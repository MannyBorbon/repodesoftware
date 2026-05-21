# Checklists — Listas de Verificación para IA

> Estas listas son para usar **ANTES de considerar una tarea terminada**.
> La IA debe revisarlas antes de entregar cualquier código, diseño o configuración.

## Checklists disponibles

| Archivo | Cuándo usar |
|---------|-------------|
| [01-code-review.md](./01-code-review.md) | Antes de hacer commit o abrir un PR |
| [02-api-design.md](./02-api-design.md) | Al diseñar o modificar endpoints de API |
| [03-security.md](./03-security.md) | Para cualquier código que maneje auth, datos o inputs externos |
| [04-deployment.md](./04-deployment.md) | Antes de hacer deploy a staging o producción |
| [05-performance.md](./05-performance.md) | Para features con requisitos de rendimiento |
| [06-database.md](./06-database.md) | Al crear o modificar schemas, queries o migraciones |

## Cómo usarlos

```
La IA debe auto-verificar estos checklists antes de entregar trabajo:

1. Al completar una feature → 01-code-review.md
2. Al crear endpoints → 02-api-design.md
3. Si hay auth o datos → 03-security.md
4. Al preparar deploy → 04-deployment.md
5. Si hay requirements de velocidad → 05-performance.md
6. Si hay cambios en BD → 06-database.md
```
