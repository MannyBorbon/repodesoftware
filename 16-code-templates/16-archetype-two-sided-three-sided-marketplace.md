# Arquetipo: marketplace bilateral y trilateral (servicio bajo demanda / delivery)

> Patrones para **oferta** y **demanda** acoplados en tiempo real (viaje, entrega), con pagos, reputación y disputas. Tercer actor (restaurante, comercio) en **delivery**. Sin afiliación a marcas; revisa licencias de mapas y transporte en tu jurisdicción.

---

## 1. Roles

| Rol | Bilateral (ej. transporte) | Trilateral (ej. comida) |
|-----|-----------------------------|-------------------------|
| Consumidor | Solicita servicio | Pide de restaurante |
| Proveedor de servicio | Conductor / profesional | Repartidor |
| Inventario / preparación | — | Restaurante / dark store |

---

## 2. Estados máquina — “viaje” o “entrega”

```text
REQUESTED → MATCHING → ASSIGNED → IN_PROGRESS → COMPLETED
                ↘ CANCELED_BY_USER / CANCELED_BY_PROVIDER / NO_SHOW / FAILED_PAYMENT
```

- Transiciones solo en **servidor**; cliente muestra estado derivado.
- **Timeouts** por estado (ej. si nadie acepta en T minutos → `CANCELED` o re-match).

---

## 3. Modelo Prisma (esquema conceptual)

```prisma
enum TripStatus {
  REQUESTED
  MATCHING
  ASSIGNED
  IN_PROGRESS
  COMPLETED
  CANCELED
}

model Trip {
  id              String     @id @default(cuid())
  riderId         String
  rider           User       @relation("RiderTrips", fields: [riderId], references: [id])
  driverId        String?
  driver          User?      @relation("DriverTrips", fields: [driverId], references: [id])
  status          TripStatus @default(REQUESTED)
  pickupLat       Float
  pickupLng       Float
  dropoffLat      Float
  dropoffLng      Float
  quotedPriceCents Int?
  finalPriceCents  Int?
  stripePaymentIntentId String? @unique
  createdAt       DateTime   @default(now())
  updatedAt       DateTime   @updatedAt

  events          TripEvent[]
}

model TripEvent {
  id        String   @id @default(cuid())
  tripId    String
  trip      Trip     @relation(fields: [tripId], references: [id], onDelete: Cascade)
  type      String   // status_change | location_ping | payment_captured
  payload   Json
  createdAt DateTime @default(now())

  @@index([tripId, createdAt])
}

/// Trilateral: Order ligado a Restaurant + Courier (simplificado)
model DeliveryOrder {
  id            String @id @default(cuid())
  customerId    String
  restaurantId  String
  courierId     String?
  status        String // parallel a TripStatus + kitchen_substates
  // … ver FS-003 restaurante para líneas de menú
}
```

---

## 4. Matching (alto nivel)

1. **Radio geográfico** alrededor del pickup; filtrar conductores `ONLINE` y no bloqueados.
2. **Score**: distancia, rating, tasa de aceptación, antigüedad (cuidado sesgo — revisión ética).
3. **Oferta en cascada**: notificar a top K; primer `ACCEPT` gana (transacción o row lock en `Trip`).
4. **Surge pricing** (opcional): multiplicador acotado y transparente al usuario antes de confirmar.

---

## 5. Ubicación y privacidad

- Muestrear GPS en intervalos razonables; **no** almacenar traza completa eterna sin base legal.
- Redondear coordenadas en vistas públicas si se muestran mapas compartidos.
- Política de retención documentada para pings.

---

## 6. Pagos y retención

- Autorización al inicio; **captura** al completar (Stripe PaymentIntent `capture` manual).
- Comisiones plataforma: `application_fee_amount` o ledger interno post-captura.
- **Disputas:** estado `DISPUTED`; congelar reparto según reglas; ver **BE-011**.

---

## 7. APIs sugeridas

| Método | Ruta | Uso |
|--------|------|-----|
| `POST` | `/api/trips` | Crear solicitud + cotización |
| `POST` | `/api/trips/:id/accept` | Conductor |
| `POST` | `/api/trips/:id/cancel` | Actor autorizado |
| `POST` | `/api/trips/:id/location` | Ping (throttle **BE-010**) |
| `POST` | `/api/trips/:id/complete` | Cierra + captura pago |

---

## 8. Colas y tiempo real

- Notificaciones push/WebSocket para cambios de estado (no sustituye fuente de verdad en BD).
- Outbox para side-effects (email, analytics).

---

## 9. Referencias

- **BE-004**, **BE-006**, **BE-011**, **BE-010**; restaurante **FS-003**; hub **14**.

---

## 10. Checklist

- [ ] Geofence y precio acordados antes de `ASSIGNED`.
- [ ] Cancelaciones con penalización documentada y consentimiento.
- [ ] Conductores/repartidores con verificación KYC si la ley lo exige.
