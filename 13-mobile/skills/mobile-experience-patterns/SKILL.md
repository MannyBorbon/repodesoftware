# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\mobile-experience-patterns\SKILL.md

---

---
name: mobile-experience-patterns
description: >-
  Delivers strong mobile web and installable experiences: responsive breakpoints,
  touch targets, safe areas, scroll performance, offline/PWA with clear cache
  strategy, network resilience, and high-level React Native or Expo guidance when
  the stack matches. Use for mobile web, responsive, PWA, installable app, touch
  UI, Expo, React Native, or app-store readiness in JS ecosystems.
---

# Mobile y experiencia instalable â€” proceso ejecutable

## CuÃ¡ndo aplicar

Layouts responsive, PWA, â€œinstalableâ€, touch, safe-area notches, performance mÃ³vil, RN/Expo cuando el repo ya los usa.

## Mobile web â€” reglas duras

| Regla | ImplementaciÃ³n |
|--------|----------------|
| Ãrea tÃ¡ctil | MÃ­nimo ~44Ã—44px de Ã¡rea efectiva; aumentar hit slop invisible si el diseÃ±o es denso |
| Hover | No depender de `:hover` para revelar acciones crÃ­ticas |
| Scroll | Evitar shadow/blur pesados en elementos grandes que se mueven con scroll |
| Viewport | `meta viewport` correcto; probar zoom accidental por `maximum-scale=1` solo si hay razÃ³n accesible documentada |

## Safe areas y notch

- Respetar `env(safe-area-inset-*)` en footers fijos y CTAs inferiores.
- Modales fullscreen: padding inferior extra en iOS.

## Rendimiento red lenta

- Skeletons coherentes con layout final (reduce CLS).
- Datos: stale-while-revalidate / revalidaciÃ³n segÃºn stack del proyecto.
- Evitar spinners infinitos; timeout con mensaje y reintento.

## PWA (solo si el usuario lo pide o el proyecto ya es PWA)

Checklist:

1. **HTTPS** en producciÃ³n.
2. **`manifest.webmanifest`**: `name`, `short_name`, `start_url`, `display` (`standalone` o `minimal-ui`), iconos mÃºltiples tamaÃ±os.
3. **Service worker** con alcance acotado; estrategia de cache nombrada y **plan de actualizaciÃ³n** (bump de cache version + skipWaiting/client claim documentado).
4. Explicar al usuario cÃ³mo forzar actualizaciÃ³n si el SW queda pegado.

## Permisos sensibles

- GeolocalizaciÃ³n, notificaciones, Bluetooth: solicitar **solo** tras gesto explÃ­cito del usuario y contexto claro del beneficio.

## React Native / Expo (alto nivel)

- Seguir versiones del proyecto; no subir SDK sin migraciÃ³n leÃ­da.
- NavegaciÃ³n y deep links planificados antes de muchas pantallas.
- Preferir APIs de plataforma y librerÃ­as ya adoptadas en el monorepo.
- Listas largas: virtualizaciÃ³n (`FlashList`/`FlatList` segÃºn proyecto).

## Checklist

- [ ] Touch targets y flujo sin hover-only.
- [ ] Safe areas en UI fija.
- [ ] Scroll performante (sin efectos caros globales).
- [ ] PWA: HTTPS + manifest + SW con estrategia y actualizaciÃ³n.
- [ ] Permisos no spam en first paint.

## Gestos y navegaciÃ³n mÃ³vil

- Swipe back del SO no debe romper drawers: gestos horizontales en componentes con cuidado de `touch-action`.
- Evitar `100vh` ciego en mÃ³vil para modales; usar `dvh`/`svh` si el CSS del proyecto lo soporta o compensaciÃ³n conocida.

## Teclado virtual (formularios)

- Scroll al campo enfocado si el teclado lo tapa; no fijar CTA de envÃ­o bajo teclado sin `visualViewport` o patrÃ³n probado.

## Expo / builds

- Diferenciar dev client vs store build; variables `EAS` documentadas; no commitear keystores.

## DefiniciÃ³n de hecho (DoD) mobile

- [ ] Probar al menos un viewport estrecho (375px) en layout crÃ­tico.
- [ ] Lista de â€œno probado en dispositivo realâ€ explÃ­cita si solo hubo emulaciÃ³n.

## Referencia

Breakpoints, testing mental iOS/Android, fallos comunes SW: [reference.md](reference.md).

