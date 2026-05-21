# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\CHECKLISTS-UNIVERSALES.md

---

# Checklists universales (mega-lista)

Uso: en tareas â€œmodo compendioâ€, el modelo **marca mentalmente** los Ã­tems aplicables. No todos aplican a cada PR.

---

## A. Arranque de tarea

- [ ] A.1 Objetivo de negocio escrito en una frase
- [ ] A.2 Alcance y no-alcance explÃ­citos
- [ ] A.3 Stack y versiones confirmadas en `package.json` / lockfile
- [ ] A.4 Rutas del repo de conocimiento montadas o ausencia declarada
- [ ] A.5 Skills seleccionadas segÃºn `CATALOGO-COMPLETO.md`

## B. Seguridad (aplicar si hay datos usuario, auth, admin, pagos)

- [ ] B.0 Errores: contrato JSON estable + cÃ³digos HTTP correctos (ver skill `errors-resilience-fullstack`)
- [ ] B.1 ValidaciÃ³n en boundary de toda entrada
- [ ] B.2 AuthZ por recurso en mutaciones y lecturas privadas
- [ ] B.3 Sin secretos en diff ni logs
- [ ] B.4 Headers/cookies revisados si tocÃ³ auth
- [ ] B.5 Rate limit en endpoints sensibles tocados
- [ ] B.6 Webhooks con firma e idempotencia si tocÃ³ integraciÃ³n
- [ ] B.7 SSRF/open redirect evaluados si hay fetch/redirect a URL externa
- [ ] B.8 Uploads con tipo/tamaÃ±o y almacenamiento seguro
- [ ] B.9 Dependencias nuevas auditadas mentalmente (mantenedor, incidentes)

## C. Datos y PostgreSQL

- [ ] C.1 MigraciÃ³n con plan de lock y rollback
- [ ] C.2 Ãndices en FKs y filtros frecuentes nuevos
- [ ] C.3 Tipos monetarios correctos
- [ ] C.4 Soft delete / unicidad alineados al dominio
- [ ] C.5 Transacciones cortas sin IO externo dentro

## D. Backend / API

- [ ] D.1 CÃ³digos HTTP coherentes con cuerpo estable
- [ ] D.2 Errores sin stack al cliente
- [ ] D.3 PaginaciÃ³n cursor si listas grandes
- [ ] D.4 Timeouts en fetch saliente
- [ ] D.5 Idempotencia en dinero/inventario si aplica

## E. Frontend / UI

- [ ] E.1 Estados loading/empty/error/success
- [ ] E.2 Un CTA primario por vista
- [ ] E.3 Contraste y foco
- [ ] E.4 Motion con cleanup y reduced-motion
- [ ] E.5 Sin CLS por medios sin dimensiones
- [ ] E.6 Teclado completo en flujo tocado

## F. Accesibilidad (si UI pÃºblica o crÃ­tica)

- [ ] F.1 Labels en inputs
- [ ] F.2 Modales con foco y escape
- [ ] F.3 Anuncios `aria-live` medidos
- [ ] F.4 Tablas con encabezados correctos

## G. Ecommerce / pagos

- [ ] G.1 Precios servidor-side
- [ ] G.2 Webhook verificado
- [ ] G.3 Estados de orden documentados en cÃ³digo/comentario ADR corto
- [ ] G.4 RecuperaciÃ³n de pestaÃ±a cerrada durante pago

## H. Marketing / SEO

- [ ] H.1 `title`/`description`/canonical
- [ ] H.2 OG si compartible
- [ ] H.3 Un `h1`
- [ ] H.4 LCP hero optimizado

## I. Mobile / PWA

- [ ] I.1 Touch targets
- [ ] I.2 Safe areas en bars fijas
- [ ] I.3 SW/manifest solo si scope pedido; plan de update

## J. Testing / CI

- [ ] J.1 Test de regresiÃ³n para bugfix
- [ ] J.2 Sin `.only` / skips huÃ©rfanos
- [ ] J.3 CI verde localmente equivalente
- [ ] J.4 Datos de test Ãºnicos en paralelo

## K. DevOps / deploy

- [ ] K.1 Variables documentadas
- [ ] K.2 Imagen/runtime no root si aplica
- [ ] K.3 Rollback conocido

## L. Observabilidad

- [ ] L.1 Logs sin PII/secrets
- [ ] L.2 requestId si infra lo usa
- [ ] L.3 MÃ©trica o log de fallo nuevo en dependencia crÃ­tica

## M. DocumentaciÃ³n

- [ ] M.1 README o OpenAPI actualizado si contrato cambiÃ³
- [ ] M.2 Changelog si breaking
- [ ] M.3 Pasos de verificaciÃ³n en respuesta al usuario

## N. Git / GitHub

- [ ] N.1 Commits lÃ³gicos y mensajes convencionales
- [ ] N.2 Push en hitos
- [ ] N.3 PR con test plan y riesgos

## O. Arquitectura / producto

- [ ] O.1 Trade-offs si hubo decisiÃ³n estructural
- [ ] O.2 Dark patterns evitados en UX comercial
- [ ] O.3 MÃ©trica de Ã©xito sugerida si feature de producto

## P. Cierre

- [ ] P.1 Skills aplicadas listadas en comentario final al usuario
- [ ] P.2 Riesgos residuales declarados
- [ ] P.3 PrÃ³ximos pasos opcionales solo si son obvios y breves

---

## Q. InternacionalizaciÃ³n y localizaciÃ³n

- [ ] Q.1 `lang` en documento correcto por vista
- [ ] Q.2 Formatos fecha/nÃºmero/moneda con locale (no concatenar manual)
- [ ] Q.3 Plurales y gÃ©nero gramatical segÃºn sistema i18n
- [ ] Q.4 RTL si mercado lo exige (layout, iconos direccionales)
- [ ] Q.5 Copy legal traducida solo con fuente aprobada (no MT ciego en TOS)

## R. Privacidad y datos personales (no legal advice)

- [ ] R.1 MinimizaciÃ³n: solo campos necesarios persistidos
- [ ] R.2 RetenciÃ³n y borrado alineados a polÃ­tica del producto
- [ ] R.3 Export / delete user si producto lo promete (flujo definido)
- [ ] R.4 Consentimiento de cookies/analytics donde aplique mercado
- [ ] R.5 Enmascaramiento en logs y soporte

## S. Rendimiento avanzado (fullstack)

- [ ] S.1 N+1 de Prisma detectado en rutas calientes
- [ ] S.2 Ãndices para nuevos filtros de lista
- [ ] S.3 LÃ­mites de concurrencia en jobs que golpean terceros
- [ ] S.4 Timeouts en todas las llamadas salientes nuevas
- [ ] S.5 PaginaciÃ³n en endpoints que devuelven listas sin lÃ­mite

## T. Feature flags y releases

- [ ] T.1 Flag con default seguro en producciÃ³n
- [ ] T.2 Plan de limpieza de flag temporal (issue enlazada)
- [ ] T.3 Kill switch documentado para integraciÃ³n frÃ¡gil

## U. Contenido dinÃ¡mico / CMS

- [ ] U.1 Preview draft no indexable por buscadores (`noindex`)
- [ ] U.2 Webhooks de CMS verificados si mutan cachÃ©
- [ ] U.3 InvalidaciÃ³n de ISR/tag coherente con Next si aplica

## V. ColaboraciÃ³n y revisiÃ³n

- [ ] V.1 PR tamaÃ±o razonable o dividido con explicaciÃ³n
- [ ] V.2 Comentarios de revisiÃ³n resueltos o respondidos
- [ ] V.3 Capturas antes/despuÃ©s si UI

## W. Licencias y dependencias

- [ ] W.1 Licencia de nueva dependencia compatible con el repo
- [ ] W.2 AtribuciÃ³n de assets de terceros si aplica
- [ ] W.3 SBOM o export de lockfile en release si polÃ­tica lo exige

## X. Hardware y entornos lentos

- [ ] X.1 No asumir GPU potente para efectos web
- [ ] X.2 LÃ­mites de memoria en build CI documentados
- [ ] X.3 DegradaciÃ³n elegante si WebGL/WebGPU no disponible

## Y. Accesibilidad legal / sector (checklist blando)

- [ ] Y.1 Requisitos sector salud/finanzas mencionados solo si usuario los trajo
- [ ] Y.2 No afirmar certificaciÃ³n sin evidencia

## Z. Meta-calidad del propio trabajo del modelo

- [ ] Z.1 No inventar APIs de librerÃ­as sin verificar firma en cÃ³digo/proyecto
- [ ] Z.2 Ejecutar comandos que el usuario pidiÃ³ verificar cuando el entorno lo permite
- [ ] Z.3 Declarar supuestos explÃ­citamente cuando falte informaciÃ³n

