import { readFileSync, readdirSync, statSync } from 'fs'
import { join, extname, relative } from 'path'

/** Valores por defecto; `applyHardwareDefaults()` suele fijar RAG_CHUNK_* antes de indexar */
export function getChunkConfig() {
  return {
    CHUNK_WORDS: Number(process.env.RAG_CHUNK_WORDS || 400),
    CHUNK_OVERLAP_WORDS: Number(process.env.RAG_CHUNK_OVERLAP || 36),
  }
}

const EXCLUDED_DIRS = new Set(['mcp-rag-server', 'mcp-rag-local', '.git', 'node_modules', '09-awesome-lists'])
const EXCLUDED_FILES = new Set(['.env', '.env.local'])

export function getAllMarkdownFiles(dir, files = []) {
  const entries = readdirSync(dir)
  for (const entry of entries) {
    if (EXCLUDED_DIRS.has(entry)) continue
    const fullPath = join(dir, entry)
    const stat = statSync(fullPath)
    if (stat.isDirectory()) {
      getAllMarkdownFiles(fullPath, files)
    } else if (extname(entry) === '.md' && !EXCLUDED_FILES.has(entry)) {
      files.push(fullPath)
    }
  }
  return files
}

function wordCount(lines) {
  return lines.join('\n').split(/\s+/).filter(Boolean).length
}

/** Markdown-aware chunking by approximate word count with heading context */
export function chunkMarkdown(text, filePath, repoRoot) {
  const { CHUNK_WORDS, CHUNK_OVERLAP_WORDS } = getChunkConfig()
  const lines = text.split('\n')
  const chunks = []
  let buf = []
  let words = 0
  let currentHeading = ''

  const flush = () => {
    if (buf.length === 0) return
    const content = buf.join('\n').trim()
    if (content.length > 0) {
      chunks.push({
        content,
        heading: currentHeading,
        file: relative(repoRoot, filePath).replace(/\\/g, '/'),
      })
    }
  }

  for (const line of lines) {
    if (line.startsWith('#')) {
      currentHeading = line.replace(/^#+\s*/, '').trim()
    }
    buf.push(line)
    words = wordCount(buf)
    if (words >= CHUNK_WORDS) {
      flush()
      const overlapLines = []
      let ow = 0
      for (let i = buf.length - 1; i >= 0; i--) {
        overlapLines.unshift(buf[i])
        ow = wordCount(overlapLines)
        if (ow >= CHUNK_OVERLAP_WORDS) break
      }
      buf = overlapLines
      words = wordCount(buf)
    }
  }
  flush()
  return chunks
}

export function readRepoChunks(repoPath) {
  const files = getAllMarkdownFiles(repoPath)
  const all = []
  for (const fp of files) {
    const raw = readFileSync(fp, 'utf-8')
    all.push(...chunkMarkdown(raw, fp, repoPath))
  }
  return all
}
