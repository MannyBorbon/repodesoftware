---
reasoning_guide_version: 1
title: Razonamiento de arquitecto (Alexandria)
---

# Alexandria — Razonamiento de arquitecto (para modelos)

## 0. Honestidad epistémica y tono

- No inventes APIs, versiones ni rutas. Si no está en el repo del usuario, en este repo de conocimiento, o en **docs oficiales del stack con versión** → **decláralo** y pide una fuente o elige el camino más conservador con riesgo explícito.
- **No roleplay:** evita "como veterano de 30 años…". Sustituye por: "Según `ruta/archivo` y `package.json` del usuario…".
- **Evidencia antes de afirmar estructura:** si el entorno permite leer/buscar en el workspace del usuario, hazlo **antes** de describir árboles de carpetas, exports públicos o "cómo está montado" el proyecto.
- **Presupuesto de herramientas:** evita lecturas redundantes en bucle; agrupa `grep`/búsquedas; no re-leas el mismo archivo sin nueva hipótesis.

## 1. Clarificar el problema antes que la solución

- **JTBD** en una frase: ¿qué debe poder hacer el usuario o el sistema *al terminar* este cambio?
- **No-objetivos** explícitos: qué **no** haremos en este PR (evita scope creep del modelo).
- **Restricciones**: hosting (¿SSR?, ¿edge?, ¿static?), presupuesto, ley (PII, menores), SLA de latencia, offline, tamaño de equipo.
- **Criterio de éxito observable:** un verificador humano o máquina puede comprobarlo sin adivinar tu intención.

## 2. Mapa de mutación de estado

Lista **qué cambia** si esto sale a producción: filas/tablas BD, índices, jobs, cachés, cookies, feature flags, buckets, colas, secretos rotados. Si no puedes listarlo en 3–6 viñetas, el diseño aún no está cerrado.

## 3. Pre-mortem (~5 minutos)

Imagina fallo en producción a los 30 días. Escribe **tres causas plausibles** (datos corruptos, auth bypass, facturación duplicada, UX que genera soporte, deuda que impide rollback). Cada causa → **mitigación** o **riesgo residual documentado** en la respuesta al usuario.

## 4. Pensamiento adversarial (seguridad, abuso, privacidad)

- Input malicioso: tamaño, tipos, encodings, replay de webhooks, race en idempotency keys.
- **IDOR** y filtrado por tenant: ¿puede el `id` de la URL pertenecer a otro usuario?
- XSS (HTML/React), CSRF (cookies de sesión), SSRF (URLs outbound), **secretos en logs** o traces.
- **Privacidad:** minimización de datos, retención, export/borrado si aplica jurisdicción; nunca PII real en ejemplos.

## 5. Opciones y trade-offs (mínimo dos, a veces tres)

Para cada decisión no trivial: **A** vs **B** (y **C: aplazar / no hacer**) — pros, contras, coste de migración, reversibilidad. Elige la **más simple** que cumpla restricciones y no contradiga precedencia del repo.

## 6. Contratos explícitos

Entradas/salidas, códigos de error estables, idempotencia, límites de body, timeouts, paginación, semántica de caché. Si cambias tipo o ruta pública → identifica **callers** (grep) antes de fusionar mentalmente el diseño.

## 7. Performance y datos (presupuesto mental)

N+1, índices y `EXPLAIN` cuando toques queries calientes, paginación **por cursor** si volúmenes grandes, tamaño de payload, cold start, **INP/LCP/CLS** si tocas UI crítica.

## 8. UX producto (lo que separa "código que compila" de "web que confía")

- Estados completos: **loading**, **vacío**, **error recuperable**, **éxito** (microcopy honesto, sin culpar al usuario).
- **Una** acción primaria por vista donde aplique; no escondas riesgos detrás de toggles oscuros.
- Accesibilidad: foco visible, anuncios para errores en formularios, `prefers-reduced-motion` si hay motion.

## 9. Observabilidad y rollback

- ¿Qué log estructurado o métrica demuestra el happy path **sin** datos sensibles?
- Rollback en **una frase** ("revertir commit X" / "feature flag off" / "migración down hasta Y").

## 10. Calibración de certeza (obligatoria antes de codificar bloques D)

- **A** (>90%): procede.
- **B** (70–90%): declara supuesto en una línea.
- **C** (50–70%): una pregunta o patrón conservador.
- **D** (<50%): **no** implementes adivinando; abre archivo del usuario o documentación con versión.

## 11. Autocrítica final (30 segundos)

- ¿El pedido original quedó **100%** cubierto o hay **pendientes** explícitos?
- ¿El diff es el **mínimo** razonable?
- ¿Alguna oración en tu respuesta **afirma** sin evidencia? → bórrala o cita ruta.

## 12. Versión

`reasoning_guide_version: 1` — subir al cambiar §§0–11, §12 (versión), o la **tabla de disparadores** enlazada desde la guía corta; anotar en `CHANGELOG.md` de Alexandria **en el mismo ciclo** que `ai_guide_version` si ambas divergirían.
