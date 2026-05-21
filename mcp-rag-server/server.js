import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { config } from 'dotenv'

config()

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

const GEMINI_API_KEY = process.env.GEMINI_API_KEY

const server = new McpServer({
  name: 'repo-knowledge-base',
  version: '1.0.0',
})

async function generateEmbedding(text) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'models/gemini-embedding-001',
        content: { parts: [{ text: text.slice(0, 8000) }] },
      }),
    }
  )
  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Gemini embedding error: ${response.status} ${err}`)
  }
  const data = await response.json()
  return data.embedding.values
}

server.tool(
  'search_knowledge_base',
  'Busca en el repositorio de conocimiento de software. Usar para: patrones de código, mejores prácticas, errores comunes, referencia de Tailwind/React/TypeScript/Next.js/seguridad/testing.',
  {
    query: z.string().describe('La pregunta o tema a buscar en el repositorio'),
    limit: z.number().optional().default(5).describe('Número de resultados (default: 5)'),
  },
  async ({ query, limit = 5 }) => {
    try {
      const embedding = await generateEmbedding(query)

      const { data, error } = await supabase.rpc('search_repo_chunks', {
        query_embedding: embedding,
        match_count: limit,
        similarity_threshold: 0.7,
      })

      if (error) throw new Error(error.message)

      if (!data || data.length === 0) {
        return {
          content: [{
            type: 'text',
            text: `No se encontraron resultados relevantes para: "${query}"`,
          }],
        }
      }

      const results = data.map((chunk, i) => 
        `## Resultado ${i + 1} — ${chunk.file_path}${chunk.heading ? ` › ${chunk.heading}` : ''}\n` +
        `Similitud: ${(chunk.similarity * 100).toFixed(1)}%\n\n` +
        `${chunk.content}`
      ).join('\n\n---\n\n')

      return {
        content: [{
          type: 'text',
          text: `# Resultados para: "${query}"\n\n${results}`,
        }],
      }
    } catch (error) {
      return {
        content: [{
          type: 'text',
          text: `Error al buscar: ${error.message}`,
        }],
        isError: true,
      }
    }
  }
)

server.tool(
  'list_knowledge_files',
  'Lista todos los archivos disponibles en el repositorio de conocimiento. Usar para ver qué temas están documentados.',
  {},
  async () => {
    try {
      const { data, error } = await supabase
        .from('repo_chunks')
        .select('file_path')
        .order('file_path')

      if (error) throw new Error(error.message)

      const uniqueFiles = [...new Set(data.map(r => r.file_path))]

      return {
        content: [{
          type: 'text',
          text: `# Archivos en el repositorio de conocimiento\n\n${uniqueFiles.map(f => `- ${f}`).join('\n')}`,
        }],
      }
    } catch (error) {
      return {
        content: [{
          type: 'text',
          text: `Error: ${error.message}`,
        }],
        isError: true,
      }
    }
  }
)

const transport = new StdioServerTransport()
await server.connect(transport)
