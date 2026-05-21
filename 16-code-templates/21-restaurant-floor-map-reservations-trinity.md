# Plantilla: mapa de mesas tipo “floor plan” + reglas por grupo + trinidad de liberación

> Reservas con **mapa interactivo** (SVG/canvas 2D por zona: comedor, patio, terraza…), **reglas configurables** según tamaño de grupo (duración + buffer = bloqueo total), **mesas unificables** y tres **disparadores** de liberación: tiempo automático, **POS** (ej. Soft Restaurant vía webhook) y **manual**. No afilia a marcas; adapta nombres de POS a tu integración.

**Orden UX obligatorio:** el cliente elige **primero el número de personas** → el sistema resuelve la **regla** (duración + buffer) → luego **fecha y hora** → entonces el **mapa** muestra verde/rojo según solapes. Sin este orden el mapa mentiría.

---

## 1. Tabla de reglas (panel admin)

Equivalente lógico a tu tabla:

| Tamaño del grupo | Duración reserva | Buffer limpieza | Bloqueo total (calculado) |
|------------------|------------------|-----------------|---------------------------|
| 1–2 personas     | 90 min           | 15 min          | **105 min**               |
| 3–6 personas     | 120 min          | 15 min          | **135 min**               |
| 7+ personas      | 150 min          | 20 min          | **170 min**               |

En BD puedes guardar `durationMinutes` y `bufferMinutes` y calcular `totalBlockMinutes = duration + buffer` en servidor **al guardar y al leer** (una sola fuente de verdad).

```prisma
model ReservationRule {
  id                 String   @id @default(cuid())
  locationId         String
  partyMin           Int      // 1
  partyMax           Int      // 2, 6, o 999 para "7+"
  durationMinutes    Int
  bufferMinutes      Int
  sort               Int      @default(0) // evaluar reglas de mayor a menor partyMax

  @@index([locationId])
}
```

**Resolución de regla:** dado `partySize`, elegir la fila con `partyMin <= partySize <= partyMax` más específica (menor rango); si ninguna coincide, error de configuración en admin.

---

## 2. Zonas del local y mesas en el mapa

```prisma
enum FloorZoneKind {
  INTERIOR
  PATIO
  TERRACE
  BAR
  PRIVATE_ROOM
}

model FloorZone {
  id         String       @id @default(cuid())
  locationId String
  name       String       // "Interior"
  kind       FloorZoneKind
  sort       Int          @default(0)
  /// SVG viewBox o ancho/alto en px para colocar mesas
  layoutWidth  Int       @default(1200)
  layoutHeight Int       @default(800)
  tables     RestaurantTable[]
}

enum TableOperationalState {
  AVAILABLE_FOR_BOOKING // verde público (si slot libre)
  RESERVED_PENDING      // reserva confirmada futura
  SEATED                  // comiendo (rojo en mapa público)
  CLEANING                // amarillo: post-POS o post-tiempo, no rebook hasta liberar limpieza
  MANUAL_HOLD             // bloqueo staff
}

model RestaurantTable {
  id              String   @id @default(cuid())
  floorZoneId     String
  floorZone       FloorZone @relation(fields: [floorZoneId], references: [id], onDelete: Cascade)
  code            String   // "T12" — único por location
  labelPublic     String?  // "Mesa 12 (Ventana)"
  capacity        Int      // comensales máximos en mesa sola
  /// posición en layout 2D (coordenadas relativas a la zona)
  posX            Float
  posY            Float
  width           Float
  height          Float
  rotationDeg     Float    @default(0)
  mergeGroupId    String?
  mergeGroup      TableMergeGroup? @relation(fields: [mergeGroupId], references: [id])
  operationalState TableOperationalState @default(AVAILABLE_FOR_BOOKING)
}

model TableMergeGroup {
  id       String @id @default(cuid())
  name     String?
  capacityWhenMerged Int  // ej. 8 cuando T1+T2 juntas
  tables   RestaurantTable[]
}
```

**Mesas unificables:** `RestaurantTable.mergeGroupId` compartido. Para `partySize` que requiere grupo, la unidad reservable es el **grupo** (no mesas sueltas): capacidad = `capacityWhenMerged`; al reservar se bloquean **todas** las mesas del grupo con el **mismo** `totalBlock` de la regla aplicable al grupo.

---

## 3. Consulta de disponibilidad (la “magia” en milisegundos)

Entrada: `locationId`, `partySize`, `startAt` (en TZ del local).

1. Resolver **regla** → `durationMinutes`, `bufferMinutes` → `blockEnd = startAt + duration + buffer`.
2. Candidatos: mesas con `capacity >= partySize` **o** grupos unificados con `capacityWhenMerged >= partySize`.
3. Para cada candidato, comprobar **solape** con:
   - reservas existentes `CONFIRMED`/`SEATED` cuyo intervalo `[start, blockEndReserva]` intersecta `[startAt, blockEnd]`;
   - otros holds (limpieza prolongada, evento privado).
4. Pintar **verde** si libre en todo el intervalo; **rojo** si cualquier solape.

SQL conceptual (PostgreSQL):

```sql
-- Pseudocódigo: EXISTS reserva que solape [startAt, blockEnd)
-- reservation usa reservedStart, reservedEnd (fin = inicio + regla de ESA reserva)
WHERE NOT EXISTS (
  SELECT 1 FROM reservations r
  WHERE r.table_id = :tableId
    AND r.status IN ('CONFIRMED','SEATED')
    AND r.reserved_start < :blockEnd
    AND r.reserved_end   > :startAt
)
```

**Importante:** `reservedEnd` de cada fila debe calcularse con **la regla del grupo de esa reserva**, no una duración fija global.

---

## 4. Mapa UI (tipo “maps” pero 2D planta)

- **Capas:** un selector de zona (`FloorZone`) recarga el layout; dentro, `<svg>` con `<rect>` o `<g>` por mesa; pan/zoom con `transform` o librería (react-zoom-pan-pinch) respetando **`prefers-reduced-motion`**.
- **Colores sugeridos:** libre = verde; no reservable = rojo; selección = borde azul (como tu mockup **Mesa Vista**); **limpieza** puede ser ámbar solo en panel staff y rojo/ gris en público hasta liberar.
- **Accesibilidad:** lista alternativa de mesas disponibles con mismos datos (**FE-010**); no solo color.
- Referencia visual: puedes anexar en tu repo assets del mockup bajo `docs/` (no incluidos aquí).

---

## 5. La trinidad de liberación de mesa

Objetivo: el **primer disparador válido** que cierre el ciclo de “mesa ocupada → libre para reservar” gana, sin dejar huecos inseguros.

| Disparador | Origen | Comportamiento |
|------------|--------|----------------|
| **A — Tiempo (respaldo)** | Cron/job al `blockEnd` de la reserva | Si la mesa sigue `SEATED` o sin evento POS, forzar transición a `AVAILABLE_FOR_BOOKING` o a `CLEANING` + auto-limpieza buffer (política tuya). |
| **B — POS (acelerador)** | Webhook “cuenta cerrada” | Mesa → **`CLEANING`** (no verde público aún); tras `bufferMinutes` o acción staff → disponible. Verificar firma del webhook (**BE-011**). |
| **C — Manual** | App staff | Marcar “mesa lista”, “bloquear por evento”, “liberar ya”. |

### 5.1 Tabla de eventos (auditoría + concurrencia)

```prisma
enum TableReleaseSource {
  AUTO_TIMER
  POS_WEBHOOK
  MANUAL_STAFF
}

model TableReleaseEvent {
  id         String             @id @default(cuid())
  tableId    String
  source     TableReleaseSource
  payload    Json?
  createdAt  DateTime           @default(now())
  /// Idempotencia POS: eventId único del proveedor
  externalId String?            @unique
}
```

- `externalId` evita doble aplicación del mismo cierre de cuenta.
- Transiciones en **una transacción** Prisma: leer estado, validar, escribir, insertar evento.

### 5.2 Estado amarillo (limpieza)

- Público: la mesa **no** aparece verde hasta `CLEANING` resuelto (tiempo o manual).
- Staff: ver amarillo en mapa backoffice acelera operación.

---

## 6. APIs sugeridas

| Método | Ruta | Uso |
|--------|------|-----|
| `GET` | `/api/locations/:id/reservation-rules` | Admin + cliente (solo lectura pública si quieres transparencia) |
| `PUT` | `/api/admin/locations/:id/reservation-rules` | CRUD reglas |
| `GET` | `/api/locations/:id/floor-zones` | Zonas + layout |
| `GET` | `/api/locations/:id/table-availability` | Query: `partySize`, `startAt` → lista mesas + estado color |
| `POST` | `/api/locations/:id/reservations` | Mesa(s) elegidas + ventana calculada |
| `POST` | `/api/webhooks/pos/table-release` | Soft Restaurant u otro; **BE-010** + firma |

---

## 7. Grupos grandes (12 personas, etc.)

- Si no hay `TableMergeGroup` válido → mostrar CTA “Llámanos” o cola manual (**20** para leads si quieres).
- Si hay combinación óptima (bin packing simple): fuera de alcance MVP; documenta “solo grupos predefinidos en admin”.

---

## 8. Seguridad y límites

- **BE-010** en búsqueda de disponibilidad y webhooks POS.
- No confíes en hora del cliente: validar TZ del `Location`.
- Panel staff: **RBAC** (solo `STAFF`/`MANAGER`).

---

## 9. Referencias cruzadas

- **`13-restaurant-menu-order-reservation-platform.md`** — reservas por slots (complemento; aquí mesa fija + mapa).
- **`12-restaurant-ui-ux-premium.md`** — wizard y a11y.
- **`06-payment-integration.md`**, **BE-011** — seña o pago de reserva si aplica.
- **`14-archetype-platforms-hub.md`** — si combinas con marketplace.

---

## 10. Checklist

- [ ] Orden de selectores: personas → fecha/hora → mapa.
- [ ] `totalBlock` siempre calculado desde regla, no desde cliente.
- [ ] Solape probado con reserva que termina “dentro” del bloque del nuevo comensal.
- [ ] Webhook POS idempotente con `externalId`.
- [ ] Amarillo limpieza no publica hueco falso antes de tiempo.

---

## 11. Anexo — ejemplo mínimo React + SVG (mapa clicable)

Objetivo: **copiar y adaptar** sin acoplarte a shadcn/MUI; suficiente para validar hit-testing, foco teclado y leyenda textual. En Next.js App Router, archivo cliente: `'use client'` arriba del componente.

**Tipos** (alineados a lo que devolvería `GET .../table-availability`):

```typescript
// types/floor-map.ts
export type TableAvailabilityState = 'available' | 'unavailable' | 'cleaning';

export type FloorMapTableDTO = {
  id: string;
  code: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  state: TableAvailabilityState;
};
```

**Componente** — mesas como `<rect>` dentro de un `<svg>`; selección con borde; **no** solo color (texto en `aria-label`):

```tsx
// components/FloorMapTablePicker.tsx
'use client';

import { useCallback, useId, useState } from 'react';
import type { FloorMapTableDTO, TableAvailabilityState } from '@/types/floor-map';

const fillFor = (s: TableAvailabilityState, selected: boolean): string => {
  if (selected) return '#1e3a5f';
  if (s === 'available') return '#15803d';
  if (s === 'cleaning') return '#ca8a04';
  return '#b91c1c';
};

const strokeFor = (selected: boolean) => (selected ? '#fbbf24' : '#0f172a');

type Props = {
  zoneName: string;
  tables: FloorMapTableDTO[];
  onSelect?: (table: FloorMapTableDTO | null) => void;
};

export function FloorMapTablePicker({ zoneName, tables, onSelect }: Props) {
  const legendId = useId();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const select = useCallback(
    (t: FloorMapTableDTO) => {
      const next = selectedId === t.id ? null : t.id;
      setSelectedId(next);
      const chosen = next ? tables.find((x) => x.id === next) ?? null : null;
      onSelect?.(chosen);
    },
    [onSelect, selectedId, tables],
  );

  return (
    <section aria-labelledby={legendId} className="flex flex-col gap-4">
      <h2 id={legendId} className="text-lg font-semibold text-slate-900">
        Plano: {zoneName}
      </h2>

      {/* Leyenda: nunca confiar solo en color */}
      <ul className="flex flex-wrap gap-4 text-sm text-slate-700">
        <li>
          <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-green-700" aria-hidden /> Libre
        </li>
        <li>
          <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-red-700" aria-hidden /> No disponible
        </li>
        <li>
          <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-amber-600" aria-hidden /> Limpieza (staff / no reservable)
        </li>
        <li>
          <span className="mr-2 inline-block h-3 w-3 rounded border-2 border-amber-400 bg-slate-800" aria-hidden /> Seleccionada
        </li>
      </ul>

      <div className="overflow-auto rounded-lg border border-slate-200 bg-stone-100 p-4">
        <svg
          viewBox="0 0 800 520"
          width="100%"
          height="auto"
          role="img"
          aria-label={`Mapa de mesas de ${zoneName}. Usa Tab para moverte entre mesas.`}
          className="min-h-[280px] touch-pan-x touch-pan-y"
        >
          <rect width="800" height="520" fill="#e7e5e4" rx="8" />
          {tables.map((t) => {
            const selected = t.id === selectedId;
            const disabled = t.state === 'unavailable' || t.state === 'cleaning';
            const label = `${t.label}, ${t.state === 'available' ? 'libre' : t.state === 'cleaning' ? 'en limpieza' : 'no disponible'}${selected ? ', seleccionada' : ''}`;
            return (
              <g key={t.id}>
                <rect
                  x={t.x}
                  y={t.y}
                  width={t.width}
                  height={t.height}
                  rx={6}
                  fill={fillFor(t.state, selected)}
                  stroke={strokeFor(selected)}
                  strokeWidth={selected ? 4 : 1}
                  opacity={disabled && !selected ? 0.85 : 1}
                  role="button"
                  tabIndex={disabled ? -1 : 0}
                  aria-label={label}
                  aria-pressed={selected}
                  onClick={() => !disabled && select(t)}
                  onKeyDown={(e) => {
                    if (disabled) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      select(t);
                    }
                  }}
                />
                <text
                  x={t.x + t.width / 2}
                  y={t.y + t.height / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#f8fafc"
                  fontSize={14}
                  fontWeight={600}
                  pointerEvents="none"
                >
                  {t.code}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {selectedId ? (
        <p className="text-sm text-slate-600" aria-live="polite">
          Mesa elegida: {tables.find((x) => x.id === selectedId)?.label ?? selectedId}
        </p>
      ) : (
        <p className="text-sm text-slate-500">Elige una mesa libre en el plano.</p>
      )}
    </section>
  );
}
```

**Datos de prueba** (tres mesas; coordenadas arbitrarias):

```typescript
export const demoTables: FloorMapTableDTO[] = [
  { id: '1', code: 'T12', label: 'Mesa 12 (Interior — ventana)', x: 120, y: 160, width: 88, height: 72, state: 'available' },
  { id: '2', code: 'T10', label: 'Mesa 10', x: 240, y: 160, width: 88, height: 72, state: 'unavailable' },
  { id: '3', code: 'T16', label: 'Mesa 16', x: 360, y: 160, width: 88, height: 72, state: 'cleaning' },
];
```

**Respuesta JSON sugerida** (backend alinea `state` con tu consulta de solapes + operación):

```json
{
  "zone": { "id": "z1", "name": "Interior" },
  "blockEndAt": "2025-10-25T22:15:00+02:00",
  "tables": [
    { "id": "1", "code": "T12", "label": "Mesa 12 (Interior — ventana)", "x": 120, "y": 160, "width": 88, "height": 72, "state": "available" }
  ]
}
```

**Siguientes pasos** (no incluidos en el MVP del anexo): pan/zoom (`transform` + pointer events o librería), **lista paralela** de mesas libres para lectores de pantalla (**FE-010**), y sincronización en tiempo real (SSE/WebSocket) si el POS cambia estados.

---

## ¿Tiene sentido?

Sí: separar **ventana de ocupación** (reserva + buffer) de **estado operativo** (comiendo / limpieza) y usar **tres fuentes** de liberación con idempotencia y auditoría es el patrón habitual en sistemas que mezclan **web + operación física + terceros (POS)**.
