# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\marketing-websites-performance\reference.md

---

# Marketing / performance â€” referencia

## JSON-LD (cuando aplique)

- `Organization` en home.
- `Article` en posts con `headline`, `datePublished`, `author`.

Validar con Rich Results Test cuando el usuario lo pida.

## robots.txt / sitemap

- `sitemap.xml` enlazado desde robots.
- No bloquear recursos crÃ­ticos de render inadvertidamente.

## Lighthouse en CI

- Umbrales acordados con el equipo; fallar build solo si estÃ¡ configurado en el repo (no imponer de nuevas sin acuerdo).

## Blog / CMS headless

- Prevenir N+1 de imÃ¡genes: usar tamaÃ±os derivados del design.
- Preview drafts autenticados o token de preview segÃºn CMS.

## Structured data â€” cuÃ¡ndo no aÃ±adir

- No duplicar JSON-LD contradictorio con microdata visible.
- No prometer `Product` rich results sin datos reales de oferta (precio, disponibilidad).

## InternacionalizaciÃ³n SEO

- `hreflang` bidireccional entre todas las variantes; `x-default` cuando aplique.

## Analytics

- Eventos con nombres estables; versionar esquema de analytics si hay breaking change.

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

