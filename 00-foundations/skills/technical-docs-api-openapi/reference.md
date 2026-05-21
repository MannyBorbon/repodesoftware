# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\technical-docs-api-openapi\reference.md

---

# DocumentaciÃ³n API â€” referencia extendida

## Esquema de error comÃºn (ejemplo)

```yaml
components:
  schemas:
    ErrorBody:
      type: object
      required: [code, message]
      properties:
        code: { type: string, example: VALIDATION_FAILED }
        message: { type: string }
        details:
          type: array
          items:
            type: object
            properties:
              path: { type: string }
              message: { type: string }
```

## DeprecaciÃ³n

- Header `Deprecation` / `Sunset` si estÃ¡ndar del equipo; aviso en docs y runtime logs `warn` una versiÃ³n antes.

## Webhooks documentados

- Esquema payload, firma, reintentos del proveedor, idempotencia esperada del consumidor.

## Estilo

- Voz imperativa para pasos; tablas para matrices; evitar pÃ¡rrafos largos sin titulares.

## Anti-patrones

- Documentar endpoints que no existen en cÃ³digo (drift); generar OpenAPI desde cÃ³digo si el proyecto ya lo hace.

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

