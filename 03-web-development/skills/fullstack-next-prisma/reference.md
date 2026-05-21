# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\fullstack-next-prisma\reference.md

---

# Fullstack Next + Prisma â€” referencia extendida

## RSC vs Route Handler vs Server Action (criterio)

| SituaciÃ³n | Preferencia |
|-----------|----------------|
| Formulario interno, sin API pÃºblica | Server Action + `revalidatePath` / `revalidateTag` si aplica |
| Cliente externo, webhooks, mobile | `route.ts` con mÃ©todo HTTP explÃ­cito |
| Datos de solo lectura complejos | RSC `async` component fetch |
| Mezclar en misma feature | Un solo estilo predominante por carpeta de feature |

## Plantilla mÃ­nima de error JSON (adaptar nombres)

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Invalid payload",
    "details": []
  }
}
```

No incluir `details` con datos sensibles.

## Prisma: transacciones

- Operaciones que deben ir juntas (orden + lÃ­nea de inventario): `prisma.$transaction`.
- Timeouts y reintentos solo donde tenga sentido idempotencia.

## Seguridad rÃ¡pida

- CSRF: seguir mecanismo de Next para actions; para APIs cookie-based usar protecciÃ³n que ya use el proyecto.
- Rate limit en login, reset password, webhooks duplicados.

## Anti-patrones

- `select *` masivo a cliente: proyectar campos.
- LÃ³gica de negocio duplicada en action y en route: extraer a servicio compartido.
- Confiar en validaciÃ³n solo en cliente.

## Esquema Zod en boundary (patrÃ³n)

```ts
const Body = z.object({
  title: z.string().trim().min(1).max(200),
  projectId: z.string().uuid(),
});
// const parsed = Body.safeParse(await request.json());
// if (!parsed.success) return NextResponse.json({ error: ... }, { status: 400 });
```

Reutilizar el mismo esquema en tests si el repo los tiene.

## Migraciones Prisma â€” orden seguro

1. Cambiar `schema.prisma`.
2. Generar migraciÃ³n con nombre descriptivo.
3. Revisar SQL generado en entorno de staging o local con copia de datos si hay tabla grande.
4. Plan de rollback: migraciÃ³n inversa o feature flag que tolere ambos esquemas brevemente.

## Seeds y datos de demo

- No sembrar secretos; datos anonimizados; IDs estables solo si los tests lo requieren.

## Observabilidad mÃ­nima

- Correlation id por request si existe middleware.
- Log de error en mutaciones con `code` interno estable (no string libre cambiante) para alertas.

## CuÃ¡ndo pedir aclaraciÃ³n al usuario

- Cambios breaking en API pÃºblica sin versiÃ³n.
- EliminaciÃ³n de columnas con datos productivos sin estrategia de migraciÃ³n de datos.
- Multi-tenant: si no estÃ¡ claro el campo de aislamiento (`orgId`, `tenantId`), preguntar antes de codificar.

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

