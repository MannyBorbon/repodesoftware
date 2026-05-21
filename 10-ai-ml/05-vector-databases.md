# Vector Databases / Bases de Datos Vectoriales

## 📌 Reglas para IA / AI Rules
- **Embeddings de texto ≠ embeddings de imágenes** — usa el modelo apropiado para cada tipo de dato
- **El chunking strategy impacta directamente la calidad del RAG** — chunks muy cortos pierden contexto, chunks muy largos diluyen la relevancia
- **Siempre guarda metadata con los vectores** — source, date, type — para poder filtrar resultados
- **Mide recall@k** — ¿cuántas veces el chunk correcto está entre los top-k recuperados?

---

## 📖 Embeddings — Conceptos Fundamentales

```python
from openai import OpenAI

client = OpenAI()

# Generar un embedding
def embed(text: str, model: str = "text-embedding-3-small") -> list[float]:
    text = text.replace("\n", " ")  # Newlines pueden degradar la calidad
    return client.embeddings.create(input=[text], model=model).data[0].embedding

# Modelos de embedding disponibles (2024):
# text-embedding-3-small: 1536 dims, $0.02/1M tokens, buen balance
# text-embedding-3-large: 3072 dims, $0.13/1M tokens, mejor calidad
# text-embedding-ada-002:  1536 dims, legacy, usar 3-small en nuevos proyectos

# Open source (self-hosted):
# BAAI/bge-m3: multilingüe, 768 dims
# sentence-transformers/all-mpnet-base-v2: 768 dims, inglés
# nomic-embed-text: 768 dims, Apache 2.0

# Similaridad coseno — la métrica estándar
import numpy as np

def cosine_similarity(a: list[float], b: list[float]) -> float:
    a, b = np.array(a), np.array(b)
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))
    # 1.0 = idéntico, 0.0 = sin relación, -1.0 = opuesto

# Ejemplo práctico
emb1 = embed("How to authenticate users in Node.js")
emb2 = embed("JWT authentication in Express.js")
emb3 = embed("How to make pasta carbonara")

print(cosine_similarity(emb1, emb2))  # ~0.92 — muy similar
print(cosine_similarity(emb1, emb3))  # ~0.15 — muy diferente
```

---

## 📖 Chunking Strategy

```python
from langchain.text_splitter import (
    RecursiveCharacterTextSplitter,
    MarkdownHeaderTextSplitter,
    SentenceTransformersTokenTextSplitter
)

# Estrategia 1: Fixed-size chunks (simple pero efectiva)
splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,         # ~750 palabras en inglés
    chunk_overlap=200,       # overlap para no perder contexto en los límites
    separators=["\n\n", "\n", ". ", " ", ""]  # orden de preferencia de split
)
chunks = splitter.split_text(long_document)

# Estrategia 2: Semantic chunking (chunks por estructura del documento)
headers_to_split_on = [
    ("#", "Title"),
    ("##", "Section"),
    ("###", "Subsection"),
]
md_splitter = MarkdownHeaderTextSplitter(headers_to_split_on=headers_to_split_on)
md_chunks = md_splitter.split_text(markdown_document)
# Cada chunk hereda los headers como metadata → contexto preservado

# Estrategia 3: Token-based splitting (más preciso para LLMs)
token_splitter = SentenceTransformersTokenTextSplitter(
    chunk_overlap=50,
    tokens_per_chunk=256  # tokens, no caracteres
)

# Qué funciona mejor:
# Documentos técnicos/código:  RecursiveCharacterTextSplitter (chunk_size=500-1000)
# Documentación con estructura: MarkdownHeaderTextSplitter
# Artículos/Papers:             Sentence-based + RecursiveCharacter
# FAQs:                         Cada Q&A como un chunk separado
```

---

## 📖 pgvector — PostgreSQL + Vectores

```sql
-- Habilitar extensión
CREATE EXTENSION IF NOT EXISTS vector;

-- Tabla con columna vectorial
CREATE TABLE documents (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content     TEXT NOT NULL,
    embedding   VECTOR(1536),    -- 1536 dims para text-embedding-3-small
    metadata    JSONB DEFAULT '{}',
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Índice para búsqueda eficiente
-- IVFFlat: más rápido, menos preciso
CREATE INDEX ON documents USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);  -- lists = sqrt(número de filas) es un buen default

-- HNSW: más preciso, más memoria (recomendado para producción)
CREATE INDEX ON documents USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- Búsqueda por similaridad coseno
-- Top-5 documentos más similares a un embedding dado
SELECT
    id,
    content,
    metadata,
    1 - (embedding <=> $1::vector) AS similarity  -- <=> = distancia coseno
FROM documents
WHERE 1 - (embedding <=> $1::vector) > 0.75      -- filtrar por threshold
ORDER BY embedding <=> $1::vector                  -- ordenar por similitud
LIMIT 5;

-- Búsqueda híbrida: vectorial + keyword (mejor recall)
SELECT
    id,
    content,
    ts_rank(to_tsvector('english', content), plainto_tsquery($2)) AS text_rank,
    1 - (embedding <=> $1::vector) AS vector_rank
FROM documents
WHERE
    to_tsvector('english', content) @@ plainto_tsquery($2)
    OR 1 - (embedding <=> $1::vector) > 0.7
ORDER BY vector_rank * 0.7 + text_rank * 0.3 DESC  -- ponderación híbrida
LIMIT 10;
```

```python
# pgvector con asyncpg
import asyncpg
import numpy as np

async def search_similar(
    query_embedding: list[float],
    top_k: int = 5,
    min_similarity: float = 0.75,
    filter_metadata: dict | None = None
) -> list[dict]:
    pool = await asyncpg.create_pool(DATABASE_URL)
    
    async with pool.acquire() as conn:
        # Conversión a formato pgvector
        embedding_str = "[" + ",".join(map(str, query_embedding)) + "]"
        
        query = """
            SELECT id, content, metadata,
                   1 - (embedding <=> $1::vector) AS similarity
            FROM documents
            WHERE 1 - (embedding <=> $1::vector) > $2
            ORDER BY embedding <=> $1::vector
            LIMIT $3
        """
        
        rows = await conn.fetch(query, embedding_str, min_similarity, top_k)
        return [dict(row) for row in rows]
```

---

## 📖 Opciones de Bases de Datos Vectoriales

```
pgvector (PostgreSQL extensión):
  ✅ Si ya usas PostgreSQL → cero overhead de nueva infraestructura
  ✅ Transacciones ACID, joins con datos relacionales
  ✅ Gratis y open source
  ❌ No escala tan bien como soluciones especializadas (> 10M vectores)
  → Para: aplicaciones con < 5M documentos

Pinecone:
  ✅ Managed, escala automática
  ✅ Filtros de metadata eficientes
  ✅ Namespace isolation para multi-tenant
  ❌ Costoso a escala, vendor lock-in
  → Para: producción rápida sin gestionar infra

Weaviate:
  ✅ Open source con managed option
  ✅ Búsqueda híbrida integrada (vectorial + BM25)
  ✅ GraphQL API
  → Para: aplicaciones con búsqueda híbrida compleja

Chroma:
  ✅ Extremadamente simple de usar
  ✅ Perfecto para prototipos y desarrollo local
  ❌ No recomendado para producción de alto volumen
  → Para: desarrollo y prototipos

Qdrant:
  ✅ Open source, alta performance
  ✅ Filtros avanzados de metadata
  ✅ Filtrado por payload durante la búsqueda (eficiente)
  → Para: producción self-hosted

Milvus:
  ✅ Escala masiva (billones de vectores)
  ✅ GPU acceleration
  ❌ Complejo de operar
  → Para: búsqueda a gran escala
```

---

## 📖 Evaluación de Calidad del RAG

```python
# Métricas clave para evaluar un sistema RAG

# 1. Recall@K: ¿el chunk correcto está en los top-K recuperados?
def recall_at_k(queries_with_ground_truth: list, vector_db, k: int = 5) -> float:
    hits = 0
    for item in queries_with_ground_truth:
        results = vector_db.search(item['query_embedding'], top_k=k)
        result_ids = [r['id'] for r in results]
        if item['expected_chunk_id'] in result_ids:
            hits += 1
    return hits / len(queries_with_ground_truth)

# 2. Mean Reciprocal Rank (MRR): posición promedio del chunk correcto
def mean_reciprocal_rank(queries_with_ground_truth: list, vector_db, k=10) -> float:
    reciprocal_ranks = []
    for item in queries_with_ground_truth:
        results = vector_db.search(item['query_embedding'], top_k=k)
        for rank, result in enumerate(results, start=1):
            if result['id'] == item['expected_chunk_id']:
                reciprocal_ranks.append(1.0 / rank)
                break
        else:
            reciprocal_ranks.append(0.0)
    return sum(reciprocal_ranks) / len(reciprocal_ranks)

# 3. Faithfulness: ¿la respuesta está fundamentada en el contexto recuperado?
# (evaluar con LLM-as-judge)
def evaluate_faithfulness(context: str, answer: str, llm) -> float:
    prompt = f"""
    Context: {context}
    Answer: {answer}
    
    Score from 0.0 to 1.0: How much of the answer is directly supported by the context?
    Respond with only a number.
    """
    score = float(llm.complete(prompt))
    return score
```

---

## 📚 Referencias / References
- [pgvector GitHub](https://github.com/pgvector/pgvector)
- [OpenAI Embeddings Guide](https://platform.openai.com/docs/guides/embeddings)
- [Pinecone Learning Center](https://www.pinecone.io/learn/)
- [Weaviate Documentation](https://weaviate.io/developers/weaviate)
- [MTEB Leaderboard — Embedding Model Benchmarks](https://huggingface.co/spaces/mteb/leaderboard)
