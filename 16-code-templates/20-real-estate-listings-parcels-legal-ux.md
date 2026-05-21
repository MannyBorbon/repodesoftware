# Vertical: bienes raíces y venta de terrenos — listados, parcelas, mapas y UX

> Plantilla técnica de producto y datos. **No es asesoría legal.** Normas de publicidad inmobiliaria, registro de la propiedad, catastro, zonificación urbanística, medio ambiente y fiscalidad **cambian por país, provincia y municipio**. Contrata abogado y, si aplica, API notarial/colegio oficial.

---

## 1. Disclaimer operativo (obligatorio en tu UI)

Mostrar cerca del precio y del CTA:

- “La información es orientativa y no constituye oferta vinculante salvo contrato formal.”
- “Verificar titulación, cargas, licencia de obras y usos del suelo con profesional colegiado.”
- Si listas terrenos rurales: advertir sobre **suelo no urbanizable**, **trasvase** de terrenos, **DOT** y normativa autonómica.

---

## 2. Entidades (Prisma — conceptual)

```prisma
enum PropertyKind {
  FLAT
  HOUSE
  COMMERCIAL
  LAND
  MIXED
}

model Agent {
  id          String   @id @default(cuid())
  userId      String   @unique
  licenseId   String?  // colegiatura según jurisdicción
  brokerageId String?
  listings    Listing[]
}

model LandParcel {
  id            String    @id @default(cuid())
  cadastralRef  String?   // formato local; puede ser sensible — permisos
  areaSqm       Float
  frontageM     Float?
  depthM        Float?
  zoningCode    String?   // código interno mapeado a normativa
  servicesJson  Json?     // agua, luz, acceso: solo hechos verificados
  listings      Listing[]
}

model Listing {
  id            String        @id @default(cuid())
  agentId       String
  agent         Agent         @relation(fields: [agentId], references: [id])
  kind          PropertyKind
  title         String
  description   String
  priceCents    BigInt?       // o String decimal si jurisdicción lo exige
  currency      String        @default("EUR")
  status        String        @default("DRAFT") // DRAFT | PUBLISHED | RESERVED | SOLD | ARCHIVED
  addressLine   String?       // ocultar en listado público si política anti-stalking
  city          String
  region        String
  postalCode    String?
  country       String        @default("ES")
  geoLat        Float?
  geoLng        Float?
  geoPolygon    Json?         // GeoJSON polygon simplificado
  landParcelId  String?
  landParcel    LandParcel?   @relation(fields: [landParcelId], references: [id])
  publishedAt   DateTime?
  createdAt     DateTime      @default(now())

  media         ListingMedia[]
  inquiries     Inquiry[]
  visits        VisitRequest[]

  @@index([status, city, region])
  @@index([kind, priceCents])
}

model ListingMedia {
  id         String  @id @default(cuid())
  listingId  String
  listing    Listing @relation(fields: [listingId], references: [id], onDelete: Cascade)
  url        String
  kind       String  // photo | plan | video_tour
  sort       Int     @default(0)
  isCover    Boolean @default(false)
}

model Inquiry {
  id         String   @id @default(cuid())
  listingId  String
  listing    Listing  @relation(fields: [listingId], references: [id], onDelete: Cascade)
  leadName   String
  leadEmail  String
  leadPhone  String?
  message    String
  consentGdpr Boolean
  createdAt  DateTime @default(now())
}

model VisitRequest {
  id         String   @id @default(cuid())
  listingId  String
  listing    Listing  @relation(fields: [listingId], references: [id], onDelete: Cascade)
  visitorId  String?
  slotStart  DateTime
  slotEnd    DateTime
  status     String   @default("REQUESTED")
}
```

---

## 3. UX por pantalla

| Pantalla | Contenido clave |
|----------|-----------------|
| **Listado / búsqueda** | Facetas: tipo, precio, m², zona, “solo terrenos con acceso asfaltado” (si datos fiables). Mapa + lista sincronizados. |
| **Ficha (PDP)** | Galería con **planos** descargables solo tras login si quieres lead; tour 360 embebido; bloque “Datos del inmueble” vs “Estimaciones” claramente separados. |
| **Terreno** | Superficie, frente/fondo, pendiente, orientación, linderos (texto revisado por legal); capa de **zonificación** si integras GIS con licencia. |
| **Lead** | Formulario corto; **BE-010**; confirmación **BE-008**; sin vender emails a terceros sin consentimiento explícito. |

---

## 4. Mapas y geometría

- **Pin** para urbano; **polígono** simplificado para rural (evita litigios por linderos incorrectos — preferir mapa ilustrativo + “sujeto a verificación”).
- Fuentes: tiles con ToS claros (Mapbox, Google Maps Platform, OSM según uso).
- No expongas polígono catastral de alta precisión si la licencia no lo permite.

---

## 5. Búsqueda

- Reutiliza **17** para motor externo; facetas `kind=LAND`, `areaSqm` rangos, `price`.
- Orden: relevancia, precio/m², fecha.

---

## 6. Ofertas vinculantes (opcional avanzado)

- Fuera del alcance típico MVP: requiere flujo legal, firma electrónica cualificada y depósito.
- Si existe: estados `OFFER_SUBMITTED` → `ACCEPTED` con abogado en circuito; **no** improvisar.

---

## 7. Privacidad y PII

- Ocultar número exacto en listados públicos (mostrar “contactar agencia”).
- Retención de leads con base legal; export/borrado (**FE-011**, RGPD).

---

## 8. APIs sugeridas

| Método | Ruta |
|--------|------|
| `GET` | `/api/listings` | facetas + cursor |
| `GET` | `/api/listings/:id` | redacción por rol |
| `POST` | `/api/listings/:id/inquiries` | throttle |
| `POST` | `/api/listings/:id/visit-requests` | calendario agente |

---

## 9. Referencias

- **17**, **BE-002**, **BE-007**, **BE-008**, **FE-011**; hub **14**; restaurante solo si “local” híbrido **12/13**.

---

## 10. Checklist

- [ ] Textos legales revisados por profesional del país.
- [ ] Precio: IVA/ITP/ notas aclaratorias según norma local en UI.
- [ ] Fotos con derecho de imagen de estancias ajenas.
- [ ] Terrenos: no prometer urbanizabilidad sin informe urbanístico.
