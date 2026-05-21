# 15 â€” AI Operating Guide / GuÃ­a de OperaciÃ³n para IAs

> GuÃ­a completa para que cualquier IA construya software de calidad, maneje errores correctamente,
> evite loops de correcciÃ³n, y opere con la metodologÃ­a de **Claude Sonnet 4.5+ con Extended Thinking**.

---

## Â¿Para quÃ© sirve esta guÃ­a?

Esta guÃ­a existe porque las IAs sin un protocolo de operaciÃ³n definido:
- Entran en **loops de correcciÃ³n infinitos** (arreglan A, rompen B, arreglan B, rompen A...)
- Generan **cÃ³digo que nunca se probÃ³** mentalmente antes de escribirlo
- **No loguean errores** de forma Ãºtil (o loguean demasiado o muy poco)
- **Alucinan fixes** en lugar de diagnÃ³sticar la causa raÃ­z
- **Se quedan sin contexto** y pierden el hilo de lo que estaban haciendo

---

## Archivos en esta secciÃ³n

| Archivo | QuÃ© enseÃ±a |
|---------|-----------|
| [01-build-without-errors.md](./01-build-without-errors.md) | Protocolo para escribir cÃ³digo correcto desde el inicio |
| [02-error-logging.md](./02-error-logging.md) | Sistema completo de logging: estructura, niveles, contexto |
| [03-common-errors-fixes.md](./03-common-errors-fixes.md) | CatÃ¡logo de errores frecuentes con causa raÃ­z y fix definitivo |
| [04-error-resolution-protocol.md](./04-error-resolution-protocol.md) | QuÃ© hacer exactamente cuando aparece un error |
| [05-anti-loop-strategies.md](./05-anti-loop-strategies.md) | CÃ³mo detectar y salir de loops de correcciÃ³n |
| [06-claude-thinking-methodology.md](./06-claude-thinking-methodology.md) | CÃ³mo Claude Sonnet con Extended Thinking razona y actÃºa |
| [07-task-decomposition.md](./07-task-decomposition.md) | CÃ³mo dividir tareas grandes cuando hay lÃ­mite de tokens/contexto |
| [08-live-errors-and-fixes-registry.md](./08-live-errors-and-fixes-registry.md) | Registro vivo para errores nuevos no documentados, con causa raÃ­z, fix y prevenciÃ³n |

---

## Regla de oro de esta guÃ­a

```
ANTES de escribir cÃ³digo â†’ razona 3 capas:
  1. Â¿QuÃ© EXACTAMENTE se necesita? (sin asumir)
  2. Â¿QuÃ© puede FALLAR? (casos extremos, tipos, estado)
  3. Â¿CÃ³mo VERIFICO que funciona? (tests mentales)

SI hay un error â†’ sigue el protocolo:
  1. LEE el error completo (no solo la primera lÃ­nea)
  2. IDENTIFICA la causa raÃ­z (no el sÃ­ntoma)
  3. HAZ UN FIX y VERIFICA que resuelve sin romper nada mÃ¡s
  4. Si el mismo error persiste 2 veces â†’ PARA y replantea desde cero

NUNCA:
  â†’ Apliques el mismo fix dos veces esperando resultado diferente
  â†’ Arregles sÃ­ntomas sin entender la causa
  â†’ Generes cÃ³digo sin leer el contexto existente
  â†’ Supongas que algo funciona sin verificarlo
```


| [10-skills-migration-matrix.md](./10-skills-migration-matrix.md) | Matriz canónica de migración de skills Cursor -> repo |
| [skills-orchestration/README.md](./skills-orchestration/README.md) | Índice de orquestación y rutas por dominio para volúmenes migrados |
| [11-skills-migration-audit-report.md](./11-skills-migration-audit-report.md) | Auditoría anti-duplicación y trazabilidad de migración |

