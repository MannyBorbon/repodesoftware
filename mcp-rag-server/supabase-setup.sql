-- Ejecutar en Supabase SQL Editor
-- Si ya ejecutaste esto antes, usar la sección "ACTUALIZACIÓN" al final

-- 1. Habilitar pgvector
create extension if not exists vector;

-- 2. Crear tabla de chunks
create table if not exists repo_chunks (
  id bigserial primary key,
  file_path text not null,
  heading text,
  content text not null,
  embedding vector(3072),
  created_at timestamp with time zone default now()
);

-- 3. Índice para búsqueda vectorial (cosine similarity)
create index if not exists repo_chunks_embedding_idx
  on repo_chunks
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 50);

-- 4. Función de búsqueda semántica
create or replace function search_repo_chunks(
  query_embedding vector(768),
  match_count int default 5,
  similarity_threshold float default 0.7
)
returns table (
  id bigint,
  file_path text,
  heading text,
  content text,
  similarity float
)
language sql stable
as $$
  select
    id,
    file_path,
    heading,
    content,
    1 - (embedding <=> query_embedding) as similarity
  from repo_chunks
  where 1 - (embedding <=> query_embedding) > similarity_threshold
  order by embedding <=> query_embedding
  limit match_count;
$$;
