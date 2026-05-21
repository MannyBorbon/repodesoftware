/**
 * Ajuste automático según CPU/RAM (override con LOCAL_RAG_HARDWARE_TIER=low|balanced|high).
 */
import os from 'os'

function cpuModel() {
  return (os.cpus()[0]?.model || '').toLowerCase()
}

/** Entrada baja: pocos núcleos lentos, sin GPU dedicada en la práctica */
function looksLikeLowEndCpu(model) {
  return (
    /pentium|celeron|atom|silver\s*n|n[345]000|n[345]100|3020e|3050u|gold\s*641|a4-|a6-9220|e[12]-\d{4}/.test(model) ||
    /\(r\)| ryzen 3 3[0-2]00u| i3-61| i3-50/.test(model)
  )
}

export function detectTier() {
  const forced = (process.env.LOCAL_RAG_HARDWARE_TIER || '').toLowerCase()
  if (forced === 'low' || forced === 'balanced' || forced === 'high') return forced

  const ramGb = os.totalmem() / 1024 ** 3
  const logical = typeof os.availableParallelism === 'function' ? os.availableParallelism() : os.cpus().length
  const model = cpuModel()

  if (ramGb < 6) return 'low'
  if (looksLikeLowEndCpu(model) && logical <= 6) return 'low'
  if (logical >= 16 && ramGb >= 32) return 'high'
  if (logical >= 10 && ramGb >= 24) return 'high'
  return 'balanced'
}

/** Hilos WASM ONNX: pocos en CPU débil para no pelearse con el SO */
export function onnxWasmThreads() {
  const tier = detectTier()
  const logical = typeof os.availableParallelism === 'function' ? os.availableParallelism() : os.cpus().length
  if (tier === 'low') return Math.min(2, Math.max(1, logical - 1))
  if (tier === 'high') return Math.min(8, logical)
  return Math.min(4, logical)
}

/**
 * Rellena process.env solo si el usuario no definió ya la variable.
 */
export function applyHardwareDefaults() {
  const tier = detectTier()

  if (!process.env.RAG_CHUNK_WORDS) {
    if (tier === 'low') {
      process.env.RAG_CHUNK_WORDS = '540'
      process.env.RAG_CHUNK_OVERLAP = '28'
    } else if (tier === 'high') {
      process.env.RAG_CHUNK_WORDS = '340'
      process.env.RAG_CHUNK_OVERLAP = '42'
    } else {
      process.env.RAG_CHUNK_WORDS = '400'
      process.env.RAG_CHUNK_OVERLAP = '36'
    }
  }
  if (!process.env.RAG_CHUNK_OVERLAP) process.env.RAG_CHUNK_OVERLAP = '36'

  if (!process.env.RAG_VEC_K) {
    process.env.RAG_VEC_K = tier === 'low' ? '14' : tier === 'high' ? '24' : '18'
  }
  if (!process.env.RAG_TEXT_K) {
    process.env.RAG_TEXT_K = tier === 'low' ? '14' : tier === 'high' ? '24' : '18'
  }
  if (!process.env.RAG_SEARCH_DEFAULT_LIMIT) {
    process.env.RAG_SEARCH_DEFAULT_LIMIT = tier === 'low' ? '6' : '8'
  }

  return { tier, cpu: os.cpus()[0]?.model, ramGb: +(os.totalmem() / 1024 ** 3).toFixed(1), logical: os.cpus().length }
}
