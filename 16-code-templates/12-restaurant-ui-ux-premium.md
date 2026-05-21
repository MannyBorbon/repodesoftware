# Template: UI/UX premium — web y app de restaurante

> Patrones de **diseño y contenido** para menú en línea, pedido y reserva. Stack: **Next.js + Tailwind** (o equivalente). Complementa **`13-restaurant-menu-order-reservation-platform.md`** (datos y API).
> **Evidencia y método:** antes de componer piezas nuevas, lee [`../06-design/design-volumes/README.md`](../06-design/design-volumes/README.md) y [`../06-design/design-volumes/REFERENCIAS-GALERIAS-EVIDENCIA-Y-USO.md`](../06-design/design-volumes/REFERENCIAS-GALERIAS-EVIDENCIA-Y-USO.md). Patrones visuales reutilizables: **`11-galleries-inspired-ui-elements.md`**. Formularios y foco: capítulo **FE-010** en `alexandria/chapters/`.

---

## 1. Principios de marca (sin ser genérico)

| Principio | Qué evitar | Qué hacer |
|-------------|------------|-----------|
| **Calor humano** | Fondo blanco clínico + solo Inter | Fondo crema/lino muy suave (`stone-50`, `neutral-100`) o oscuro cálido (`stone-950` + acento ámbar/mostaza) con **una** familia display + **una** body legible |
| **Apetito** | Iconos stock de tenedor genéricos | Fotografía propia o stock **con misma temperatura de color** y recorte consistente (misma altura de card, mismo radio) |
| **Jerarquía** | 12 tamaños de título | 3 niveles: hero / sección / plato; precio siempre alineado y legible |
| **Confianza** | Solo “delicioso” | Horario **hoy**, tiempo estimado de preparación, política de alérgenos visible **antes** del checkout |

---

## 2. Tipografía sugerida (pares que funcionan en web)

- **Display (hero, nombres de sección):** *Fraunces*, *Playfair Display*, *Cormorant* — peso 600–700, `tracking-tight`.
- **UI y menú:** *Source Sans 3*, *DM Sans*, *Inter* — cuerpo 16–18px en móvil para descripciones de plato.
- **Nunca** uses display en párrafos largos; máximo 1–2 líneas bajo el nombre del plato.

```tsx
// app/layout.tsx — esquema next/font
// import { Fraunces, DM_Sans } from 'next/font/google'
// className en <body>: `${dmSans.variable} ${fraunces.variable} font-sans`
```

---

## 3. Estructura de página pública (IA)

1. **Hero** — imagen o video corto en loop suave; CTA primario **Ver menú** o **Pedir**; secundario **Reservar**.
2. **Barra contextual fija** (sticky) — logo, “Abierto hasta 23:00” o “Cerrado · abrimos mañana 13:00”, botón pedido/reserva.
3. **Menú por categorías** — anclas o tabs horizontales con scroll snap en móvil.
4. **Platos** — grid responsive; **un** CTA por card (“Añadir” / “Personalizar”).
5. **Historia / chef / proveniencia** — bloque breve con foto real (credibilidad).
6. **Reseñas / prensa** — logos o citas cortas; no carrusel infinito sin control de foco (**FE-010**).
7. **Footer** — dirección clicable (maps), teléfono `tel:`, alérgenos, redes, Aviso legal.

---

## 4. Tarjeta de plato (diseño “premium”)

- Imagen **3:2** o **4:3** fija; `object-cover`; placeholder skeleton con mismo ratio.
- Nombre + **línea** de descripción (máx. ~120 caracteres en UI).
- Precio alineado a **baseline** del título o esquina inferior derecha (elige una convención y repítela).
- Badges discretos: `Picante`, `Vegano`, `Sin gluten` (no solo color; texto o `aria-label`).
- Estado **Agotado**: imagen a 55% opacidad, badge “Hoy no disponible”, botón deshabilitado con `aria-disabled` y explicación.

```tsx
// Patrón visual (Tailwind) — adaptar tokens a tu theme
<article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition hover:shadow-md dark:border-stone-800 dark:bg-stone-950">
  <div className="relative aspect-[4/3] overflow-hidden">
    <img /* alt descriptivo: nombre + ingredientes clave */ className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
    {/* badge alérgenos: botón que abre dialog con lista textual, no solo icono */}
  </div>
  <div className="flex flex-1 flex-col gap-2 p-4">
    <div className="flex items-start justify-between gap-3">
      <h3 className="font-display text-lg font-semibold leading-snug text-stone-900 dark:text-stone-50">Nombre del plato</h3>
      <p className="shrink-0 text-base font-semibold tabular-nums text-stone-900 dark:text-stone-50">18,50 €</p>
    </div>
    <p className="line-clamp-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">Descripción breve.</p>
    <button type="button" className="mt-auto rounded-full bg-stone-900 px-4 py-2.5 text-sm font-medium text-white dark:bg-amber-400 dark:text-stone-950">
      Añadir al pedido
    </button>
  </div>
</article>
```

---

## 5. Menú en línea — UX crítica

- **Búsqueda y filtros** (vegetariano, sin gluten): resultados con **conteo** y estado vacío útil (“No hay platos sin gluten en esta categoría · ver menú completo”).
- **Modificadores** (tamaño, punto de carne, extras): flujo en **sheet o pasos**; resumen sticky del precio total antes de confirmar.
- **Carrito** — icono con contador; drawer en móvil; no ocultar **total + comisiones de envío** si aplica.
- **Horario del servicio:** si el pedido online cierra antes que el local, muéstralo en el carrito **antes** del pago.

---

## 6. Reserva de mesa — flujo en 3 pasos (wizard)

1. **Fecha + comensales + zona** (terraza / interior si aplica).
2. **Franja horaria** — solo slots reales desde API; zona horaria explícita.
3. **Datos de contacto** — nombre, teléfono, notas (cumpleaños, silla niños); checkbox política RGPD; confirmación clara con **número de reserva** y opción cancelar (enlace con token).

- Calendario: teclado completo (**FE-010**); días no disponibles deshabilitados y explicados.
- **Confirmación** por email/SMS: copy breve; enlaza plantilla **08-email-notifications.md**.

---

## 7. Estados que marcan diferencia de diseño

| Estado | Tratamiento UI |
|--------|----------------|
| Restaurante cerrado | Banner superior no intrusivo + CTA “Ver menú” (solo consulta) o “Reservar otro día” |
| Cocina muy ocupada | “Tiempo de preparación ~35 min” con color ámbar suave, no alarmista |
| Zona de reparto limitada | Mapa o lista de CP válidos **antes** del carrito |
| Error de pago | Mensaje humano + reintentar; sin stack trace |

---

## 8. Accesibilidad y alérgenos (obligatorio en UE / buena práctica)

- Lista de alérgenos en **texto** (14 alérgenos UE); iconos como refuerzo, no única fuente.
- `dialog` para ficha detallada del plato con ingredientes y alérgenos; foco atrapado y `aria-describedby`.
- Contraste mínimo **WCAG AA** sobre fotos: gradiente bajo texto o texto fuera de la imagen.

---

## 9. Motion (premium = sutil)

- Entrada de cards: `opacity` + `translateY` corto (150–200ms); **`prefers-reduced-motion: reduce`** → sin translate, solo fade o nada.
- Evita autoplay agresivo en hero; si hay video, botón “Activar sonido” explícito.

---

## 10. SEO local y rendimiento

- `LocalBusiness` / `Restaurant` en JSON-LD (horarios, dirección, menú URL).
- Imágenes: `sizes` correctos, **AVIF/WebP**, LCP en hero optimizado (no video pesado sin poster).
- Core Web Vitals: ver skill **marketing-websites-performance** si aplica.

---

## 11. App móvil (misma marca)

- Misma jerarquía que web; bottom bar: Menú | Pedido | Reservas | Cuenta.
- Touch targets **mín. 44px**; ver **`05-mobile-screens.md`**.

---

## Referencias cruzadas

| Necesitas… | Plantilla / capítulo |
|------------|----------------------|
| Datos, Prisma, reservas, pedidos | **`13-restaurant-menu-order-reservation-platform.md`** |
| Galerías y hero | **`11-galleries-inspired-ui-elements.md`** |
| Dashboard operación (cocina/sala) | **`04-dashboard-layout.md`** + **`05-ui-components.md`** |
| Pagos pedido online | **`06-payment-integration.md`** + **BE-011** |
| Email confirmación | **`08-email-notifications.md`** |

---

## Checklist “¿está listo para enseñar al cliente?”

- [ ] Hero y menú se ven **bien en móvil** sin zoom.
- [ ] Un comensal con lector de pantalla puede **pedir y reservar** sin atasco de foco.
- [ ] Alérgenos y total del pedido son **comprensibles** sin llamar al restaurante.
- [ ] Estados cerrado / agotado / error están **diseñados**, no son página en blanco.
