# MCP RAG local (máxima calidad sin nube)

Stack **100 % en tu máquina** tras la primera descarga del modelo ONNX:

| Capa | Tecnología |
|------|------------|
| Embeddings | **Transformers.js** (`@xenova/transformers`) — ONNX en CPU |
| Modelo por defecto | `Xenova/all-MiniLM-L6-v2` (384d, rápido). Cambiable por `XENOVA_EMBEDDING_MODEL` |
| Búsqueda vectorial | Similitud coseno sobre vectores normalizados |
| Búsqueda léxica | **MiniSearch** (tolerancia a typos / prefijos) |
| Fusión | **RRF** (Reciprocal Rank Fusion) entre listas texto + vector |

No usa Supabase, OpenAI ni Gemini. Opcional: variable `TRANSFORMERS_CACHE` apunta a carpeta de caché de modelos.

## Requisitos

- **Node.js 20+**
- RAM suficiente para cargar el modelo (~200–500 MB según modelo)
- La **primera** ejecución de `npm run index` descarga pesos desde Hugging Face (necesitas internet solo esa vez, salvo que copies la caché)

## Ajuste al hardware (automático)

En este equipo **no conviene** el “modelo más grande posible”: en CPUs modestas (pocos núcleos, sin GPU dedicada) lo óptimo es **menos trabajo de embedding** y **búsqueda híbrida más barata**, manteniendo buena calidad con **MiniLM + RRF**.

Al arrancar `server.mjs` o `npm run index`, se ejecuta `applyHardwareDefaults()`:

| Tier (auto o `LOCAL_RAG_HARDWARE_TIER`) | Típico | Chunks (palabras) | Vecinos híbrido | Resultados por defecto |
|----------------------------------------|--------|-------------------|-----------------|------------------------|
| **low** | Pentium/Celeron, poca RAM, portátil básico | ~540 / overlap 28 | 14 + 14 | 6 |
| **balanced** | mayoría de PCs | 400 / 36 | 18 + 18 | 8 |
| **high** | muchos núcleos + RAM alta | 340 / 42 | 24 + 24 | 8 |

Comprueba tu perfil:

```bash
npm run detect-hardware
```

Forzar manualmente (p. ej. si la detección falla): `LOCAL_RAG_HARDWARE_TIER=low` en `.env`.

**Importante:** si cambias `RAG_CHUNK_*`, vuelve a ejecutar `npm run index` para regenerar `chunks.jsonl`.

## Instalación

```bash
cd mcp-rag-local
cp .env.example .env
# Edita REPO_PATH si tu repo no está en D:\repo de software
npm install
npm run index
```

`npm run index` genera `data/chunks.jsonl` y `data/meta.json` (no se commitean).

## Registrar el MCP (cliente genérico)

Comando: `node`  
Args: ruta absoluta a `mcp-rag-local/server.mjs`  
Cwd: carpeta `mcp-rag-local` (recomendado) o sin cwd si usas rutas absolutas en args.

Ejemplo de entrada MCP:

```json
{
  "mcpServers": {
    "repo-knowledge-local": {
      "command": "node",
      "args": ["D:\\repo de software\\mcp-rag-local\\server.mjs"]
    }
  }
}
```

Tras cada `git pull` del repo de conocimiento: vuelve a ejecutar `npm run index` y **reinicia** el cliente MCP para recargar memoria (el servidor cachea el índice en RAM).

## Herramientas MCP

| Herramienta | Uso |
|-------------|-----|
| `search_knowledge_base` | Pregunta en lenguaje natural → fragmentos híbridos |
| `list_knowledge_files` | Lista rutas `.md` indexadas |
| `knowledge_index_meta` | Modelo, dimensión, fecha de indexación |

## Siguiente nivel (opcional, no implementado aquí)

- **Re-ranking cruzado** local (cross-encoder ONNX) sobre los top-20 antes de devolver al LLM.
- **Ollama** solo para embeddings (`nomic-embed-text`) manteniendo el mismo JSONL (haría falta otro adaptador de dimensiones y re-index).
- Incluir `09-awesome-lists` en el indexador quitándolo de `EXCLUDED_DIRS` en `lib/chunker.mjs` (más ruido y tiempo de index).
