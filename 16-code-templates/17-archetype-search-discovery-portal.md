# Arquetipo: portal de búsqueda y descubrimiento (integración con motor externo)

> Diseña el **producto** de búsqueda (query, facets, ranking de negocio) integrando un motor **externo** (OpenSearch, Elasticsearch, Meilisearch, Algolia, Typesense, etc.). **No** implementa un índice invertido desde cero. Las marcas de referencia son solo ejemplos de UX de descubrimiento.

---

## 1. Componentes del sistema

```mermaid
flowchart LR
  app[NextApp]
  api[SearchAPI]
  idx[ExternalIndex]
  db[PrimaryDB]
  app --> api
  api --> idx
  api --> db
  db -->|"CDC o batch"| idx
```

- **Fuente de verdad:** PostgreSQL/Prisma (o tu BD).
- **Índice de búsqueda:** réplica eventual para texto + facets + typo tolerance del proveedor.

---

## 2. UX: query y resultados

- Barra con **debounce** 200–400 ms; cancelación de requests obsoletos (`AbortController`).
- **Cero resultados:** sugerencias (quitar facet, ortografía), categorías populares.
- **Facets:** conteos coherentes con query actual; URL sincronizada (`?q=&cat=&sort=`) para compartir.
- **Orden:** relevancia, precio, fecha; etiquetar criterio visible al usuario.
- **Paginación:** cursor sobre sort estable `(score, id)` o `(price, id)`.

---

## 3. Indexación

| Modo | Cuándo | Riesgo |
|------|--------|--------|
| Batch nocturno | Catálogo estable, tolerancia a lag | Picos de CPU |
| Near-real-time | Inventario crítico | Complejidad |
| CDC (Debezium, etc.) | Escala media-alta | Ops |

Campos mínimos en documento de índice: `id`, `title`, `description`, `categoryIds`, `price`, `inStock`, `updatedAt`, `geo` si geo-search.

---

## 4. API interna sugerida

| Método | Ruta | Comportamiento |
|--------|------|----------------|
| `GET` | `/api/search` | Params: `q`, facets, `cursor` → proxy a motor + políticas |
| `POST` | `/api/search/reindex` | Solo admin/cron; **BE-010** + auth fuerte |

Nunca expongas API keys del proveedor al browser; solo servidor.

---

## 5. Analytics sin PII

- Eventos: `search_executed` con hash de query o categoría agregada, no email.
- Opt-in para mejorar búsqueda si la ley lo exige.

---

## 6. Superficie “anuncios” (riesgo solamente)

- Si muestras resultados patrocinados: **etiquetado claro**, no mezclar sin marca, consentimiento de cookies publicitarias donde aplique.
- Esta plantilla **no** incluye código de red publicitaria.

---

## 7. Seguridad

- Query max length; sanitizar para evitar inyección en DSL del motor si construyes JSON dinámico.
- Rate limit agresivo en `/api/search` (**BE-010**).

---

## 8. Referencias

- **BE-002**, **BE-010**; catálogo **18** si el índice es productos retail; **20** para inmuebles; hub **14**.

---

## 9. Checklist

- [ ] Sort estable y probado con duplicados de score.
- [ ] Índice y BD no divergen sin alerta (job de reconciliación).
- [ ] Motor con alta disponibilidad o degradación elegante (“búsqueda lenta, intenta filtros”).
