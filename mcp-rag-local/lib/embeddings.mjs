import { mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { env, pipeline } from '@xenova/transformers'
import { onnxWasmThreads } from './hardware-profile.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const defaultCache = join(__dirname, '..', '.cache', 'huggingface')
mkdirSync(defaultCache, { recursive: true })

// Caché ONNX en disco (obligatoria: si falta, Transformers.js rompe al resolver rutas).
env.cacheDir = process.env.TRANSFORMERS_CACHE || defaultCache
env.allowLocalModels = true
env.allowRemoteModels = true

let extractor = null
let loadedModel = null
let runtimeConfigured = false

function configureOnnxThreadsOnce() {
  if (runtimeConfigured) return
  runtimeConfigured = true
  try {
    if (env.backends?.onnx?.wasm) {
      env.backends.onnx.wasm.numThreads = onnxWasmThreads()
    }
  } catch {
    // ignore if backend shape changes between versions
  }
}

/**
 * @param {string} modelId e.g. Xenova/all-MiniLM-L6-v2
 */
export async function getEmbedder(modelId) {
  if (extractor && loadedModel === modelId) return extractor
  configureOnnxThreadsOnce()
  extractor = await pipeline('feature-extraction', modelId)
  loadedModel = modelId
  return extractor
}

/**
 * Embedding L2-normalizado (cosine = producto punto).
 * @param {string} text
 * @param {string} modelId
 * @returns {Promise<number[]>}
 */
export async function embedText(text, modelId) {
  const ext = await getEmbedder(modelId)
  const slice = text.slice(0, 8000)
  const out = await ext(slice, { pooling: 'mean', normalize: true })
  const arr = out?.data ? Array.from(out.data) : Array.from(out)
  return arr
}
