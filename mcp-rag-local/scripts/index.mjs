/**
 * Construye índice local: chunks.md → embeddings ONNX (Transformers.js) → data/chunks.jsonl
 */
import { writeFileSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { config } from 'dotenv'
import { applyHardwareDefaults, detectTier } from '../lib/hardware-profile.mjs'
import { readRepoChunks } from '../lib/chunker.mjs'
import { embedText } from '../lib/embeddings.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
config({ path: join(ROOT, '.env') })
applyHardwareDefaults()

const REPO = process.env.REPO_PATH || 'D:\\repo de software'
const DATA = process.env.LOCAL_INDEX_DIR || join(ROOT, 'data')
const MODEL = process.env.XENOVA_EMBEDDING_MODEL || 'Xenova/all-MiniLM-L6-v2'

async function main() {
  mkdirSync(DATA, { recursive: true })
  console.log('Modelo embeddings:', MODEL)
  console.log('Repo:', REPO)

  const rawChunks = readRepoChunks(REPO)
  console.log(`\nPerfil hardware → chunk_words=${process.env.RAG_CHUNK_WORDS} overlap=${process.env.RAG_CHUNK_OVERLAP}`)
  console.log(`Chunks a vectorizar: ${rawChunks.length}\n`)

  const lines = []
  let dim = 0
  for (let i = 0; i < rawChunks.length; i++) {
    const c = rawChunks[i]
    const embedding = await embedText(c.content, MODEL)
    if (dim === 0) dim = embedding.length
    const row = { file: c.file, heading: c.heading, content: c.content, embedding }
    lines.push(JSON.stringify(row))
    if ((i + 1) % 25 === 0 || i === rawChunks.length - 1) {
      console.log(`  … ${i + 1}/${rawChunks.length}`)
    }
  }

  const jsonlPath = join(DATA, 'chunks.jsonl')
  writeFileSync(jsonlPath, lines.join('\n') + '\n', 'utf-8')
  writeFileSync(
    join(DATA, 'meta.json'),
    JSON.stringify(
      {
        modelId: MODEL,
        dim,
        repoPath: REPO,
        chunkCount: rawChunks.length,
        indexedAt: new Date().toISOString(),
        hybrid: 'MiniSearch + cosine (RRF)',
        hardwareTier: detectTier(),
        ragChunkWords: Number(process.env.RAG_CHUNK_WORDS),
        ragVecK: Number(process.env.RAG_VEC_K),
        ragTextK: Number(process.env.RAG_TEXT_K),
      },
      null,
      2
    ),
    'utf-8'
  )
  console.log(`\nListo: ${jsonlPath}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
