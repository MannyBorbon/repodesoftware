# Arquetipo: marketplace C2C regional — reputación, preguntas, envíos y disputas

> Patrones para **listados** entre particulares o PYMEs, **preguntas públicas**, **ofertas**, **reputación bidireccional**, **logística** (propio o integrador) y **mediación**. Referencia genérica de mercados C2C; cumplimiento fiscal y consumerista es local.

---

## 1. Actores

- **Vendedor:** publica, responde, envía o coordina pickup.
- **Comprador:** pregunta, oferta, paga (escrow opcional), califica.
- **Plataforma:** comisión, mediación, políticas, fraude.

---

## 2. Modelo de datos (extracto Prisma)

```prisma
model Listing {
  id          String   @id @default(cuid())
  sellerId    String
  title       String
  description String
  priceCents  Int
  currency    String   @default("EUR")
  status      String   @default("ACTIVE") // ACTIVE | RESERVED | SOLD | REMOVED
  categoryId  String
  createdAt   DateTime @default(now())

  questions   ListingQuestion[]
  offers      Offer[]
  orders      Order[]   // reutiliza patrón BE-004
}

model ListingQuestion {
  id         String   @id @default(cuid())
  listingId  String
  listing    Listing  @relation(fields: [listingId], references: [id], onDelete: Cascade)
  askerId    String
  body       String
  answer     String?
  createdAt  DateTime @default(now())

  @@index([listingId])
}

model Offer {
  id         String   @id @default(cuid())
  listingId  String
  listing    Listing  @relation(fields: [listingId], references: [id], onDelete: Cascade)
  buyerId    String
  amountCents Int
  status     String   @default("OPEN") // OPEN | ACCEPTED | REJECTED | EXPIRED
  expiresAt  DateTime
}

model UserReputation {
  userId       String @id
  score        Float  // agregado
  salesCount   Int
  purchasesCount Int
  disputesLost Int    @default(0)
}
```

---

## 3. Reputación

- Señales: transacciones completadas, tiempo de respuesta, disputas perdidas.
- **Bidireccional:** comprador también acumula señal si aplica (reducir compradores fraudulentos).
- Evitar “solo estrellas” sin texto en categorías de riesgo (electrónica, vehículos).

---

## 4. Preguntas al vendedor

- Públicas por defecto (transparencia); opción privada solo si política clara.
- Anti-spam: límite diario, captcha suave en alta frecuencia (**BE-010**).

---

## 5. Ofertas y precio

- Contraoferta opcional; caducidad automática (`expiresAt` job).
- Al aceptar oferta: bloquear listing `RESERVED`, crear orden pendiente de pago.

---

## 6. Envíos

| Modo | Descripción |
|------|-------------|
| Integrador | Etiqueta API carrier; tracking unificado |
| Acuerdo directo | Riesgo mayor; disclaimers y límites de cobertura de disputa |

- Direcciones: minimizar exposición (no mostrar CP completo al público).

---

## 7. Disputas y fraude

- Estados: `OPEN` → `UNDER_REVIEW` → `RESOLVED_BUYER` | `RESOLVED_SELLER`.
- Evidencia: fotos, tracking; retención acorde a ley.
- Listas de dispositivos/cuentas de alto riesgo (interno, no discriminación arbitraria ilegal).

---

## 8. Pagos

- Escrow / liberación al confirmar recepción o timeout (**BE-006**, **BE-011**).
- Comisión plataforma transparente antes de pagar.

---

## 9. APIs sugeridas

| Método | Ruta |
|--------|------|
| `POST` | `/api/listings` |
| `POST` | `/api/listings/:id/questions` |
| `POST` | `/api/listings/:id/offers` |
| `POST` | `/api/listings/:id/offers/:offerId/accept` |
| `POST` | `/api/disputes` |

---

## 10. Referencias

- **BE-004**, **BE-008**, **BE-010**, **18** si híbrido retail; hub **14**.

---

## 11. Checklist

- [ ] Política de venta y envíos aceptada al publicar.
- [ ] Ofertas caducan sin dejar listing bloqueado indefinidamente.
- [ ] Mediación documentada y tiempos máximos comunicados.
