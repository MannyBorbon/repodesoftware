/**
 * MCP stdio: búsqueda híbrida local (vectores + texto) sobre chunks.jsonl
 */
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { existsSync } from 'fs'
import { config } from 'dotenv'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { loadChunksJsonl } from './lib/load-index.mjs'
import { buildMiniSearch, hybridSearch } from './lib/hybrid-search.mjs'
import { embedText } from './lib/embeddings.mjs'
import { applyHardwareDefaults } from './lib/hardware-profile.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
config({ path: join(__dirname, '.env') })
applyHardwareDefaults()

const DATA = process.env.LOCAL_INDEX_DIR || join(__dirname, 'data')
const MODEL = process.env.XENOVA_EMBEDDING_MODEL || 'Xenova/all-MiniLM-L6-v2'
const VEC_K = Number(process.env.RAG_VEC_K || 18)
const TEXT_K = Number(process.env.RAG_TEXT_K || 18)
const DEFAULT_LIMIT = Number(process.env.RAG_SEARCH_DEFAULT_LIMIT || 8)

let cache = null

async function getIndex() {
  if (cache) return cache
  const { chunks, meta } = await loadChunksJsonl(DATA)
  if (chunks.length === 0) {
    cache = { chunks: [], embeddings: [], ms: null, meta }
    return cache
  }
  const embeddings = chunks.map((c) => c.embedding)
  const ms = buildMiniSearch(chunks)
  cache = { chunks, embeddings, ms, meta }
  return cache
}

const server = new McpServer({
  name: 'repo-knowledge-local',
  version: '1.0.0',
})

server.tool(
  'search_knowledge_base',
  'Búsqueda híbrida LOCAL en el repo de conocimiento (embeddings ONNX + texto BM25-like). Sin APIs externas tras indexar.',
  {
    query: z.string().describe('Pregunta o tema'),
    limit: z.number().optional().default(DEFAULT_LIMIT).describe('Número de fragmentos a devolver'),
  },
  async ({ query, limit = DEFAULT_LIMIT }) => {
    try {
      const { chunks, embeddings, ms, meta } = await getIndex()
      if (!chunks.length || !ms) {
        return {
          content: [
            {
              type: 'text',
              text:
                'Índice vacío o no encontrado. Ejecuta en mcp-rag-local: `npm install` y luego `npm run index` (primera vez descarga el modelo ONNX).',
            },
          ],
        }
      }
      const qVec = await embedText(query, MODEL)
      const mergedIds = hybridSearch(ms, query, qVec, embeddings, VEC_K, TEXT_K)
      const picked = mergedIds.slice(0, limit).map((id) => chunks[Number(id)])

      if (picked.length === 0) {
        return {
          content: [{ type: 'text', text: `Sin resultados para: "${query}"` }],
        }
      }

      const header = meta
        ? `# Búsqueda local (${meta.modelId}, híbrido RRF)\nPregunta: "${query}"\n\n`
        : `# Búsqueda local\nPregunta: "${query}"\n\n`

      const body = picked
        .map((chunk, i) => {
          return (
            `## ${i + 1} — ${chunk.file}${chunk.heading ? ` › ${chunk.heading}` : ''}\n\n` +
            `${chunk.content}`
          )
        })
        .join('\n\n---\n\n')

      return {
        content: [{ type: 'text', text: header + body }],
      }
    } catch (error) {
      return {
        content: [{ type: 'text', text: `Error: ${error.message}` }],
        isError: true,
      }
    }
  }
)

server.tool(
  'list_knowledge_files',
  'Lista archivos únicos presentes en el índice local.',
  {},
  async () => {
    try {
      const { chunks } = await getIndex()
      const unique = [...new Set(chunks.map((c) => c.file))].sort()
      if (unique.length === 0) {
        return {
          content: [
            {
              type: 'text',
              text: 'No hay índice. Ejecuta `npm run index` en la carpeta mcp-rag-local.',
            },
          ],
        }
      }
      return {
        content: [
          {
            type: 'text',
            text: `# Archivos en índice local\n\n${unique.map((f) => `- ${f}`).join('\n')}`,
          },
        ],
      }
    } catch (error) {
      return {
        content: [{ type: 'text', text: `Error: ${error.message}` }],
        isError: true,
      }
    }
  }
)

server.tool(
  'knowledge_index_meta',
  'Metadatos del índice local (modelo, dimensiones, fecha de indexación).',
  {},
  async () => {
    const { meta } = await getIndex()
    if (!meta) {
      return { content: [{ type: 'text', text: 'Sin meta.json — ejecuta npm run index.' }] }
    }
    return {
      content: [{ type: 'text', text: JSON.stringify(meta, null, 2) }],
    }
  }
)

const transport = new StdioServerTransport()
await server.connect(transport)
