import os from 'os'
import { detectTier, applyHardwareDefaults, onnxWasmThreads } from '../lib/hardware-profile.mjs'

applyHardwareDefaults()
const tier = detectTier()

console.log(JSON.stringify(
  {
    tier,
    onnxWasmThreads: onnxWasmThreads(),
    cpu: os.cpus()[0]?.model,
    logicalCpus: os.cpus().length,
    ramGb: +(os.totalmem() / 1024 ** 3).toFixed(2),
    appliedDefaults: {
      RAG_CHUNK_WORDS: process.env.RAG_CHUNK_WORDS,
      RAG_CHUNK_OVERLAP: process.env.RAG_CHUNK_OVERLAP,
      RAG_VEC_K: process.env.RAG_VEC_K,
      RAG_TEXT_K: process.env.RAG_TEXT_K,
      RAG_SEARCH_DEFAULT_LIMIT: process.env.RAG_SEARCH_DEFAULT_LIMIT,
    },
    override: 'Fija LOCAL_RAG_HARDWARE_TIER=low|balanced|high en .env para forzar.',
  },
  null,
  2
))
