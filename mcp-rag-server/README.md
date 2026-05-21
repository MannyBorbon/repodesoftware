# MCP RAG Server — Repositorio de Conocimiento

> **Nota:** Para un stack **sin nube** (embeddings + vectores solo en tu PC), usa en su lugar [`../mcp-rag-local/README.md`](../mcp-rag-local/README.md).

Servidor MCP que permite a **cualquier cliente compatible con MCP** (IDE, CLI o app que exponga herramientas al modelo) buscar semánticamente en el repositorio de conocimiento usando RAG (Retrieval Augmented Generation).

## Arquitectura

```
IDE o cliente MCP (cualquier modelo)
       ↓ llama herramienta search_knowledge_base
Servidor MCP (este proyecto, corre en tu PC)
       ↓ genera embedding de la pregunta
OpenAI text-embedding-ada-002
       ↓ busca vectores similares
pgvector en Supabase
       ↓ retorna fragmentos relevantes del repo
Modelo recibe contexto exacto inyectado automáticamente
```

## Setup inicial (hacer una sola vez)

### Paso 1 — Ejecutar SQL en Supabase
1. Ve a tu proyecto en supabase.com
2. Click en **SQL Editor** en el menú izquierdo
3. Pega el contenido de `supabase-setup.sql` y ejecuta

### Paso 2 — Crear archivo .env
```bash
cp .env.example .env
```
Llenar con tus valores reales:
- `SUPABASE_URL` — URL del proyecto Supabase
- `SUPABASE_SERVICE_ROLE_KEY` — Key de service_role (Settings → API)
- `OPENAI_API_KEY` — Tu API key de OpenAI
- `REPO_PATH` — Ruta al repo (default: D:\repo de software)

### Paso 3 — Instalar dependencias
```bash
npm install
```

### Paso 4 — Indexar el repo
```bash
npm run index
```
Esto lee todos los archivos .md, genera embeddings y los guarda en Supabase.
Costo estimado: menos de $0.05 en OpenAI para el repo completo.

### Paso 5 — Registrar el MCP en tu cliente

La ruta y el formato del archivo de configuración **dependen del cliente MCP** (suelen estar en carpeta de configuración del usuario o del proyecto). Abre la documentación de **tu** herramienta y busca "MCP servers" / "Model Context Protocol"; allí verás dónde registrar `command`, `args` y variables de entorno apuntando a `server.js`.

Ejemplo genérico de entrada:

```json
{
  "mcpServers": {
    "repo-knowledge-base": {
      "command": "node",
      "args": ["D:\\repo de software\\mcp-rag-server\\server.js"],
      "env": {
        "SUPABASE_URL": "tu_url",
        "SUPABASE_SERVICE_ROLE_KEY": "tu_service_role_key",
        "OPENAI_API_KEY": "tu_openai_key"
      }
    }
  }
}
```

## Re-indexar cuando agregues archivos
```bash
npm run index
```

## Herramientas disponibles para el modelo

| Herramienta | Cuándo suele usarse |
|-------------|---------------------|
| `search_knowledge_base` | Cuando necesita referencia de código, patrones, errores comunes |
| `list_knowledge_files` | Para ver qué temas están documentados |
