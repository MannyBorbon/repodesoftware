# Contribuir a Alexandria

## 1. Propósito y TL;DR (≤2 min)

Alexandria es el **motor de descubrimiento** de plantillas FE/BE/FS bajo `16-code-templates/alexandria/`: `INDEX.md` → `index.meta.yaml` → `chapters/` → plantillas `.md` hermanas. Las plantillas numeradas `01`… del README histórico pueden **no** coincidir con los archivos actuales en disco; el catálogo YAML refleja **lo que existe**.

- Guía IA: [`AI-GUIDE-FOR-MODELS.md`](./AI-GUIDE-FOR-MODELS.md) → razonamiento: [`AI-REASONING-ARCHITECT.md`](./AI-REASONING-ARCHITECT.md) si aplica tabla en [`#disparadores-reasoning`](./CONTRIBUTING.md#disparadores-reasoning).
- Validación: `pwsh ./scripts/check-alexandria.ps1` desde esta carpeta (o `node scripts/validate-meta.mjs` + cheque manual A15).
- **A19:** mantén `git remote` y push frecuente; **A20:** reserva `id` en `BACKLOG.md` antes de ramas largas; ticket `good-first-chapter` en BACKLOG.

## 2. Precedencia de fuentes

1. `AI-GLOBAL-RULES.md` y bloques normativos de `AI_SYSTEM_RULES.md`.
2. Manuales enterprise (`03-web-development/`, etc.) cuando contradigan un capítulo Alexandria.
3. Alexandria (`chapters/`, `INDEX`, `index.meta.yaml`) + plantillas enlazadas.
4. Snippets externos solo con `SECURITY-SNIPPETS.md` y licencia compatible.

## 3. SSOT (single source of truth)

| Tema | Canónico | Resumen permitido |
|------|-----------|---------------------|
| ¿Cuándo leer REASONING? | Este archivo, sección **Disparadores REASONING** + `<span id="disparadores-reasoning">` | `README.md` / `INDEX.md` ≤25 líneas + enlace `#disparadores-reasoning` |
| Slugs de ancla DoD | `schemas/CHAPTER-DOD-CHECKLIST.md` (`<span id="…">`) | Tabla en §7 |

## 4. IDs nuevos y reserva anti-colisión

- Formato `FE|BE|FS` + tres dígitos (`BE-010`). Huecos permitidos; **no** reutilizar IDs publicados (deprecar con `superseded_by`).
- **Reserva:** si la rama durará **>1 día** u oleada que consuma IDs, fila en `BACKLOG.md` con `id_propuesto`, `estado=listo` (DoR mínimo) y enlace al PR. **No** añadas `chapters/{id}-*.md` hasta reserva acordada. Si dos PRs chocan, gana reserva **mergeada** primero (ver **A20** en `BACKLOG.md`).

## 5. Nombre de archivo de capítulo

`chapters/{id-en-minúsculas}-{slug-kebab}.md` alineado al `id` del frontmatter.

## 6. Tags y aliases

- Mínimo **3** tags por ítem; usar prefijos (`stack:`, `domain:`, `pattern:`, `risk:`). Evitar tags vacíos tipo solo `web`.
- **Colisión de aliases:** antes de merge, buscar el alias en `index.meta.yaml`; no duplicar entre dos `id` activos sin ADR.

## 7. verification_pointer

Debe ser `ruta#fragmento` con destino real (`<span id="…">` en DoD o encabezado estable documentado). Tabla rápida:

| Destino habitual | Fragmento |
|------------------|-----------|
| DoD anclas | `schemas/CHAPTER-DOD-CHECKLIST.md#dod-anclas` |
| Superficie HTTP / errores | `#dod-be-errors` |

Incluir fila **Disparadores** ↔ `#disparadores-reasoning` ↔ `span` (§ siguiente).

## 8. Verificación local

Desde `16-code-templates/alexandria/`:

```powershell
powershell -NoProfile -File ./scripts/check-alexandria.ps1
```
(En máquinas con **PowerShell 7**, `pwsh -File ./scripts/check-alexandria.ps1` también sirve.)

Alternativa: `node scripts/validate-meta.mjs` luego script A15 manual (grep `disparadores-reasoning`). `npx ajv-cli validate -s schemas/index.meta.schema.json -d index.meta.yaml` también válido.

## 9. Grep de anclas y secretos

- Cada `verification_pointer` debe existir en el archivo destino.
- Patrones secretos mínimos: ver `SECURITY-SNIPPETS.md` y paso 3 de `check-alexandria.ps1`.

## 10. UTF-8, LF y enlaces

- Archivos bajo `alexandria/**`: UTF-8 sin BOM, finales de línea LF.
- Enlaces internos relativos con `/`.

## 11. Verbatim y snippets

Máx. **120** líneas consecutivas marcadas `<!-- verbatim-from: ruta -->` por capítulo; el resto parafraseo o `snippets/` con cabecera YAML (`source`, `chapter_id`, `why_snippet`).

## 12. DoR, data_classification y 2ª revisión

- DoR en `BACKLOG.md`. Clasifica `data_classification` (p. ej. `none`, `pii`, `payment`).
- PRs que tocan **payment**, **credentials**, webhooks HMAC o secretos: segunda revisión humana + etiqueta en PR «segunda revisión solicitada»; equipo de una persona → pausa 24h + self-review pegado en el PR.

## 13. Tamaño de PR y CHANGELOG

- Preferible ≤5 capítulos nuevos o un cambio de schema global por PR.
- Toda fusión que afecte contrato del motor: entrada en `CHANGELOG.md` (Keep a Changelog).

## 14. Partición de `index.meta.yaml`

Si supera ~2000 líneas **o** ~150 ítems: partición por prefijo o bump de `catalog_version` + ADR; objetivo validación AJV &lt;5s en laptop típica.

## 15. Enlaces rotos y rollback

Revisión trimestral sugerida de enlaces relativos. Rollback: `git revert` del merge + entrada `CHANGELOG`.

## 16. ADR

Decisiones de tags, partición o excepciones a enterprise: `adr/0001-….md` (ver `adr/README.md`). ADR globales del repo siguen en su carpeta habitual.

## 17. Guías para IA, disparadores y matriz de bumps

- Orden de lectura: `AI-GUIDE-FOR-MODELS.md` → (si aplica) `AI-REASONING-ARCHITECT.md` → `INDEX.md` → `index.meta.yaml` → capítulo → plantillas.
- Cualquier bump de `ai_guide_version` que toque el flujo debe revisarse contra `reasoning_guide_version`; mismo PR o commit atómico + `CHANGELOG`.

### Disparadores REASONING

<span id="disparadores-reasoning"></span>

<!-- SSOT: criterio canónico. README solo resume + enlace aquí. -->

#### Sí — abrir `AI-REASONING-ARCHITECT.md` antes de `INDEX.md` si cualquiera aplica

- Pagos, facturación, reembolsos, fraude, o secretos en servidor.
- Auth: sesiones, cookies, OAuth, JWT, MFA, recuperación de cuenta.
- Multi-tenant, roles, IDOR, listados filtrados por usuario.
- Webhooks, firmas, replay, idempotencia, colas.
- Migración o breaking change de datos/API/tipos compartidos FE/BE.
- Nuevo bounded context consumido por otros equipos.
- Bug/incidente con ≥2 hipótesis plausibles sin evidencia aún.
- Legal/privacidad: consentimiento, retención, export/borrado, menores.

#### No — basta guía corta + `INDEX.md` + capítulo si **todas** se cumplen

- Cambio local sin contratos ni datos compartidos.
- Capítulo DoD cerrado y stack alineado al del usuario.
- Corrección mecánica (typo, lint, copy/token ya definido).

#### Zona gris

Si dudas **>20 s** → lee REASONING (coste bajo vs. riesgo datos/seguridad).

### Matriz de bumps (`ai_guide_version` / `reasoning_guide_version`)

- **Solo guía corta — patch:** typos, sin cambiar pasos ni disparadores.
- **Solo REASONING — patch:** claridad sin cambiar criterios Sí/No.
- **Guía corta — minor:** nuevo ítem checklist o renumeración que no altere definición de disparadores.
- **REASONING — minor:** nuevas viñetas pre-mortem sin cambiar Sí/No.
- **Ambas — minor o major:** cambio en definición Sí/No/zona gris; explicar en `CHANGELOG` si **major**.

## 18. Sellado y plantilla PR MVP

- Sellado completo (10 pasos) según plan de biblioteca; sign-off humano en PR de cierre de oleada.
- **Plantilla PR MVP:** pegar en el cuerpo del PR la checklist de 5 ítems del plan (estructura: schemas+CONTRIBUTING+A14, ingest validado, README/INDEX, punteros en reglas raíz, CHANGELOG con desvíos o "sin desvíos").

## 19. Operación, continuidad (A19) y buena primera contribución (A20)

- **MVP vs oleada completa:** declarar modo en `CHANGELOG`/`BACKLOG`.
- **A19:** `origin` configurado; push tras merges; segundo clon opcional; export tar solo lectura desde tag.
- **A20:** filas `good-first-chapter` en `BACKLOG.md`; exclusión de temas payment/credentials en good-first.
- **Hallazgo de vuln no publicada:** canal privado primero; PR mínimo sin exploit en claro.
- **Onboarding ~45 min:** TL;DR → ejecutar `check-alexandria` → recorrer `INDEX` + un ítem meta → simular cierre de ticket en BACKLOG.

---

## Índice de secciones (referencia rápida)

1. Propósito / TL;DR — 2. Precedencia — 3. SSOT — 4. IDs / reserva — 5. Nombre archivo — 6. Tags / aliases — 7. verification_pointer — 8. Verificación local — 9. Grep — 10. UTF-8/LF — 11. Verbatim/snippets — 12. DoR / clasificación / 2ª revisión — 13. PR / CHANGELOG — 14. Partición YAML — 15. Links / rollback — 16. ADR — 17. Guías IA + disparadores + bumps — 18. Sellado + PR MVP — 19. Operación A19/A20.
