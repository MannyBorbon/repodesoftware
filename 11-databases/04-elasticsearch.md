# Elasticsearch — Full-Text Search & Analytics

## 📌 Reglas para IA / AI Rules
- **Elasticsearch no reemplaza tu base de datos principal** — sincroniza desde PostgreSQL/MongoDB, no almacenes como source of truth
- **Los mappings son inmutables** — planifica los tipos de campo antes de indexar datos
- **Evita `_source` disable** — siempre guarda el documento original para poder re-indexar
- **Usa bulk API para indexación masiva** — no insertes de a 1 documento

---

## 📖 Conceptos Core

```
Index:     Equivale a una tabla (colección de documentos del mismo tipo)
Document:  Equivale a una fila (JSON object)
Field:     Equivale a una columna
Shard:     División del índice en múltiples nodos (horizontal scaling)
Replica:   Copia de un shard (alta disponibilidad y read scaling)

Tipos de campos:
  text:      Full-text search (analizado y tokenizado)
  keyword:   Exact match, filtering, sorting, aggregations
  integer/float/double: Números
  date:      Fechas (ISO 8601)
  boolean:   true/false
  geo_point: Coordenadas geográficas {lat, lon}
  nested:    Arrays de objetos con relaciones (evita cross-object matching)
```

---

## 📖 Mappings — Diseño de Índices

```json
// PUT /products
{
  "mappings": {
    "properties": {
      "id":          { "type": "keyword" },
      "name":        {
        "type": "text",
        "analyzer": "english",
        "fields": {
          "raw":     { "type": "keyword" },
          "suggest": { "type": "search_as_you_type" }
        }
      },
      "description": { "type": "text", "analyzer": "english" },
      "category":    { "type": "keyword" },
      "tags":        { "type": "keyword" },
      "price":       { "type": "float" },
      "in_stock":    { "type": "boolean" },
      "created_at":  { "type": "date" },
      "location":    { "type": "geo_point" },
      "attributes":  {
        "type": "nested",
        "properties": {
          "name":  { "type": "keyword" },
          "value": { "type": "keyword" }
        }
      },
      "embedding":   {
        "type": "dense_vector",
        "dims": 1536,
        "index": true,
        "similarity": "cosine"
      }
    }
  },
  "settings": {
    "number_of_shards": 3,
    "number_of_replicas": 1,
    "analysis": {
      "analyzer": {
        "product_analyzer": {
          "type": "custom",
          "tokenizer": "standard",
          "filter": ["lowercase", "stop", "snowball"]
        }
      }
    }
  }
}
```

---

## 📖 Queries — Los Bloques de Construcción

```python
from elasticsearch import Elasticsearch

es = Elasticsearch(hosts=[{"host": "localhost", "port": 9200}])

# Full-text search con relevance scoring
response = es.search(
    index="products",
    body={
        "query": {
            "bool": {
                "must": [
                    {
                        "multi_match": {
                            "query": "wireless headphones",
                            "fields": ["name^3", "description", "tags^2"],  # boost por campo
                            "type": "best_fields",
                            "fuzziness": "AUTO"   # tolera typos
                        }
                    }
                ],
                "filter": [
                    {"term": {"in_stock": True}},
                    {"range": {"price": {"gte": 20, "lte": 500}}},
                    {"terms": {"category": ["electronics", "audio"]}}
                ],
                "should": [
                    {"term": {"category": "headphones", "boost": 2}}
                ],
                "must_not": [
                    {"term": {"category": "refurbished"}}
                ]
            }
        },
        "sort": [
            {"_score": "desc"},
            {"created_at": "desc"}
        ],
        "from": 0,
        "size": 20,
        "_source": ["id", "name", "price", "category"],  # solo los campos necesarios
        "highlight": {
            "fields": {
                "name": {},
                "description": {"fragment_size": 150}
            }
        }
    }
)
```

---

## 📖 Aggregations — Analytics en Tiempo Real

```python
# Faceted search con aggregations
response = es.search(
    index="products",
    body={
        "query": {"term": {"in_stock": True}},
        "aggs": {
            # Contar productos por categoría
            "by_category": {
                "terms": {"field": "category", "size": 10}
            },
            
            # Estadísticas de precio
            "price_stats": {
                "stats": {"field": "price"}
            },
            
            # Histograma de precios
            "price_ranges": {
                "range": {
                    "field": "price",
                    "ranges": [
                        {"to": 50},
                        {"from": 50, "to": 100},
                        {"from": 100, "to": 500},
                        {"from": 500}
                    ]
                }
            },
            
            # Productos por mes (time series)
            "products_over_time": {
                "date_histogram": {
                    "field": "created_at",
                    "calendar_interval": "month",
                    "format": "yyyy-MM"
                }
            },
            
            # Nested aggregation: categoría → precio promedio
            "category_avg_price": {
                "terms": {"field": "category"},
                "aggs": {
                    "avg_price": {"avg": {"field": "price"}}
                }
            }
        },
        "size": 0  # Solo los aggregations, sin documentos
    }
)

# Resultado: response["aggregations"]["by_category"]["buckets"]
# [{"key": "electronics", "doc_count": 1234}, ...]
```

---

## 📖 Sincronización con PostgreSQL

```python
# Debezium CDC (Change Data Capture) → Kafka → Elasticsearch
# O sincronización manual vía triggers/outbox pattern

# Opción simple: sincronización al escribir
class ProductService:
    def __init__(self, db: Database, es: Elasticsearch):
        self.db = db
        self.es = es
    
    async def create_product(self, data: dict) -> Product:
        # 1. Guardar en PostgreSQL (source of truth)
        product = await self.db.products.create(data)
        
        # 2. Indexar en Elasticsearch (async, no bloquea el response)
        asyncio.create_task(self._index_product(product))
        
        return product
    
    async def _index_product(self, product: Product) -> None:
        try:
            await self.es.index(
                index="products",
                id=str(product.id),
                document={
                    "id": str(product.id),
                    "name": product.name,
                    "description": product.description,
                    "category": product.category,
                    "price": float(product.price),
                    "tags": product.tags,
                    "in_stock": product.stock > 0,
                    "created_at": product.created_at.isoformat()
                }
            )
        except Exception as e:
            # Log pero no falla el request principal
            logger.error({"product_id": product.id, "error": str(e)},
                        "Failed to index product in Elasticsearch")
    
    async def reindex_all(self) -> None:
        """Re-indexar todo desde PostgreSQL (para reconstruir el índice)."""
        products = await self.db.products.find_all()
        
        # Bulk indexing — mucho más eficiente que de a 1
        actions = [
            {
                "_index": "products",
                "_id": str(p.id),
                "_source": self._to_document(p)
            }
            for p in products
        ]
        
        from elasticsearch.helpers import async_bulk
        success, failed = await async_bulk(self.es, actions, chunk_size=500)
        logger.info({"success": success, "failed": failed}, "Reindex completed")
```

---

## 📚 Referencias / References
- [Elasticsearch Documentation](https://www.elastic.co/guide/en/elasticsearch/reference/current/)
- [Elasticsearch: The Definitive Guide](https://www.elastic.co/guide/en/elasticsearch/guide/current/)
- [elasticsearch-py (Python client)](https://elasticsearch-py.readthedocs.io/)
- [Kibana — Visualization](https://www.elastic.co/kibana)
