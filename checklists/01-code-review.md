# Checklist: Code Review / Revisión de Código

> Usar antes de hacer commit, abrir PR o entregar código.

---

## ✅ Correctitud

- [ ] El código hace lo que se pidió — no más, no menos
- [ ] Todos los edge cases están cubiertos (null, empty, max values, concurrencia)
- [ ] Los errores se manejan explícitamente — no hay `catch(e) {}` vacíos
- [ ] Las operaciones asíncronas tienen await o manejo de promesas
- [ ] No hay lógica de negocio incorrecta o asunciones sin validar

---

## ✅ Código Limpio

- [ ] Los nombres de variables/funciones/clases son descriptivos y precisos
- [ ] No hay magic numbers — usa constantes con nombre
- [ ] No hay código comentado o dead code
- [ ] Cada función tiene una sola responsabilidad (≤ 20 líneas idealmente)
- [ ] No hay duplicación de código (DRY)
- [ ] La profundidad de anidamiento es ≤ 3 niveles (guard clauses si es necesario)
- [ ] Los comentarios explican el POR QUÉ, no el QUÉ

---

## ✅ Seguridad

- [ ] Todo input del usuario está validado antes de procesarse
- [ ] No hay secrets, API keys o passwords hardcodeados
- [ ] Las queries SQL usan parámetros (no concatenación)
- [ ] Los datos sensibles no aparecen en logs
- [ ] Las verificaciones de autorización están presentes en cada endpoint protegido

---

## ✅ Tests

- [ ] Hay tests para el nuevo código (unitarios y/o de integración)
- [ ] Los tests cubren el happy path Y los casos de error
- [ ] Los tests tienen nombres descriptivos (`should return null when user not found`)
- [ ] Los tests no dependen de orden de ejecución ni de estado compartido
- [ ] Los mocks son apropiados (no mockeando lo que se está probando)

---

## ✅ Performance

- [ ] No hay queries N+1 (usa joins o data loaders)
- [ ] Las operaciones que pueden ir en paralelo usan `Promise.all`
- [ ] No hay cálculos costosos en el hot path sin cachear
- [ ] Los assets/imágenes están optimizados si aplica

---

## ✅ Compatibilidad y Estándares

- [ ] El código sigue el estilo del proyecto existente
- [ ] TypeScript: sin `any` implícito, sin `@ts-ignore` sin justificación
- [ ] No hay breaking changes sin versionar (API, tipos exportados)
- [ ] Las dependencias nuevas están justificadas (¿se puede hacer sin ellas?)

---

## ✅ Documentación

- [ ] Las funciones/métodos públicos tienen JSDoc/docstring
- [ ] El README del módulo está actualizado si cambió algo importante
- [ ] Los cambios de API están documentados en CHANGELOG o OpenAPI spec

---

## ✅ Observabilidad

- [ ] Los eventos importantes se loguean con el nivel correcto (info/warn/error)
- [ ] Los logs incluyen contexto suficiente para debuggear (IDs, estado relevante)
- [ ] Los errores inesperados se capturan y reportan (Sentry, etc.)

---

## 🚀 Antes del merge

```
[ ] CI/CD pasa (todos los checks en verde)
[ ] El PR tiene descripción clara (qué, por qué, cómo testear)
[ ] Reviewer designado
[ ] No hay conflictos con la rama base
[ ] Feature flags configurados si el cambio es arriesgado
```
