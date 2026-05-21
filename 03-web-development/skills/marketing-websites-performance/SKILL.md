# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\marketing-websites-performance\SKILL.md

---

---
name: marketing-websites-performance
description: >-
  Builds fast marketing and content sites: semantic HTML, heading outline, SEO
  metadata, Open Graph, Core Web Vitals, image and font strategy, lazy loading,
  minimal third-party JS, consent-aware analytics, and CMS-friendly structure.
  Use for landing, brochure, corporate site, blog, docs marketing, Lighthouse,
  SEO audit, static export, or performance fixes on Next/Vite/etc.
---

# Websites marketing + rendimiento â€” proceso ejecutable

## CuÃ¡ndo aplicar

Landings, sitios corporativos, blogs ligeros, pÃ¡ginas â€œbrochureâ€, documentaciÃ³n pÃºblica con marketing, optimizaciÃ³n Lighthouse/CWV.

## Fase 1 â€” HTML semÃ¡ntico y outline

- Un solo `h1` por pÃ¡gina (vista principal).
- JerarquÃ­a `h2`â†’`h3` sin saltos arbitrarios.
- Landmarks: `header`, `nav`, `main`, `footer`; `nav` con nombre accesible si hay varios.
- Skip link a `#main` si hay navegaciÃ³n larga repetida.

## Fase 2 â€” SEO tÃ©cnico mÃ­nimo

Por pÃ¡gina (o plantilla):

- `<title>` Ãºnico y descriptivo (â‰¤ ~60 caracteres Ãºtiles).
- `meta name="description"` coherente con contenido visible.
- `link rel="canonical"` cuando haya duplicados (query params, idiomas mal alternados).
- URLs legibles; evitar slugs solo numÃ©ricos salvo requisito.

Open Graph / Twitter cards si hay sharing esperado: `og:title`, `og:description`, `og:image` (dimensiones razonables), `og:url`.

## Fase 3 â€” Core Web Vitals (mental checklist)

| MÃ©trica | Acciones tÃ­picas |
|---------|------------------|
| LCP | Imagen hero con `priority`/fetchpriority, tamaÃ±o correcto, no bloquear con JS innecesario |
| CLS | Dimensiones width/height en imÃ¡genes/video; slots reservados para embeds |
| INP/TBT | Partir JS; defer/async; evitar handlers largos en main thread |

## Fase 4 â€” ImÃ¡genes

- Formatos modernos donde el pipeline lo permita (AVIF/WebP).
- `sizes` correcto en responsive.
- Lazy below the fold; **no** lazy en hero LCP.

## Fase 5 â€” Fuentes

- `font-display: swap` o estrategia acordada; subset si es posible.
- Evitar FOIT prolongado; limitar familias y pesos.

## Fase 6 â€” Terceros

- Cargar analytics/tags despuÃ©s de consentimiento si el mercado lo requiere.
- Documentar quÃ© script aÃ±ade quÃ©; orden de carga explÃ­cito.

## Fase 7 â€” InternacionalizaciÃ³n (si aplica)

- `hreflang` solo si hay versiones reales enlazadas.
- `lang` en `<html>` correcto por pÃ¡gina.

## Contenido y E-E-A-T (ligero, no SEO tÃ³xico)

- Autor, fecha actualizaciÃ³n en contenidos editoriales donde tenga sentido.
- No keyword stuffing; no texto oculto.

## Checklist entrega

- [ ] Outline y landmarks correctos.
- [ ] Meta title/description/canonical.
- [ ] OG si sharing.
- [ ] ImÃ¡genes con dimensiones y estrategia LCP.
- [ ] Fuentes sin bloqueo excesivo.
- [ ] Terceros bajo control / consent.

## Rendimiento avanzado (cuando el usuario pide â€œmÃ¡s rÃ¡pidoâ€)

- Partir JS por ruta; dynamic import para widgets below-fold pesados.
- Preconnect a orÃ­genes crÃ­ticos (`fonts.googleapis.com` solo si se usa; preferir self-host si el proyecto ya lo hace).
- Evitar layout forzado por lectura de layout tras escritura en loops (regla para cÃ³digo custom).

## Contenido duplicado

- PaginaciÃ³n con `rel=prev/next` solo si tiene sentido SEO del proyecto; canonical a serie principal si hay filtros infinitos.

## Accesibilidad marketing

- Contraste en hero sobre foto: overlay o scrim.
- Carruseles: controles visibles, pausa, no autoplay agresivo con sonido.

## DefiniciÃ³n de hecho (DoD) marketing

- [ ] Vista previa social (OG) verificable con herramienta si el usuario lo necesita.
- [ ] Sin regresiÃ³n de `h1` mÃºltiple por componentes reutilizados mal anidados.

## No hacer

- Trucos de cloaking u ocultar texto con CSS para bots.
- Cargas masivas de tracking en first load sin valor acordado.

## Referencia

JSON-LD bÃ¡sico, robots, sitemap: [reference.md](reference.md).

