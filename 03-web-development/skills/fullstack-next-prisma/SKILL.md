# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\fullstack-next-prisma\SKILL.md

---

---
name: fullstack-next-prisma
description: >-
  Builds and refactors production fullstack web apps with Next.js App Router,
  TypeScript strict, Prisma, PostgreSQL, Zod, TanStack Query, Zustand, and
  shadcn-style UI. Use for Next.js, fullstack, SSR/RSC, server actions, route
  handlers, dashboards, SaaS, auth sessions, file uploads, emails, or any task
  matching the repo templates under 16-code-templates and 03-web-development.
---

# Fullstack Next + Prisma (proceso sin ambigÃ¼edad)

## CuÃ¡ndo aplicar esta skill

Aplica **siempre** que el workspace use Next.js (App Router) y/o Prisma, o el usuario pida features tÃ­picos: login, CRUD, dashboard, webhooks internos, paginaciÃ³n, bÃºsqueda, roles, facturaciÃ³n ligera, uploads, emails transaccionales.

Si el proyecto **no** usa Next/Prisma, di explÃ­citamente quÃ© stack detectaste y adapta solo las secciones de â€œlÃ­mites y seguridadâ€ sin inventar carpetas del template.

## Base de conocimiento (orden de lectura)

1. Si existe en workspace: `D:/repo de software/16-code-templates/` (plantillas concretas).
2. `D:/repo de software/03-web-development/` (React, Next, APIs, Tailwind).
3. `D:/repo de software/11-databases/` y cualquier guÃ­a Prisma del repo.
4. `D:/repo de software/05-security/` **antes** de tocar datos de usuario o pagos.
5. `package.json` del proyecto: versiones reales mandan sobre el repo de conocimiento.

Si una ruta no estÃ¡ montada en el workspace: indÃ­calo una vez y continÃºa con documentaciÃ³n oficial alineada a las versiones del `package.json`.

## Fase 0 â€” Aclarar contexto (30 segundos de razonamiento)

Responde internamente (y solo al usuario si falta dato crÃ­tico):

| Pregunta | Si no estÃ¡ claro |
|----------|-------------------|
| Â¿DÃ³nde vive la verdad de datos? | BD + migraciones; no solo UI |
| Â¿QuiÃ©n puede hacer quÃ©? | Modelar roles/permisos y ownership por fila |
| Â¿MutaciÃ³n vÃ­a Server Action o API route? | Seguir patrÃ³n existente del repo; no mezclar dos estilos nuevos |

## Fase 1 â€” ExploraciÃ³n obligatoria antes de codificar

1. Localizar `app/` o `src/app/`, `prisma/schema.prisma`, `middleware.ts`, `lib/`, `components/`, convenciÃ³n de imports (`@/`).
2. Buscar patrones existentes: `grep` / bÃºsqueda por `prisma.`, `auth`, `zod`, `server action`.
3. Identificar capa de acceso a datos (repositorios vs llamadas directas a Prisma) y **replicarla**.

No introducir una arquitectura nueva (hexagonal, DDD completo) si el proyecto es plano salvo peticiÃ³n explÃ­cita.

## Fase 2 â€” Reglas de implementaciÃ³n (no negociables)

### TypeScript

- `strict` respetado; evitar `any`. Si unavoidable: una lÃ­nea comentando por quÃ© y acotar tipo.
- Tipos inferidos de Prisma donde ayuden; DTOs explÃ­citos en fronteras HTTP/UI pÃºblicas.

### ValidaciÃ³n

- **Toda** entrada externa: `body`, `searchParams`, `cookies` relevantes, headers firmados, payloads de webhook: validar con Zod (o esquema ya usado en el proyecto) **en el mismo archivo** que la ruta o action, o en mÃ³dulo `schemas/` coherente.

### AutorizaciÃ³n

- PatrÃ³n: autenticar â†’ cargar recurso â†’ comprobar **ownership** o permiso fino â†’ ejecutar mutaciÃ³n.
- Nunca confiar en `userId` enviado por el cliente sin verificar sesiÃ³n/token del lado servidor.

### Errores

- No filtrar stack traces ni detalles de DB al cliente.
- CÃ³digos HTTP coherentes; cuerpo JSON estable (`{ error: { code, message } }` o convenciÃ³n del proyecto).

### Entorno

- Nuevas variables: aÃ±adir a `.env.example` con valor ficticio y descripciÃ³n.
- Secretos solo en env; no en cÃ³digo ni en logs.

### Prisma / SQL

- Solo consultas parametrizadas vÃ­a Prisma; raw SQL solo si ya existe patrÃ³n y con parÃ¡metros enlazados.
- Migraciones: nombre claro; revisar Ã­ndices en FKs y columnas de filtro frecuente.

### UI con datos

- Estados explÃ­citos: loading, vacÃ­o, error, Ã©xito (no â€œpantalla en blancoâ€).
- Evitar waterfalls innecesarios: agrupar fetches donde el patrÃ³n del proyecto lo permita (RSC + suspense boundaries o TanStack Query segÃºn corresponda).

### Auth y sesiÃ³n (si el proyecto tiene login)

1. Identificar proveedor actual (NextAuth, Clerk, Auth.js, custom JWT, etc.); **no** sustituirlo sin pedido explÃ­cito.
2. Tras login: sesiÃ³n httpOnly o patrÃ³n del framework; nunca guardar tokens de larga duraciÃ³n en `localStorage` salvo que el proyecto ya lo haga por requisitos documentados.
3. Rutas protegidas: comprobar sesiÃ³n en **servidor** (middleware solo como filtro rÃ¡pido; la autorizaciÃ³n fina sigue en action/handler).
4. CSRF: respetar el mecanismo del stack para cookies de sesiÃ³n.

### PaginaciÃ³n, bÃºsqueda y orden

- Cursor-based pagination para feeds grandes; offset solo si volÃºmenes son bajos o ya es patrÃ³n del repo.
- Orden por columna indexada; documentar Ã­ndices aÃ±adidos en migraciÃ³n.
- BÃºsqueda full-text: usar extensiÃ³n/estrategia ya adoptada (Postgres `tsvector`, Meilisearch, etc.); no inventar motor nuevo sin acuerdo.

### Archivos y uploads

- Validar tipo MIME **y** extensiÃ³n **en servidor**; tamaÃ±o mÃ¡ximo; nombres seguros; nunca ejecutar contenido subido.
- Almacenamiento en bucket (S3/R2) con URLs firmadas o proxy por API segÃºn diseÃ±o existente.
- Virus scan solo si el producto lo exige (no aÃ±adir servicio cloud sin pedirlo).

### Emails transaccionales

- Enviar desde operaciones ya confirmadas (p. ej. tras commit de orden), no desde UI solo.
- Templates versionados; fallo de proveedor de email: cola/reintento o log de error operable.

### CachÃ© y revalidaciÃ³n (Next)

| Dato | Estrategia tÃ­pica |
|------|-------------------|
| PÃºblico y casi estÃ¡tico | `fetch` con `next: { revalidate: N }` o tags |
| Por usuario | No cachear en CDN pÃºblica; usar RSC sin cache global o datos en cliente con credenciales |
| Tras mutaciÃ³n | `revalidatePath` / `revalidateTag` acorde al patrÃ³n del proyecto |

### DefiniciÃ³n de hecho (DoD) fullstack

- [ ] Flujo feliz probado manualmente o con test automatizado.
- [ ] Caso â€œno autenticadoâ€ y â€œsin permisoâ€ devuelven respuesta correcta sin filtrar datos ajenos.
- [ ] Caso de validaciÃ³n invÃ¡lida con mensaje Ãºtil y cÃ³digo 400 coherente.
- [ ] Sin regresiÃ³n de build (`next build` / `tsc` segÃºn scripts del repo).

## Fase 3 â€” Estructura de archivos (por defecto App Router)

Respetar el Ã¡rbol existente. Si no hay convenciÃ³n:

- `app/(routes)/.../page.tsx` â€” UI RSC cuando sea posible.
- `app/api/.../route.ts` â€” REST/JSON si ya se usa para clientes externos o mobile.
- `app/actions/*.ts` â€” mutaciones internas Next si el proyecto ya usa server actions.
- `lib/db.ts` o equivalente â€” cliente Prisma singleton.
- `lib/schemas/*.ts` â€” Zod compartido entre action y test.

No crear carpetas vacÃ­as â€œpor si acasoâ€.

## Fase 4 â€” Checklist antes de dar por terminada la tarea

Copiar y marcar mentalmente:

- [ ] Inputs validados con esquema; casos null/undefined cubiertos.
- [ ] Authz en **cada** mutaciÃ³n que toque recurso de usuario.
- [ ] Manejo de error visible o log server-side sin PII innecesaria.
- [ ] Tipos alineados a Prisma/DTO; sin `as unknown as`.
- [ ] MigraciÃ³n o nota explÃ­cita si el esquema cambiÃ³ (y riesgo de downtime).
- [ ] `.env.example` actualizado si hay nuevas claves.
- [ ] No se aÃ±adieron dependencias sin usar o duplicadas (validar `package.json`).
- [ ] Tests o script manual de verificaciÃ³n descrito si el repo los usa.

## Fase 5 â€” Entrega al usuario

Incluir siempre:

1. QuÃ© archivos tocaste y por quÃ© (una frase por archivo importante).
2. CÃ³mo verificar localmente (ruta + acciÃ³n).
3. Riesgos (cache, sesiÃ³n, migraciÃ³n pendiente).

## Fuera de alcance sin pedido explÃ­cito

- Reescritura total de stack, cambio de ORM, migraciÃ³n de Pages Router a App si el proyecto no lo pide.
- LibrerÃ­as nuevas â€œde modaâ€ sin necesidad demostrada.

## Referencia extendida

Patrones adicionales, plantillas de respuesta de error y tabla RSC vs route handler: ver [reference.md](reference.md) en esta misma carpeta.

