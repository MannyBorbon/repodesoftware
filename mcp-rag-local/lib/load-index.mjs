import { createReadStream } from 'fs'
import { createInterface } from 'readline'
import { existsSync } from 'fs'
import { join } from 'path'

/**
 * @returns {Promise<{ chunks: {file:string,heading:string,content:string,embedding:number[]}[], meta: object|null }>}
 */
export async function loadChunksJsonl(dataDir) {
  const path = join(dataDir, 'chunks.jsonl')
  if (!existsSync(path)) {
    return { chunks: [], meta: null }
  }
  const chunks = []
  const rl = createInterface({ input: createReadStream(path, 'utf-8'), crlfDelay: Infinity })
  for await (const line of rl) {
    const t = line.trim()
    if (!t) continue
    try {
      chunks.push(JSON.parse(t))
    } catch {
      // skip bad line
    }
  }
  let meta = null
  const metaPath = join(dataDir, 'meta.json')
  if (existsSync(metaPath)) {
    const { readFileSync } = await import('fs')
    meta = JSON.parse(readFileSync(metaPath, 'utf-8'))
  }
  return { chunks, meta }
}
