import { createClient } from '@supabase/supabase-js'
import { readFileSync, readdirSync, statSync } from 'fs'
import { join, extname, relative } from 'path'
import { config } from 'dotenv'

config()

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

const GEMINI_API_KEY = process.env.GEMINI_API_KEY

const REPO_PATH = process.env.REPO_PATH || 'D:\\repo de software'
const CHUNK_SIZE = 500
const CHUNK_OVERLAP = 50
const EXCLUDED_DIRS = ['mcp-rag-server', '.git', 'node_modules']
const EXCLUDED_FILES = ['.env', '.env.local', '.env.example']
// Gemini free tier: 5 requests/min = 1 cada 12s mínimo
// Usamos 13s para tener margen
const REQUEST_INTERVAL_MS = 13000
const MAX_RETRIES = 10
let lastRequestTime = 0

async function waitForRateLimit() {
  const now = Date.now()
  const elapsed = now - lastRequestTime
  if (elapsed < REQUEST_INTERVAL_MS) {
    await new Promise(r => setTimeout(r, REQUEST_INTERVAL_MS - elapsed))
  }
  lastRequestTime = Date.now()
}

function getAllMarkdownFiles(dir, files = []) {
  const entries = readdirSync(dir)
  for (const entry of entries) {
    if (EXCLUDED_DIRS.includes(entry)) continue
    const fullPath = join(dir, entry)
    const stat = statSync(fullPath)
    if (stat.isDirectory()) {
      getAllMarkdownFiles(fullPath, files)
    } else if (extname(entry) === '.md' && !EXCLUDED_FILES.includes(entry)) {
      files.push(fullPath)
    }
  }
  return files
}

function chunkText(text, filePath) {
  const lines = text.split('\n')
  const chunks = []
  let currentChunk = []
  let currentSize = 0
  let currentHeading = ''

  for (const line of lines) {
    if (line.startsWith('#')) currentHeading = line.replace(/^#+\s*/, '')

    currentChunk.push(line)
    currentSize += line.split(' ').length

    if (currentSize >= CHUNK_SIZE) {
      chunks.push({
        content: currentChunk.join('\n'),
        heading: currentHeading,
        file: relative(REPO_PATH, filePath).replace(/\\/g, '/'),
      })
      currentChunk = currentChunk.slice(-CHUNK_OVERLAP)
      currentSize = currentChunk.reduce((acc, l) => acc + l.split(' ').length, 0)
    }
  }

  if (currentChunk.length > 0) {
    chunks.push({
      content: currentChunk.join('\n'),
      heading: currentHeading,
      file: relative(REPO_PATH, filePath).replace(/\\/g, '/'),
    })
  }

  return chunks
}

async function generateEmbedding(text, retries = 0) {
  await waitForRateLimit()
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

  if (response.status === 429) {
    if (retries >= MAX_RETRIES) throw new Error('Rate limit: máximo de reintentos alcanzado')
    const wait = (retries + 1) * 60000
    console.log(`    ⏳ Rate limit, esperando ${wait / 1000}s antes de reintentar...`)
    await new Promise(r => setTimeout(r, wait))
    return generateEmbedding(text, retries + 1)
  }

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Gemini embedding error: ${response.status} ${err}`)
  }
  const data = await response.json()
  return data.embedding.values
}

async function indexRepo() {
  console.log('🔍 Escaneando archivos markdown del repo...')
  const files = getAllMarkdownFiles(REPO_PATH)
  console.log(`📄 Encontrados ${files.length} archivos`)

  console.log('🗑️  Limpiando embeddings anteriores...')
  await supabase.from('repo_chunks').delete().neq('id', 0)
  console.log('⏳ Esperando 15s para que el rate limit se estabilice...')
  await new Promise(r => setTimeout(r, 15000))

  let totalChunks = 0

  for (const filePath of files) {
    const content = readFileSync(filePath, 'utf-8')
    const chunks = chunkText(content, filePath)
    const relativePath = relative(REPO_PATH, filePath).replace(/\\/g, '/')

    console.log(`  📝 ${relativePath} → ${chunks.length} chunks`)

    for (const chunk of chunks) {
      const embedding = await generateEmbedding(chunk.content)

      const { error } = await supabase.from('repo_chunks').insert({
        file_path: chunk.file,
        heading: chunk.heading,
        content: chunk.content,
        embedding,
      })

      if (error) {
        console.error(`❌ Error insertando chunk de ${relativePath}:`, error.message)
      } else {
        totalChunks++
      }

    }
  }

  console.log(`\n✅ Indexación completa: ${totalChunks} chunks de ${files.length} archivos`)
}

indexRepo().catch(console.error)
