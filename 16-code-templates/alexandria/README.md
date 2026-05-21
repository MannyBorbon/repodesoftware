# Alexandria — motor de plantillas FE/BE/FS

Catálogo navegable por humanos y por IA sobre las plantillas en `16-code-templates/` y futuros capítulos en `chapters/`.

## Flujo recomendado

1. Lee el TL;DR en [`CONTRIBUTING.md`](./CONTRIBUTING.md) (ley local del motor).
2. Si la tabla [**#disparadores-reasoning**](./CONTRIBUTING.md#disparadores-reasoning) lo pide → [`AI-REASONING-ARCHITECT.md`](./AI-REASONING-ARCHITECT.md); si no → [`AI-GUIDE-FOR-MODELS.md`](./AI-GUIDE-FOR-MODELS.md).
3. [`INDEX.md`](./INDEX.md) → [`index.meta.yaml`](./index.meta.yaml) → capítulo en `chapters/` (cuando exista) → plantilla `.md` enlazada.

## Validación rápida

```powershell
cd 16-code-templates/alexandria
powershell -NoProfile -File ./scripts/check-alexandria.ps1
```

## RAG

Si usas `mcp-rag-local/`, re-indexa tras cambios grandes en `chapters/` o en `index.meta.yaml` (comando en README de esa carpeta).

## Golden path

Ver plan de biblioteca — escenario rate limit + Next (A17): enlaces desde [`INDEX.md`](./INDEX.md) cuando existan capítulos `BE-0xx` reales.

## Diagrama de lectura

Ver sección *Flujo de lectura (diagrama)* en el plan Cursor de Alexandria (Mermaid); opcionalmente copiar ese bloque aquí.
