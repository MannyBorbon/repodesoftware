# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\mobile-experience-patterns\reference.md

---

# Mobile / PWA â€” referencia

## Breakpoints

- DiseÃ±ar primero contenido mÃ³vil si el proyecto no dicta lo contrario.
- Alinear breakpoints a tokens Tailwind existentes si hay `tailwind.config`.

## Service worker â€” anti-patrones

- Cachear HTML shell sin versiÃ³n: usuarios atrapados en JS viejo.
- Cache-first agresivo en APIs autenticadas: riesgo de fuga de datos entre cuentas si no se segmenta correctamente (evitar cache de respuestas privadas salvo patrÃ³n seguro).

## RN performance rÃ¡pido

- Memoizar item renderer de listas costosas.
- Evitar re-renders por inline functions masivas en data props sin memo.

## Testing manual mÃ­nimo

- Safari iOS + Chrome Android (aunque sea vÃ­a DevTools device mode para primera pasada, declarar lÃ­mite).

## OrientaciÃ³n y split screen

- Tablets y foldables: comprobar breakpoints intermedios; no solo 375 y 1440.

## Dark mode en OLED

- Evitar gris #000 puro en texto largo si el contraste con gris texto falla; seguir tokens.

## PWA â€” actualizaciÃ³n forzada

- PatrÃ³n: listener `controllerchange` + toast â€œNueva versiÃ³n disponibleâ€ con botÃ³n recargar tras `skipWaiting` controlado por UX del producto.

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

