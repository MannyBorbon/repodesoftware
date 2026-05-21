import MiniSearch from 'minisearch'

const RRF_K = 60

function dotNormalized(a, b) {
  let s = 0
  const n = Math.min(a.length, b.length)
  for (let i = 0; i < n; i++) s += a[i] * b[i]
  return s
}

/** @param {number[]} q @param {number[][]} corpus @returns {{idx:number,score:number}[]} */
export function vectorTopK(q, corpus, k) {
  const scored = corpus.map((vec, idx) => ({
    idx,
    score: vec.length === q.length ? dotNormalized(q, vec) : -1,
  }))
  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, k)
}

/**
 * Reciprocal Rank Fusion over ranked id lists (chunk indices as strings).
 * @param {string[][]} lists
 */
export function rrfMerge(lists, k = RRF_K) {
  const scores = new Map()
  for (const list of lists) {
    list.forEach((id, rank) => {
      scores.set(id, (scores.get(id) || 0) + 1 / (k + rank + 1))
    })
  }
  return [...scores.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id)
}

/**
 * @param {{id:string, file:string, heading:string, content:string, embedding:number[]}[]} chunks
 */
export function buildMiniSearch(chunks) {
  const ms = new MiniSearch({
    fields: ['combined'],
    storeFields: ['id', 'file', 'heading'],
    idField: 'id',
  })
  const docs = chunks.map((c, i) => ({
    id: String(i),
    combined: `${c.file}\n${c.heading}\n${c.content}`.slice(0, 60000),
    file: c.file,
    heading: c.heading,
  }))
  ms.addAll(docs)
  return ms
}

/**
 * @param {MiniSearch} ms
 * @param {number[]} queryVec
 * @param {number[][]} embeddings
 * @param {number} vecK
 * @param {number} textK
 */
export function hybridSearch(ms, queryText, queryVec, embeddings, vecK = 18, textK = 18) {
  const textHits = ms.search(queryText, { fuzzy: 0.15, prefix: true }).slice(0, textK)
  const vecHits = vectorTopK(queryVec, embeddings, vecK)

  const listA = textHits.map((h) => h.id)
  const listB = vecHits.map((h) => String(h.idx))
  const merged = rrfMerge([listA, listB])
  return merged
}
