# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\GUIA-MODELOS-LIMITADOS.md

---

# GuÃ­a: modelos menos capaces y skills largas

## Respuesta corta

- **SÃ­**, las skills las puede usar cualquier modelo que Cursor inyecte en el contexto: son texto markdown.
- **Pero** un modelo pequeÃ±o o con poco contexto **no aprovecharÃ¡** un compendio gigante si intentas cargar todo a la vez: se pierde precisiÃ³n o se ignora mitad del texto.

## Estrategia recomendada (humano + modelo â€œdÃ©bilâ€)

1. **No** pegar `CATALOGO-COMPLETO.md` entero en el chat.
2. Elegir **1â€“3 skills** por tarea (tabla rÃ¡pida abajo).
3. Leer **solo** el `SKILL.md` de cada una (suele ser lo primero que Cursor adjunta cuando la skill matchea).
4. Abrir `reference.md` **solo** si hace falta detalle (pagos, migraciones, errores avanzados).
5. Si hace falta mÃ¡s detalle sin alargar el chat: como mÃ¡ximo **2â€“3** archivos de `compendio-maestro/volumenes/VOL-NNN-*.md` indicados en [volumenes/INDICE-VOLUMENES.md](volumenes/INDICE-VOLUMENES.md), nunca los 40 a la vez.

## Rutas mÃ­nimas por tipo de tarea

| Tarea | Leer primero |
|-------|----------------|
| Arreglar bug UI | `frontend-ui-motion-2026/SKILL.md` |
| Arreglar bug API | `backend-api-solid/SKILL.md` + si errores confusos â†’ `errors-resilience-fullstack/SKILL.md` |
| Pagos / Stripe | `ecommerce-stripe-stores/SKILL.md` |
| Errores / toasts / 500 | `errors-resilience-fullstack/SKILL.md` |
| Tests | `testing-qa-ci-comprehensive/SKILL.md` |
| Git | `github-workflow-backups/SKILL.md` |

## Sobre â€œcontenido extremadamente largoâ€

- **Longitud â‰  calidad** para modelos dÃ©biles: demasiados tokens diluyen la atenciÃ³n.
- Esta biblioteca mezcla: **`SKILL.md` relativamente corto** (Ã³rdenes claras) + **`reference.md` largo** (detalle) + **compendio** (Ã­ndice y checklists).
- Si necesitas **un solo archivo enorme** para archivar fuera de Cursor, mejor exportar la carpeta a PDF/zip; dentro del IDE lo Ãºtil es **estructura jerÃ¡rquica**.

## CÃ³mo pedirlo en el chat para modelos dÃ©biles

Ejemplo de instrucciÃ³n:

> Usa solo la skill `errors-resilience-fullstack`, lee su `SKILL.md` completo y no cargues el catÃ¡logo maestro. Implementa X siguiendo el contrato JSON de errores de esa skill.

## SeÃ±ales de que el modelo se â€œperdiÃ³â€

- Inventa nombres de `error.code` distintos en cada archivo.
- Devuelve 500 para validaciÃ³n.
- Propaga `e.message` de Prisma al cliente.

â†’ Volver a pegar **solo** la secciÃ³n â€œPrincipiosâ€ y â€œHTTP â€” reglasâ€ de `errors-resilience-fullstack/SKILL.md`.

