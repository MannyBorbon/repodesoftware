# Arquetipo: grafo social, feed y moderación (referencia tipo redes / microblogging)

> Patrones de producto para relaciones **seguir / bloquear**, publicaciones, reacciones, comentarios, reportes y colas de moderación. **No** reproduce marcas ni interfaces propietarias. Cumplimiento (RGPD, DSA en UE, etc.) es responsabilidad del operador del producto.

---

## 1. Alcance y no-objetivos

**Incluye:** modelo de datos mínimo viable → grande; APIs REST sugeridas; estrategias de feed; moderación; métricas; abuso.

**No incluye:** recomendador ML de engagement máximo sin ética; infra sharding completa de X/Twitter a escala planetaria; DMs cifrados de extremo a extremo (solo puntero).

---

## 2. Modelo de datos (Prisma — evolutivo)

### 2.1 Núcleo identidad y relaciones

```prisma
model User {
  id            String   @id @default(cuid())
  handle        String   @unique // slug público
  displayName   String
  bio           String?
  avatarUrl     String?
  private       Boolean  @default(false) // cuenta cerrada: reglas de visibilidad

  followers     Follow[] @relation("following")
  following     Follow[] @relation("follower")
  blocksInitiated Block[] @relation("blocker")
  blocksReceived  Block[] @relation("blocked")

  posts         Post[]
  reactions     Reaction[]
  comments      Comment[]
  reportsFiled  Report[] @relation("reporter")
}

model Follow {
  followerId  String
  followingId String
  follower    User @relation("follower", fields: [followerId], references: [id], onDelete: Cascade)
  following   User @relation("following", fields: [followingId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())

  @@id([followerId, followingId])
  @@index([followingId])
}

model Block {
  blockerId String
  blockedId String
  blocker   User @relation("blocker", fields: [blockerId], references: [id], onDelete: Cascade)
  blocked   User @relation("blocked", fields: [blockedId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@id([blockerId, blockedId])
}
```

### 2.2 Contenido

```prisma
enum PostVisibility {
  PUBLIC
  FOLLOWERS
  PRIVATE
}

model Post {
  id          String         @id @default(cuid())
  authorId    String
  author      User           @relation(fields: [authorId], references: [id], onDelete: Cascade)
  text        String         // o JSON de bloques si rich text
  visibility  PostVisibility @default(PUBLIC)
  replyToId   String?
  replyTo     Post?          @relation("Replies", fields: [replyToId], references: [id])
  replies     Post[]         @relation("Replies")
  createdAt   DateTime       @default(now())
  deletedAt   DateTime?      // soft delete / moderación

  media       Media[]
  reactions   Reaction[]
  comments    Comment[]

  @@index([authorId, createdAt])
  @@index([replyToId])
}

model Media {
  id        String @id @default(cuid())
  postId    String
  post      Post   @relation(fields: [postId], references: [id], onDelete: Cascade)
  type      String // image | video | gif
  url       String
  width     Int?
  height    Int?
  altText   String?
}
```

### 2.3 Reacciones y comentarios

```prisma
model Reaction {
  id        String @id @default(cuid())
  userId    String
  user      User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  postId    String
  post      Post   @relation(fields: [postId], references: [id], onDelete: Cascade)
  kind      String // like | love | … acotado en servidor

  @@unique([userId, postId, kind])
  @@index([postId])
}

model Comment {
  id        String   @id @default(cuid())
  postId    String
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  authorId  String
  author    User     @relation(fields: [authorId], references: [id], onDelete: Cascade)
  body      String
  createdAt DateTime @default(now())
  deletedAt DateTime?

  @@index([postId, createdAt])
}
```

### 2.4 Moderación

```prisma
enum ReportTargetType {
  POST
  COMMENT
  USER
}

enum ReportStatus {
  OPEN
  UNDER_REVIEW
  ACTION_TAKEN
  DISMISSED
}

model Report {
  id          String           @id @default(cuid())
  reporterId  String
  reporter    User             @relation("reporter", fields: [reporterId], references: [id])
  targetType  ReportTargetType
  targetId    String
  reasonCode  String           // spam | abuse | self_harm | … catálogo cerrado
  notes       String?
  status      ReportStatus     @default(OPEN)
  createdAt   DateTime         @default(now())

  @@index([status, createdAt])
}
```

---

## 3. Reglas de visibilidad (servidor)

1. Si **A bloquea a B**, B no debe ver contenido de A ni interactuar (definir si los hilos existentes se ocultan o se muestran como “no disponible”).
2. Cuenta **private**: solo seguidores aceptados ven `FOLLOWERS` (añade modelo `FollowRequest` si aplica).
3. **Soft delete** de post: ocultar en feed global; mantener para moderación/appeals según política.

---

## 4. APIs sugeridas (REST)

| Método | Ruta | Notas |
|--------|------|--------|
| `POST` | `/api/users/:handle/follow` | Idempotente; **BE-010** |
| `DELETE` | `/api/users/:handle/follow` | |
| `POST` | `/api/users/:handle/block` | |
| `GET` | `/api/feed/home` | Cursor `?cursor=`; filtra bloqueados |
| `POST` | `/api/posts` | Body: texto, visibilidad, media ids |
| `GET` | `/api/posts/:id` | Autorización por visibilidad |
| `DELETE` | `/api/posts/:id` | Autor o moderador |
| `POST` | `/api/posts/:id/react` | `kind` acotado |
| `POST` | `/api/posts/:id/comments` | |
| `POST` | `/api/reports` | Target + reasonCode |

---

## 5. Feed: fan-out on write vs pull on read

| Estrategia | Pros | Contras |
|------------|------|---------|
| **Fan-out on write** | Lectura O(1) por usuario | Escritura costosa si el autor tiene millones de seguidores |
| **Pull on read** | Escritura barata | Lectura une timelines de seguidos; más complejo con cursores |
| **Híbrido** | Hot users fan-out limitado + pull para long tail | Operacionalmente más difícil |

Implementación típica MVP: **pull on read** con `IN` sobre ids de seguidos + orden por `createdAt` + índices compuestos.

---

## 6. Cursores y orden estable

- Usar `(createdAt desc, id desc)` como tie-break en cursor opaco (encode de último par).
- No usar `OFFSET` en feeds infinitos en producción.

---

## 7. Moderación operativa

- Cola **FIFO** por `ReportStatus.OPEN` con asignación a moderador.
- Acciones: eliminar post, suspender usuario N días, **strike** acumulativo.
- Auditoría: quién moderó, cuándo, razón interna (no exponer al reportado sin proceso).

---

## 8. Abuso, spam y automatización

- CAPTCHA o proof-of-work solo en **alta sensibilidad** (signup masivo), no en cada post.
- Límite de posts/minuto por usuario/IP (**BE-010**).
- Detección de duplicados near-duplicate (hash similitud) — opcional, costoso.

---

## 9. Observabilidad

- Métricas: `posts_created_total`, `reports_open_gauge`, `feed_latency_p99` (sin PII en labels).
- Trazas en rutas de feed para encontrar N+1.

---

## 10. Referencias cruzadas

- **BE-001** auth, **BE-002** CRUD, **BE-010** rate limit, **FE-010** formularios/reporte, **FE-011** cookies sesión.
- Hub: **`14-archetype-platforms-hub.md`**.

---

## 11. Checklist pre-lanzamiento

- [ ] Política de contenido publicada y flujo de apelación definido.
- [ ] Bloqueos y visibilidad probados con casos A/B/C.
- [ ] Reportes no filtran datos del reportado al reporter indebidamente.
- [ ] Feed no revela posts `PRIVATE` por bug de query.
