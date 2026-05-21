# BACKUP Y GIT — PROTOCOLO AUTOMÁTICO

> Regla base: si no está en GitHub, no existe.

## Cuándo hacer commit + push (triggers automáticos)

Cuando el usuario diga "listo", "funciona", "terminé", "siguiente":
```
Si hay cambios sin commitear → preguntar:
"¿Hacemos commit de lo que terminamos?
 Sugerencia: git commit -m 'feat(scope): descripción'"
```

Cuando el usuario diga "voy a refactorizar":
```
Antes de proceder → ejecutar:
git add -A && git commit -m "chore: checkpoint before refactor"
git push origin [rama-actual]
```

## Frecuencia obligatoria

```
COMMIT + PUSH inmediato:
  → Feature funcional terminado
  → Bug resuelto
  → Schema de Prisma modificado
  → Antes de cualquier cambio arriesgado

COMMIT al terminar cada sesión (mínimo):
  → Aunque esté incompleto → prefijo "wip:"
  → git commit -m "wip(auth): login form in progress"
```

## Estructura de ramas

```
main        → producción. NUNCA commitear directo.
develop     → integración de features
feature/xxx → desarrollo de feature
fix/xxx     → corrección de bug
hotfix/xxx  → fix urgente en main
```

## Convención de mensajes de commit

```
feat(scope):     nuevo feature
fix(scope):      bug resuelto
style(scope):    solo UI/CSS
refactor(scope): sin cambio funcional
test(scope):     tests
docs(scope):     documentación
chore(scope):    config/deps
wip(scope):      trabajo incompleto
hotfix(scope):   fix urgente en prod

Ejemplos:
git commit -m "feat(auth): add Google OAuth login"
git commit -m "fix(cart): correct total with discounts"
git commit -m "wip(checkout): stripe integration pending"
```

## Al hacer deploy a producción

```
git checkout main
git merge develop --no-ff
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin main --tags
```

## Checklist semanal de backup

```
[ ] Todos los proyectos en activos\ tienen push en GitHub
[ ] La rama develop está actualizada
[ ] No hay ramas de features terminados sin mergear
[ ] Tags de versión creados para cada release
[ ] .env.example actualizado con nuevas variables (sin valores reales)
```
