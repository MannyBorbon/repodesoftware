# ðŸ§  Universal Software Knowledge Repository

> **Objetivo**: Repositorio de conocimiento estructurado para IAs y desarrolladores. DiseÃ±ado para ser cargado en las reglas globales de cualquier IA y garantizar construcciÃ³n de software sin bugs, siguiendo los mejores estÃ¡ndares de la industria.

---

## âš¡ CÃ³mo usar este repositorio con una IA

### OpciÃ³n 1 â€” Reglas Globales (Recomendado)
Copia el contenido de [`AI_SYSTEM_RULES.md`](./AI_SYSTEM_RULES.md) y pÃ©galo donde tu **editor o cliente de IA** permita instrucciones globales (web, CLI, IDE con asistente, etc.).

**Reglas operativas extendidas (IDE-agnÃ³sticas):** [`AI-GLOBAL-RULES.md`](./AI-GLOBAL-RULES.md) â€” mismo uso: pegar en "User rules" / "Rules for AI" del producto que uses.

**GuÃ­a de proyecto por fases:** [`DEVELOPMENT-USER-GUIDE.md`](./DEVELOPMENT-USER-GUIDE.md)

**Fragmentos opcionales para reglas:** carpeta [`assistant-rules/`](./assistant-rules/)

**Motor Alexandria (plantillas FE/BE/FS por situación):** [`16-code-templates/alexandria/README.md`](./16-code-templates/alexandria/README.md) — `INDEX.md`, `index.meta.yaml`, guías para IA.

**BÃºsqueda semÃ¡ntica en el repo (MCP):**
- **100 % local (recomendado si no quieres nube):** [`mcp-rag-local/`](./mcp-rag-local/) â€” embeddings ONNX (Transformers.js) + Ã­ndice en disco + bÃºsqueda hÃ­brida texto/vector.
- **Con Supabase + API de embeddings (legado):** [`mcp-rag-server/`](./mcp-rag-server/).

### OpciÃ³n 2 â€” Contexto por sesiÃ³n
Al iniciar una sesiÃ³n, incluye en tu prompt:
```
Antes de escribir cualquier cÃ³digo, consulta el repositorio en [ruta] y sigue todas las reglas definidas en AI_SYSTEM_RULES.md
```

### OpciÃ³n 3 â€” Referencia especÃ­fica
Para tareas especÃ­ficas, referencia la secciÃ³n relevante:
```
Sigue los estÃ¡ndares de /05-security/02-secure-coding.md para esta implementaciÃ³n
```

---

## ðŸ“ Estructura del Repositorio

```
repo de software/
â”œâ”€â”€ README.md                          â† Este archivo
â”œâ”€â”€ AI_SYSTEM_RULES.md                 â† REGLAS MAESTRAS para IAs (pegar en global rules)
â”œâ”€â”€ AI-GLOBAL-RULES.md                 â† Protocolo de Ã©lite + estÃ¡ndares (pegar en global rules)
â”œâ”€â”€ DEVELOPMENT-USER-GUIDE.md          â† GuÃ­a por fases (discovery â†’ deploy)
â”œâ”€â”€ REPO-USAGE-PROTOCOL.md             â† Protocolo operativo detallado de uso del repo
â”œâ”€â”€ KNOWLEDGE-EXPANSION-BACKLOG.md     â† Backlog de expansiÃ³n de conocimiento pendiente
â”œâ”€â”€ assistant-rules/                   â† Fragmentos .md opcionales para copiar a reglas
â”‚
â”œâ”€â”€ 00-foundations/                    â† Fundamentos teÃ³ricos
â”‚   â”œâ”€â”€ computer-science/              â† Algoritmos, estructuras, SO, redes
â”‚   â”œâ”€â”€ mathematics/                   â† MatemÃ¡ticas para CS
â”‚   â””â”€â”€ software-engineering-principles/ â† SOLID, DRY, KISS, Clean Code
â”‚
â”œâ”€â”€ 01-programming/                    â† ProgramaciÃ³n
â”‚   â”œâ”€â”€ paradigms/                     â† OOP, Funcional, Reactivo
â”‚   â”œâ”€â”€ languages/                     â† JS/TS, Python, Java, C#, Go, Rust, SQL
â”‚   â”œâ”€â”€ best-practices/                â† Naming, error handling, logging, docs
â”‚   â””â”€â”€ anti-patterns/                 â† Code smells, bugs comunes
â”‚
â”œâ”€â”€ 02-software-architecture/          â† Arquitectura
â”‚   â”œâ”€â”€ design-patterns/               â† GoF patterns + arquitecturales
â”‚   â”œâ”€â”€ system-design/                 â† Escalabilidad, microservicios, event-driven
â”‚   â””â”€â”€ anti-patterns/                 â† QuÃ© NUNCA hacer en arquitectura
â”‚
â”œâ”€â”€ 03-web-development/                â† Desarrollo Web (stack principal)
â”‚   â”œâ”€â”€ 05-tailwind.md                 â† Tailwind CSS completo
â”‚   â”œâ”€â”€ 06-javascript.md               â† JS Moderno ES2020+
â”‚   â”œâ”€â”€ 07-react.md                    â† React 18 con hooks avanzados
â”‚   â”œâ”€â”€ 08-typescript.md               â† TypeScript 5.x
â”‚   â”œâ”€â”€ 09-nextjs.md                   â† Next.js 14 App Router
â”‚   â”œâ”€â”€ 10-api-patterns.md             â† Patrones API REST con Next.js
â”‚   â”œâ”€â”€ 11-state-management.md         â† Zustand + TanStack Query
â”‚   â”œâ”€â”€ 12-payments-stripe.md          â† Stripe en Next.js
â”‚   â”œâ”€â”€ 13-email-notifications.md      â† Resend + Sonner
â”‚   â”œâ”€â”€ 14-file-upload.md              â† UploadThing + Cloudflare R2
â”‚   â”œâ”€â”€ 15-ui-trends-2026.md           â† shadcn/ui, Framer Motion, GSAP, Bento Grid, AI SDK
â”‚   â”œâ”€â”€ 16-react-vite-tailwind-implementation-guide.md â† GuÃ­a ultra detallada React + Vite + Tailwind
â”‚   â”œâ”€â”€ 17-gsap-advanced-web-animation-systems.md â† GuÃ­a integral de GSAP y animaciÃ³n avanzada
â”‚   â”œâ”€â”€ 18-react-vite-tailwind-enterprise-v3.md â† i18n, observabilidad, feature flags, rollback, PRD/ADR
â”‚   â”œâ”€â”€ 19-enterprise-dashboards-advanced-manual.md â† Dashboards avanzados + operaciÃ³n de datos
â”‚   â”œâ”€â”€ 20-react-vite-tailwind-enterprise-v3-1-operational-pack.md â† Pack operativo v3.1 (dashboards/flags/release)
â”‚   â”œâ”€â”€ 21-enterprise-dashboards-v2-premium-widgets-sql-audit.md â† Dashboards premium + SQL phpMyAdmin + auditorÃ­a final
â”‚   â”œâ”€â”€ 22-enterprise-dashboards-v2-1-visual-widget-templates-react-tailwind.md â† Plantillas visuales premium React + Tailwind
â”‚   â”œâ”€â”€ 23-enterprise-dashboards-v2-2-dark-skeleton-filters-react-tailwind.md â† Dark mode, skeletons y filtros avanzados
â”‚   â”œâ”€â”€ 24-enterprise-dashboards-v2-3-domain-filters-saved-views-api-e2e.md â† Filtros por dominio + saved views API + E2E
â”‚   â”œâ”€â”€ 25-enterprise-dashboards-v2-4-rbac-versioning-sql-migrations.md â† RBAC + versionado + migraciones SQL
â”‚   â”œâ”€â”€ 26-enterprise-dashboards-v2-5-prisma-rbac-versioning-endpoints-e2e.md â† ImplementaciÃ³n Prisma completa + E2E por rol
â”‚   â”œâ”€â”€ 27-enterprise-dashboards-v2-6-hardening-idempotency-audit-soft-delete-restore.md â† Hardening crÃ­tico (idempotencia/auditorÃ­a/soft-delete/restore)
â”‚   â”œâ”€â”€ 28-enterprise-dashboards-v2-7-observability-runbooks-slo.md â† Observabilidad/SLO/alertas/runbooks
â”‚   â”œâ”€â”€ 29-enterprise-dashboards-v2-8-testing-security-ci-gates.md â† Testing, seguridad y quality gates CI
â”‚   â”œâ”€â”€ 30-enterprise-dashboards-v2-9-consolidation-audit-baseline.md â† ConsolidaciÃ³n y baseline final v2.x
â”‚   â””â”€â”€ 31-enterprise-dashboards-master-backlog-p0-p1-p2.md â† Backlog ejecutable maestro P0/P1/P2
â”‚
â”œâ”€â”€ 04-devops/                         â† DevOps & CI/CD
â”‚   â”œâ”€â”€ 01-docker.md                   â† Docker + Docker Compose
â”‚   â””â”€â”€ 02-github-actions.md           â† CI/CD completo con GitHub Actions
â”‚
â”œâ”€â”€ 05-security/                       â† Seguridad
â”‚   â”œâ”€â”€ 01-referencia.md               â† OWASP, auth segura, RBAC, headers, validaciÃ³n
â”‚   â””â”€â”€ 01-owasp-top10.md ... 06-supply-chain-security.md
â”‚
â”œâ”€â”€ 06-design/                         â† DiseÃ±o
â”‚   â”œâ”€â”€ graphic-design/                â† TipografÃ­a, color, composiciÃ³n
â”‚   â”œâ”€â”€ brand-design/                  â† Identidad, logo, brand guidelines
â”‚   â”œâ”€â”€ product-design/                â† Product thinking, research, sistemas de diseÃ±o
â”‚   â””â”€â”€ ux-ui/                         â† UX principles, UI patterns, accesibilidad
â”‚
â”œâ”€â”€ 07-testing/                        â† Testing
â”‚   â””â”€â”€ Unit, Integration, E2E, TDD, BDD
â”‚
â”œâ”€â”€ 08-debugging/                      â† Debugging
â”‚   â””â”€â”€ MetodologÃ­a, herramientas, root cause analysis
â”‚
â”œâ”€â”€ checklists/                        â† Checklists ejecutables
â”‚   â””â”€â”€ code-review, api, security, deployment, performance, database, accessibility, ai
â”‚
â”œâ”€â”€ 10-ai-ml/                          â† Inteligencia Artificial & Machine Learning
â”‚   â””â”€â”€ LLM fundamentals, prompt engineering, AI patterns, ML, vector databases, MLOps
â”‚
â”œâ”€â”€ 11-databases/                      â† Bases de Datos en Profundidad
â”‚   â””â”€â”€ PostgreSQL avanzado, Redis patterns, MongoDB, Elasticsearch, database design, phpMyAdmin ops
â”‚
â”œâ”€â”€ 12-cloud/                          â† Arquitectura en la Nube
â”‚   â””â”€â”€ AWS patterns, serverless, CDN/edge, cloud security, cost optimization
â”‚
â”œâ”€â”€ 13-mobile/                         â† Desarrollo MÃ³vil
â”‚   â””â”€â”€ React Native, Flutter/Dart, mobile patterns, offline-first, performance
â”‚
â”œâ”€â”€ 17-domain-playbooks/               â† Playbooks por industria (ecommerce, fintech, etc.)
â”‚   â””â”€â”€ Modelos de datos, flujos crÃ­ticos, riesgos y estrategia por dominio
â”‚
â”œâ”€â”€ 18-operational-runbooks/           â† Runbooks operativos de incidentes y recuperaciÃ³n
â”‚   â””â”€â”€ DiagnÃ³stico, mitigaciÃ³n, rollback y prevenciÃ³n
â”‚
â”œâ”€â”€ 15-ai-operating-guide/             â† GuÃ­a de OperaciÃ³n para IAs
â”‚   â””â”€â”€ Build sin errores, logging, fixes, anti-loops, Claude thinking, decomposiciÃ³n
â”‚
â””â”€â”€ 09-awesome-lists/                   â† Contenido completo de sindresorhus/awesome
    â”œâ”€â”€ content/                         â† 83 README.md de repos (~5.1 MB)
    â”‚   â”œâ”€â”€ languages/                   â† JavaScript, Python, Go, Rust...
    â”‚   â”œâ”€â”€ frontend/                    â† React, Vue, CSS, WebAssembly...
    â”‚   â”œâ”€â”€ backend/                     â† Node.js, Django, FastAPI...
    â”‚   â”œâ”€â”€ databases/                   â† PostgreSQL, MongoDB, Redis...
    â”‚   â”œâ”€â”€ devops/                      â† Docker, Kubernetes, CI/CD...
    â”‚   â”œâ”€â”€ security/                    â† OWASP, pentest, crypto...
    â”‚   â”œâ”€â”€ cs-ai/                       â† ML, Deep Learning, LLMs...
    â”‚   â”œâ”€â”€ design/                      â† Design systems, UI/UX...
    â”‚   â””â”€â”€ testing/                     â† Testing frameworks...
    â””â”€â”€ 01-platforms.md ... 15-business-work.md  â† Ãndice por categorÃ­as
```

---

## ðŸ—ºï¸ Ãndice de Contenido

| SecciÃ³n | DescripciÃ³n | Prioridad para IA |
|---------|-------------|-------------------|
| [AI_SYSTEM_RULES.md](./AI_SYSTEM_RULES.md) | Reglas maestras consolidadas | â­â­â­â­â­ |
| [AI-GLOBAL-RULES.md](./AI-GLOBAL-RULES.md) | Protocolo operativo extendido (cualquier IDE) | â­â­â­â­â­ |
| [DEVELOPMENT-USER-GUIDE.md](./DEVELOPMENT-USER-GUIDE.md) | Flujo por fases: discovery â†’ deploy | â­â­â­â­ |
| [REPO-USAGE-PROTOCOL.md](./REPO-USAGE-PROTOCOL.md) | Protocolo de uso detallado (sesiÃ³n, task type, DoD) | â­â­â­â­â­ |
| [KNOWLEDGE-EXPANSION-BACKLOG.md](./KNOWLEDGE-EXPANSION-BACKLOG.md) | Gap analysis + roadmap de expansiÃ³n | â­â­â­â­ |
| [assistant-rules/](./assistant-rules/) | Fragmentos opcionales para pegar en reglas | â­â­â­ |
| [00-foundations](./00-foundations/README.md) | Fundamentos CS y principios | â­â­â­â­â­ |
| [01-programming](./01-programming/README.md) | Mejores prÃ¡cticas de cÃ³digo | â­â­â­â­â­ |
| [02-software-architecture](./02-software-architecture/README.md) | Patrones y diseÃ±o de sistemas | â­â­â­â­â­ |
| [03-web-development](./03-web-development/README.md) | Stack web completo | â­â­â­â­ |
| [04-devops](./04-devops/README.md) | CI/CD y operaciones | â­â­â­ |
| [05-security](./05-security/README.md) | Seguridad obligatoria | â­â­â­â­â­ |
| [06-design](./06-design/README.md) | DiseÃ±o grÃ¡fico, marca y producto | â­â­â­â­ |
| [07-testing](./07-testing/README.md) | Estrategias de testing | â­â­â­â­â­ |
| [08-debugging](./08-debugging/README.md) | MetodologÃ­a de debugging | â­â­â­â­ |
| [checklists](./checklists/README.md) | Checklists por tarea | â­â­â­â­â­ |
| [09-awesome-lists](./09-awesome-lists/README.md) | 83 repos curados (~5.1 MB) | â­â­â­â­ |
| [10-ai-ml](./10-ai-ml/README.md) | LLMs, Prompt Engineering, RAG, ML, Vector DBs | â­â­â­â­â­ |
| [11-databases](./11-databases/README.md) | PostgreSQL, Redis, MongoDB, Elasticsearch | â­â­â­â­â­ |
| [12-cloud](./12-cloud/README.md) | AWS, Serverless, CDN, Cloud Security, Costos | â­â­â­â­ |
| [13-mobile](./13-mobile/README.md) | React Native, Flutter, Mobile Patterns | â­â­â­â­ |
| [17-domain-playbooks](./17-domain-playbooks/README.md) | GuÃ­as por industria (datos, flujos, riesgos) | â­â­â­â­ |
| [18-operational-runbooks](./18-operational-runbooks/README.md) | Runbooks para incidentes reales | â­â­â­â­â­ |
| [15-ai-operating-guide](./15-ai-operating-guide/README.md) | GuÃ­a completa para IAs: errores, logging, anti-loops, Claude thinking | â­â­â­â­â­ |
| [19-universal-ai-operating-system](./19-universal-ai-operating-system/README.md) | Sistema universal completo (fases 0-10) certificado | â­â­â­â­â­ |

---

## ðŸ”„ Convenciones del Repositorio

### Formato de cada archivo
```markdown
# [TÃ­tulo del Tema] / [Title in English]

## ðŸ“Œ Reglas para IA / AI Rules
> Reglas directas que la IA DEBE seguir siempre.

## ðŸ“– Concepto / Concept
> ExplicaciÃ³n del tema.

## âœ… Buenas PrÃ¡cticas / Best Practices
> Lista de lo que siempre se debe hacer.

## âŒ Anti-Patrones / Anti-Patterns
> Lista de lo que NUNCA se debe hacer, con causa raÃ­z.

## ðŸ’¡ Ejemplos / Examples
> Code snippets listos para usar.

## ðŸ“š Referencias / References
> Links a recursos externos de calidad.
```

### Niveles de criticidad
- ðŸ”´ **CRÃTICO** â€” Causa bugs en producciÃ³n, fallas de seguridad, pÃ©rdida de datos
- ðŸŸ  **IMPORTANTE** â€” Afecta calidad, mantenibilidad o performance
- ðŸŸ¡ **RECOMENDADO** â€” Mejores prÃ¡cticas estÃ¡ndar de la industria
- ðŸŸ¢ **OPCIONAL** â€” Mejoras nice-to-have

---

## ðŸ“… Estado del Repositorio

| SecciÃ³n | Estado | Completitud |
|---------|--------|-------------|
| AI_SYSTEM_RULES.md | âœ… Completo | 100% |
| 00-foundations | âœ… Completo | 100% |
| 01-programming | âœ… Completo | 100% |
| 02-software-architecture | âœ… Completo | 100% |
| 03-web-development | âœ… Completo | 100% |
| 04-devops | âœ… Completo | 100% |
| 05-security | âœ… Completo | 100% |
| 06-design | âœ… Completo | 100% |
| 07-testing | âœ… Completo | 100% |
| 08-debugging | âœ… Completo | 100% |
| checklists | âœ… Completo | 8 checklists |
| 09-awesome-lists | âœ… Completo | 83/87 repos (~5.1 MB) |
| 10-ai-ml | âœ… Completo | LLMs, Prompting, RAG, ML, Vector DBs, MLOps |
| 11-databases | âœ… Completo | PostgreSQL, Redis, MongoDB, Elasticsearch, Design |
| 12-cloud | âœ… Completo | AWS, Serverless, CDN, Security, Cost |
| 13-mobile | âœ… Completo | React Native, Flutter, Patterns, Performance |
| 17-domain-playbooks | ðŸŸ¡ En expansiÃ³n | Base creada + `01-ecommerce.md` inicial |
| 18-operational-runbooks | ðŸŸ¡ En expansiÃ³n | Base creada + `01-api-500-spike.md` inicial |
| 15-ai-operating-guide | âœ… Completo | Build sin errores, logging, fixes, anti-loops, Claude methodology |
| 19-universal-ai-operating-system | âœ… Certificado | Plan maestro implementado, evidencia operativa cerrada y baseline certificado |

---

## ðŸ“Š EstadÃ­sticas del Repositorio

| MÃ©trica | Valor |
|---------|-------|
| Secciones principales | 18 |
| Archivos de conocimiento | 176+ |
| Awesome lists descargadas | 83 repos |
| Contenido de awesome lists | ~5.1 MB |
| Checklists ejecutables | 8 |
| Lenguajes cubiertos | 12 (JS/TS, Python, Java, C#, Go, Rust, SQL, Kotlin, Swift, Dart, PHP, Ruby) |
| Patrones de arquitectura | DDD, Event Sourcing, Saga, CQRS, Hexagonal, Microservices |

---

*Repositorio mantenido como fuente de verdad Ãºnica para construcciÃ³n de software de calidad.*


## Skills Migration Canonical References

- Migration matrix: [15-ai-operating-guide/10-skills-migration-matrix.md](./15-ai-operating-guide/10-skills-migration-matrix.md)
- Skills orchestration: [15-ai-operating-guide/skills-orchestration/README.md](./15-ai-operating-guide/skills-orchestration/README.md)
- GSAP volumes: [03-web-development/gsap-volumes/README.md](./03-web-development/gsap-volumes/README.md)
- Audit report: [15-ai-operating-guide/11-skills-migration-audit-report.md](./15-ai-operating-guide/11-skills-migration-audit-report.md)

