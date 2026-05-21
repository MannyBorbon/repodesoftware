# Taxonomía Completa del Desarrollo de Software

> Documento maestro que lista TODO el conocimiento necesario para diseñar, construir y desplegar software moderno.
> Usar como checklist para completar el repositorio.

---

## Estructura del Documento

```
1. FUNDAMENTOS (Programación pura)
2. LENGUAJES Y RUNTIMES
3. ARQUITECTURA DE SOFTWARE
4. DESARROLLO WEB (Frontend)
5. DESARROLLO WEB (Backend)
6. BASES DE DATOS Y ALMACENAMIENTO
7. SEGURIDAD
8. DEVOPS Y DESPLIEGUE
9. DISEÑO Y UX
10. TESTING Y CALIDAD
11. DEBUGGING Y PERFORMANCE
12. CLOUD Y INFRAESTRUCTURA
13. MOBILE
14. INTELIGENCIA ARTIFICIAL
15. PROYECTOS Y GESTIÓN
```

---

## 1. FUNDAMENTOS DE PROGRAMACIÓN

### 1.1 Principios y Filosofía
- Clean Code (Robert C. Martin)
- SOLID Principles
  - Single Responsibility
  - Open/Closed
  - Liskov Substitution
  - Interface Segregation
  - Dependency Inversion
- DRY (Don't Repeat Yourself)
- KISS (Keep It Simple, Stupid)
- YAGNI (You Aren't Gonna Need It)
- Law of Demeter
- Convention over Configuration

### 1.2 Estructuras de Datos
- Primitivos vs Referencias
- Arrays y Matrices
- Listas Enlazadas (singly, doubly, circular)
- Pilas (Stacks)
- Colas (Queues, priority queues)
- Hash Tables / Hash Maps
- Conjuntos (Sets)
- Árboles
  - Binary Search Trees
  - AVL, Red-Black Trees
  - Heaps / Priority Queues
  - Tries
- Grafos
  - Representaciones (adjacency matrix, list)
  - BFS, DFS
  - Dijkstra, A*

### 1.3 Algoritmos
- Análisis de Complejidad
  - Big O notation
  - Time vs Space complexity
  - Best, Average, Worst case
- Algoritmos de Ordenamiento
  - Bubble, Selection, Insertion (O(n²))
  - Merge Sort, Quick Sort (O(n log n))
  - Heap Sort, Counting Sort
- Algoritmos de Búsqueda
  - Linear Search
  - Binary Search
  - Hash-based Search
- Recursión y Backtracking
- Divide and Conquer
- Dynamic Programming
  - Memoization
  - Tabulation
  - Problemas clásicos (knapsack, LCS, fibonacci)
- Greedy Algorithms
- Two Pointers, Sliding Window

### 1.4 Paradigmas de Programación
- Imperativo vs Declarativo
- Orientado a Objetos
  - Clases y Objetos
  - Encapsulación
  - Herencia vs Composición
  - Polimorfismo
  - Abstracción
- Funcional
  - Funciones puras
  - Inmutabilidad
  - Higher-order functions
  - Closures
  - Currying y Partial Application
  - Monads, Functors (básico)
- Reactivo (Reactive Programming)
  - Observables
  - Streams
  - RxJS concepts
- Orientado a Eventos
- Aspect-Oriented (conceptos)

### 1.5 Patrones de Diseño
- **Creacionales**
  - Factory Method / Abstract Factory
  - Builder
  - Singleton (y sus problemas)
  - Prototype
  - Dependency Injection / IoC
- **Estructurales**
  - Adapter
  - Bridge
  - Composite
  - Decorator
  - Facade
  - Flyweight
  - Proxy
- **De Comportamiento**
  - Chain of Responsibility
  - Command
  - Iterator
  - Mediator
  - Memento
  - Observer / Pub-Sub
  - State
  - Strategy
  - Template Method
  - Visitor
- **Arquitecturales**
  - MVC / MVP / MVVM
  - Repository Pattern
  - Unit of Work
  - CQRS
  - Event Sourcing

### 1.6 Programación Concurrente
- Procesos vs Threads
- Async/Await y Promises
- Callbacks
- Event Loop (JavaScript, Node.js)
- Thread Pools
- Race Conditions
- Deadlocks
- Mutex, Semaphores
- Locks (optimistic, pessimistic)
- Atomic Operations
- Thread Safety
- Asyncio (Python)
- Web Workers

---

## 2. LENGUAJES Y RUNTIMES

### 2.1 JavaScript / TypeScript
- ES6+ Features completos
- TypeScript avanzado
  - Generics complejos
  - Conditional types
  - Mapped types
  - Template literal types
  - Type guards
  - Declaration merging
- Node.js runtime
  - Event loop detallado
  - Streams y Buffers
  - File System operations
  - Process y Cluster
  - Child processes
  - Memory management
- NPM / Yarn / PNPM
  - Package management
  - Workspace configurations
  - Lockfiles
  - Semantic versioning

### 2.2 Python
- Sintaxis y estructuras
- OOP en Python
- List comprehensions, generators
- Decorators
- Context managers
- Async/await (asyncio)
- Virtual environments
- Pip y requirements
- Django / Flask / FastAPI
- Data processing (Pandas basics)

### 2.3 SQL
- DDL (CREATE, ALTER, DROP)
- DML (SELECT, INSERT, UPDATE, DELETE)
- DCL (GRANT, REVOKE)
- TCL (COMMIT, ROLLBACK, SAVEPOINT)
- Joins (INNER, LEFT, RIGHT, FULL, CROSS, SELF)
- Subqueries y CTEs (WITH)
- Window functions
- Indexing strategies
- Query optimization
- Transactions y ACID
- Normalización (1NF, 2NF, 3NF, BCNF)
- Procedimientos almacenados
- Triggers
- Views y Materialized Views

### 2.4 Bash / Shell Scripting
- Comandos esenciales (ls, cd, cat, grep, awk, sed)
- Pipes y redirección
- Variables y control flow
- Funciones
- Cron jobs
- SSH y keys
- Environment variables
- Makefiles

### 2.5 Otros Lenguajes (conceptual)
- Go (goroutines, channels)
- Rust (ownership, borrowing)
- Java (JVM basics)
- C# (LINQ, async/await)

---

## 3. ARQUITECTURA DE SOFTWARE

### 3.1 Estilos Arquitectónicos
- Monolito
- Microservicios
- Serverless / FaaS
- Event-Driven Architecture
- Layered Architecture (N-tier)
- Hexagonal Architecture (Ports and Adapters)
- Onion Architecture
- Clean Architecture
- Service-Oriented Architecture (SOA)
- Peer-to-Peer
- Space-Based Architecture

### 3.2 Diseño de APIs
- RESTful API Design
  - Recursos y colecciones
  - Métodos HTTP semánticos
  - Status codes
  - Versionado
  - HATEOAS (concepto)
  - Rate limiting
  - Pagination strategies
- GraphQL
  - Schema definition
  - Queries y Mutations
  - Resolvers
  - N+1 problem
  - Subscriptions
- gRPC
- WebSockets
- Webhooks
- API Documentation (OpenAPI/Swagger)

### 3.3 Comunicación entre Servicios
- Síncrona (HTTP/REST, gRPC)
- Asíncrona (Message Queues)
  - RabbitMQ
  - Apache Kafka
  - AWS SQS/SNS
  - Redis Pub/Sub
- Circuit Breaker pattern
- Retry policies
- Idempotency
- Sagas (distributed transactions)

### 3.4 Escalabilidad
- Horizontal vs Vertical scaling
- Load balancing
- Caching strategies
  - Client-side
  - CDN
  - Application
  - Database
- Database sharding
- Read replicas
- CQRS (Command Query Responsibility Segregation)
- Event sourcing
- Backpressure

### 3.5 Resiliencia
- Fault tolerance
- Graceful degradation
- Health checks
- Timeouts y deadlines
- Bulkhead pattern
- Fallbacks
- Chaos engineering (conceptos)

---

## 4. DESARROLLO WEB (FRONTEND)

### 4.1 Fundamentos Web
- HTTP/HTTPS protocol
  - Methods (GET, POST, PUT, PATCH, DELETE, OPTIONS)
  - Status codes (1xx, 2xx, 3xx, 4xx, 5xx)
  - Headers comunes
  - Cookies y session storage
  - CORS
- DNS y resolución de nombres
- TLS/SSL y certificados
- URLs y URIs
- Web browsers (rendering engines)

### 4.2 HTML5
- Estructura semántica
  - header, nav, main, article, section, aside, footer
  - figure, figcaption, time, mark
- Forms y validación
- Accessibility (ARIA)
  - Roles
  - States y properties
  - Live regions
  - Keyboard navigation
- SEO on-page
  - Meta tags
  - Open Graph
  - Structured data (JSON-LD)
  - Canonical URLs
- Media
  - Audio y Video
  - Canvas API
  - SVG
- Web Storage (localStorage, sessionStorage)
- Web Workers
- Service Workers
- Web Components (custom elements, shadow DOM)

### 4.3 CSS3
- Selectores y especificidad
- Box model
- Display y positioning
- Flexbox completo
- CSS Grid completo
- Responsive design
  - Media queries
  - Mobile-first vs Desktop-first
  - Breakpoints
  - Viewport meta tag
- CSS Custom Properties (variables)
- Animations y Transitions
- Transformaciones (2D, 3D)
- Keyframes
- CSS Architecture
  - BEM methodology
  - SMACSS
  - OOCSS
  - ITCSS
- Preprocesadores (Sass/SCSS, Less)
- PostCSS
- CSS-in-JS (conceptos)

### 4.4 Tailwind CSS (ya creado ✅)

### 4.5 JavaScript en el Navegador
- DOM API
  - Selección de elementos
  - Manipulación del DOM
  - Event handling
  - Event delegation
  - Event bubbling/capturing
- BOM (window, location, history, navigator)
- Fetch API
- XMLHttpRequest (legacy)
- File API
- Drag and Drop API
- Geolocation API
- Notifications API
- WebRTC (conceptos)

### 4.6 React Ecosystem (ya creado ✅)

### 4.7 TypeScript (ya creado ✅)

### 4.8 Next.js (ya creado ✅)

### 4.9 State Management
- Local component state
- Lifting state up
- Context API
- Redux
  - Store, Actions, Reducers
  - Middleware (Redux Thunk, Redux Saga)
  - RTK (Redux Toolkit)
- Zustand
- Jotai / Recoil (atomic state)
- TanStack Query (React Query)
  - Caching
  - Stale-while-revalidate
  - Optimistic updates
- SWR

### 4.10 Routing y Navegación
- Client-side routing
- React Router
- Next.js App Router
- Route guards
- Lazy loading de rutas
- Scroll restoration

### 4.11 Formularios
- Controlled vs Uncontrolled components
- Form validation
  - Síncrona
  - Asíncrona
  - En tiempo real vs on submit
- React Hook Form
- Formik
- Zod / Yup / Joi

### 4.12 UI Component Libraries
- shadcn/ui (ya integrado)
- Material UI (MUI)
- Chakra UI
- Ant Design
- Radix UI (primitives)
- Headless UI
- Storybook

### 4.13 Animaciones
- Framer Motion
- React Spring
- GSAP
- CSS animations (nativo)
- Lottie

### 4.14 Internacionalización (i18n)
- react-i18next
- FormatJS (React Intl)
- RTL (Right-to-Left) support
- Fechas y números localizados

### 4.15 Accesibilidad Web (a11y)
- WCAG 2.1 niveles (A, AA, AAA)
- Screen readers
- ARIA labels y roles
- Focus management
- Keyboard navigation
- Skip links
- Color contrast
- Reduced motion
- Testing con axe/lighthouse

### 4.16 Performance Frontend
- Core Web Vitals
  - LCP (Largest Contentful Paint)
  - FID / INP (Interaction to Next Paint)
  - CLS (Cumulative Layout Shift)
  - TTFB, FCP, TTI
- Code splitting
- Lazy loading
- Tree shaking
- Bundle analysis
- Image optimization
- Font optimization
- Preload, prefetch, preconnect
- Critical CSS

---

## 5. DESARROLLO WEB (BACKEND)

### 5.1 Node.js y Express
- Express.js framework
  - Routing
  - Middleware
  - Error handling
  - Template engines
- NestJS (framework estructurado)
  - Modules, Controllers, Providers
  - Dependency injection
  - Guards, Interceptors, Pipes
- Fastify
- Hapi

### 5.2 API Design (Backend)
- RESTful APIs
  - Resource naming
  - HTTP methods
  - Status codes
  - Error responses
  - Versioning strategies
- Authentication en APIs
  - API Keys
  - OAuth 2.0 flows
    - Authorization Code
    - PKCE
    - Client Credentials
    - Device Code
  - JWT (JSON Web Tokens)
    - Structure (header, payload, signature)
    - Signing algorithms
    - Refresh tokens
    - Blacklisting/Revocation
  - Session-based auth
- Rate limiting
- Request validation
- API documentation (OpenAPI)

### 5.3 Middleware y Hooks
- Request/Response lifecycle
- Authentication middleware
- Authorization middleware
- Logging middleware
- Error handling middleware
- Compression
- CORS configuration
- Helmet (security headers)

### 5.4 Web Servers
- Nginx
  - Reverse proxy
  - Load balancing
  - SSL termination
  - Static file serving
  - Caching
- Apache
- Caddy

### 5.5 Real-time Communication
- WebSockets
  - Socket.io
  - ws library
  - Client-server architecture
- Server-Sent Events (SSE)
- Long Polling
- WebRTC (conceptos)

### 5.6 Serverless
- AWS Lambda
- Vercel Functions
- Netlify Functions
- Cloudflare Workers
- Azure Functions
- Google Cloud Functions
- Cold starts
- Function limits y constraints

---

## 6. BASES DE DATOS Y ALMACENAMIENTO

### 6.1 SQL Relacional
- PostgreSQL (principal)
  - Data types
  - Constraints
  - Indexes (B-tree, Hash, GiST, GIN)
  - Full-text search
  - JSON/JSONB operations
  - Partitioning
  - Replication
- MySQL / MariaDB
- SQLite (para desarrollo/testing)

### 6.2 ORMs y Query Builders
- Prisma (ya integrado en stack)
  - Schema definition
  - CRUD operations
  - Relations (1:1, 1:N, N:M)
  - Migrations
  - Seeders
  - Raw queries
  - Connection pooling
- TypeORM
- Sequelize
- Drizzle
- Knex.js (query builder)

### 6.3 NoSQL
- MongoDB
  - Documents y Collections
  - BSON
  - Aggregation pipeline
  - Indexes
  - Replication y Sharding
- Redis
  - Data structures (strings, hashes, lists, sets, sorted sets)
  - Caching patterns
  - Pub/Sub
  - Persistence options
  - Redis Cluster
- Firebase/Firestore
- DynamoDB
- Cassandra (conceptos)
- Elasticsearch (búsqueda)

### 6.4 Diseño de Bases de Datos
- Modelado conceptual (ER diagrams)
- Modelado lógico
- Modelado físico
- Normalización y Denormalización
- Primary Keys (natural vs surrogate)
- Foreign Keys y Constraints
- Indexes (cuándo y cómo)
- Soft deletes vs Hard deletes
- Audit trails
- Multi-tenancy strategies

### 6.5 Migraciones y Versionado
- Schema migrations
- Data migrations
- Rollback strategies
- Blue/Green deployments con DB
- Prisma Migrate
- Flyway
- Liquibase

### 6.6 Búsqueda
- Full-text search
- Elasticsearch
- Algolia
- Meilisearch
- PostgreSQL tsvector

### 6.7 Almacenamiento de Archivos
- S3 (AWS)
- Cloudflare R2
- Google Cloud Storage
- Azure Blob Storage
- Upload strategies
  - Direct upload
  - Presigned URLs
  - Multipart upload
- Image processing
- CDN integration

---

## 7. SEGURIDAD

### 7.1 Fundamentos de Seguridad
- CIA Triad (Confidentiality, Integrity, Availability)
- Principle of Least Privilege
- Defense in Depth
- Threat Modeling
- Risk Assessment

### 7.2 Seguridad en Aplicaciones Web (OWASP Top 10)
1. **Broken Access Control**
   - IDOR (Insecure Direct Object Reference)
   - Missing function level access control
2. **Cryptographic Failures**
   - Data encryption at rest
   - Data encryption in transit (TLS)
   - Weak algorithms
3. **Injection**
   - SQL Injection
   - NoSQL Injection
   - Command Injection
   - XSS (Cross-Site Scripting)
     - Stored XSS
     - Reflected XSS
     - DOM-based XSS
     - CSP (Content Security Policy)
4. **Insecure Design**
5. **Security Misconfiguration**
   - Default credentials
   - Unnecessary features enabled
   - Verbose error messages
   - Security headers faltantes
6. **Vulnerable and Outdated Components**
   - Dependency scanning
   - Snyk, Dependabot
7. **Identification and Authentication Failures**
   - Weak passwords
   - Credential stuffing
   - Brute force attacks
   - Session fixation
   - JWT vulnerabilities
8. **Software and Data Integrity Failures**
   - Supply chain attacks
   - Deserialization vulnerabilities
9. **Security Logging and Monitoring Failures**
10. **Server-Side Request Forgery (SSRF)**

### 7.3 Authentication y Authorization
- **Authentication**
  - Password hashing (bcrypt, Argon2, PBKDF2)
  - Salt y Pepper
  - MFA/2FA (TOTP, SMS, WebAuthn/FIDO2)
  - Magic links
  - OAuth 2.0 / OpenID Connect
  - SSO (Single Sign-On)
  - SAML (conceptos)
  - Session management
    - Cookies seguras (HttpOnly, Secure, SameSite)
    - JWT storage (NO localStorage)
    - Refresh token rotation
- **Authorization**
  - RBAC (Role-Based Access Control)
  - ABAC (Attribute-Based Access Control)
  - ACLs (Access Control Lists)
  - Permission hierarchies
  - Resource-level permissions

### 7.4 Network Security
- HTTPS/TLS
  - Certificate management
  - Let's Encrypt
  - HSTS (HTTP Strict Transport Security)
- Firewalls
- VPNs
- DDoS protection
- Rate limiting
- IP whitelisting/blacklisting

### 7.5 Security Headers
- Content-Security-Policy (CSP)
- X-Content-Type-Options
- X-Frame-Options
- X-XSS-Protection
- Strict-Transport-Security (HSTS)
- Referrer-Policy
- Permissions-Policy

### 7.6 Secrets Management
- Environment variables
- Secret vaults (HashiCorp Vault, AWS Secrets Manager)
- .env file security
- Git secret scanning
- Key rotation

### 7.7 Compliance y Regulaciones
- GDPR (Europe)
- CCPA (California)
- HIPAA (Healthcare - conceptos)
- PCI DSS (Payments - conceptos)
- SOC 2 (conceptos)
- Data retention policies
- Right to be forgotten
- Privacy by design

---

## 8. DEVOPS Y DESPLIEGUE

### 8.1 Control de Versiones
- Git
  - Commits, branches, merges
  - Rebasing (interactive)
  - Cherry-picking
  - Stashing
  - Tagging
  - Hooks
  - .gitignore
  - .gitattributes
- Git workflows
  - GitFlow
  - GitHub Flow
  - Trunk-based development
- Pull Requests
  - Code review practices
  - Merge strategies
- Monorepos vs Polyrepos

### 8.2 Continuous Integration / Continuous Deployment (CI/CD)
- GitHub Actions
  - Workflows
  - Jobs y steps
  - Runners
  - Secrets
  - Matrix builds
- GitLab CI
- Jenkins
- CircleCI
- Travis CI
- Pipeline stages
  - Build
  - Test
  - Security scan
  - Deploy staging
  - Deploy production

### 8.3 Containerización
- Docker
  - Images y Containers
  - Dockerfile best practices
  - Multi-stage builds
  - Layer caching
  - Docker Compose
  - Volumes
  - Networking
- Container Registry (Docker Hub, ECR, GitHub Packages)
- Kubernetes (conceptos)
  - Pods, Services, Deployments
  - ConfigMaps, Secrets
  - Ingress
  - Helm charts

### 8.4 Infraestructura como Código (IaC)
- Terraform
- Pulumi
- AWS CloudFormation
- Serverless Framework

### 8.5 Cloud Platforms
- **AWS**
  - EC2
  - S3
  - RDS
  - Lambda
  - API Gateway
  - CloudFront
  - Route 53
  - IAM
  - CloudWatch
  - VPC basics
- **Google Cloud Platform**
- **Microsoft Azure**
- **Vercel** (ya en stack)
- **Netlify**
- **Railway**
- **Heroku** (legacy)
- **DigitalOcean**
- **Cloudflare**
  - CDN
  - Workers
  - Pages
  - D1 (database)
  - R2 (storage)

### 8.6 Monitoring y Observability
- Logs
  - Structured logging (JSON)
  - Log levels
  - Centralized logging (ELK, Splunk, Datadog)
- Metrics
  - Application metrics
  - Infrastructure metrics
  - RED method (Rate, Errors, Duration)
  - USE method (Utilization, Saturation, Errors)
- Tracing
  - Distributed tracing
  - OpenTelemetry
  - Jaeger, Zipkin
- Alerting
  - PagerDuty
  - Opsgenie
  - Incident response
- Dashboards
  - Grafana
  - Datadog
  - New Relic
  - Vercel Analytics

### 8.7 Estrategias de Despliegue
- Blue/Green deployment
- Canary deployment
- Rolling deployment
- Feature flags
- A/B testing
- Database migrations en producción
- Rollback strategies

---

## 9. DISEÑO Y UX

### 9.1 Principios de Diseño (ya parcial ✅)
- Design Thinking
- User-Centered Design
- Visual hierarchy
- Balance y alignment
- Color theory
- Typography
- Whitespace
- Consistency
- Feedback loops
- Affordances
- Signifiers
- Mental models

### 9.2 User Experience (UX)
- User Research
  - Entrevistas
  - Encuestas
  - Usability testing
  - A/B testing
  - Analytics
- User Personas
- User Journeys
- Customer Journey Maps
- Information Architecture
- Card sorting
- Wireframing
- Prototyping
- Usability Heuristics (Nielsen)
- Cognitive load
- Hick's Law
- Fitts's Law
- Jakob's Law

### 9.3 User Interface (UI)
- Design Systems (ya parcial ✅)
  - Component libraries
  - Style guides
  - Pattern libraries
  - Tokens de diseño
- Responsive Design
- Mobile-First vs Desktop-First
- Touch targets
- Gestures (mobile)
- Microinteractions
- Empty states
- Loading states
- Error states
- Onboarding flows
- Navigation patterns
  - Hamburger menu
  - Tab bar
  - Bottom navigation
  - Sidebar

### 9.4 Herramientas de Diseño
- Figma
  - Auto layout
  - Components y variants
  - Prototyping
  - Design tokens
  - Dev mode
- Sketch
- Adobe XD
- Framer
- Penpot (open source)

### 9.5 Brand Identity (ya parcial ✅)
- Logo design
- Color palettes
- Typography systems
- Brand voice
- Style guides

### 9.6 Diseño de Producto (ya parcial ✅)
- Product-Market Fit
- MVP (Minimum Viable Product)
- Feature prioritization
  - MoSCoW
  - RICE scoring
  - Kano model
- Product roadmaps
- OKRs

### 9.7 Design Tokens
- Colors
- Typography
- Spacing
- Shadows
- Border radius
- Animation timing

### 9.8 Motion Design
- Easing curves
- Duration guidelines
- Micro-interactions
- Transitions
- Skeleton loaders
- Progress indicators

---

## 10. TESTING Y CALIDAD

### 10.1 Fundamentos de Testing
- Testing Pyramid
  - Unit tests (mayoría)
  - Integration tests
  - E2E tests (menos)
- Testing Trophy (Kent C. Dodds)
- TDD (Test-Driven Development)
- BDD (Behavior-Driven Development)
- AAA pattern (Arrange, Act, Assert)

### 10.2 Unit Testing
- Jest
- Vitest
- Testing Library
  - React Testing Library
  - DOM Testing Library
- Mocks y Stubs
- Spies
- Code coverage
- Snapshot testing (con precaución)

### 10.3 Integration Testing
- API testing
- Component integration
- Database integration
- Testcontainers

### 10.4 E2E Testing
- Playwright (recomendado)
- Cypress
- Selenium (legacy)
- TestCafe
- Puppeteer
- Page Object Model
- Visual regression testing
  - Chromatic
  - Percy
  - Loki

### 10.5 Tipos de Tests
- Functional testing
- Regression testing
- Smoke testing
- Sanity testing
- Performance testing
- Load testing
- Stress testing
- Security testing
- Accessibility testing
- Usability testing

### 10.6 Mocking
- MSW (Mock Service Worker)
- JSON Server
- Mirage JS
- factories (faker, chance)

### 10.7 Linting y Formato
- ESLint
- Prettier
- TypeScript strict mode
- Husky (git hooks)
- lint-staged
- Commitlint
- Conventional Commits

---

## 11. DEBUGGING Y PERFORMANCE

### 11.1 Debugging
- Chrome DevTools
  - Elements panel
  - Console
  - Network
  - Performance
  - Memory
  - Application (storage, cookies)
  - Security
- React DevTools
- Redux DevTools
- VS Code debugger
- Node.js debugger
- console methods
- Breakpoints
- Conditional breakpoints
- Logpoints

### 11.2 Performance Optimization
- Frontend
  - Bundle analysis
  - Code splitting
  - Tree shaking
  - Lazy loading
  - Image optimization
  - Font optimization
  - Prefetching
  - Web Workers
- Backend
  - Query optimization
  - Caching
  - Connection pooling
  - Async processing
  - Queue systems
- Database
  - Index optimization
  - Query plans
  - N+1 problem
  - Pagination

### 11.3 Memory Management
- Memory leaks
- Garbage collection
- Heap snapshots
- Detached DOM nodes
- Closure leaks
- Event listener cleanup

### 11.4 Common Errors y Fixes
- CORS errors
- Hydration mismatches
- Infinite loops
- Race conditions
- Memory leaks
- Prop drilling

---

## 12. CLOUD E INFRAESTRUCTURA

### 12.1 Fundamentos Cloud
- IaaS, PaaS, SaaS
- Public, Private, Hybrid cloud
- Multi-cloud strategies
- Cloud-native applications
- 12-Factor App methodology

### 12.2 Networking
- DNS
- Load Balancers
- CDN (Content Delivery Network)
- Reverse Proxy
- VPC / Subnets
- Firewalls
- NAT Gateway
- VPN

### 12.3 Storage
- Object Storage (S3)
- Block Storage
- File Storage
- Databases as a service
- Cache (Redis, ElastiCache)

### 12.4 Compute
- Virtual Machines
- Containers
- Serverless Functions
- Kubernetes

### 12.5 Message Queues y Event Streaming
- SQS / SNS
- RabbitMQ
- Apache Kafka
- Google Pub/Sub
- Azure Service Bus
- EventBridge

---

## 13. MOBILE DEVELOPMENT

### 13.1 Estrategias Mobile
- Native (Swift, Kotlin)
- Cross-platform
  - React Native
  - Flutter
  - Ionic
  - Capacitor
- PWA (Progressive Web Apps)
- Responsive Web

### 13.2 React Native
- Components
- Navigation (React Navigation)
- AsyncStorage
- Push notifications
- Camera y media
- Gestures
- Performance

### 13.3 Mobile UX
- Touch targets (44x44pt)
- Safe areas
- Gestures
- Platform differences (iOS vs Android)
- App Store / Play Store submission

### 13.4 PWA
- Service Workers
- Web App Manifest
- Offline functionality
- Background sync
- Push notifications
- Add to Home Screen

---

## 14. INTELIGENCIA ARTIFICIAL E IA

### 14.1 Fundamentos de ML (conceptos)
- Supervised vs Unsupervised learning
- Training vs Inference
- Overfitting vs Underfitting
- Modelos pre-entrenados

### 14.2 LLMs y APIs
- OpenAI API (GPT-4, GPT-3.5)
- Anthropic (Claude)
- Google (Gemini)
- Prompt Engineering
  - Zero-shot, Few-shot
  - Chain of Thought
  - RAG (Retrieval Augmented Generation)
- Embeddings
- Vector databases (Pinecone, Weaviate, Chroma)

### 14.3 Frameworks ML
- TensorFlow.js
- ONNX.js
- Hugging Face Transformers

### 14.4 AI en Aplicaciones
- Chatbots
- Recommendation systems
- Image recognition
- Text analysis
- Code completion (Copilot, Cody)

---

## 15. GESTIÓN DE PROYECTOS Y SOFT SKILLS

### 15.1 Metodologías
- Agile / Scrum
- Kanban
- Waterfall (cuándo usar)
- Lean
- Extreme Programming (XP)

### 15.2 Gestión de Proyectos
- Sprint planning
- Estimación
  - Story points
  - Planning poker
  - T-shirt sizing
- Retrospectives
- Stand-ups
- Backlog grooming
- Technical debt management

### 15.3 Comunicación
- Technical writing
- Documentation
  - README files
  - Architecture Decision Records (ADRs)
  - API documentation
  - Runbooks
- Presenting to stakeholders
- Code review etiquette

### 15.4 Carrera y Desarrollo
- Mentoring
- Continuous learning
- Conferences y meetups
- Open source contribution
- Building in public
- Personal branding
- Interview preparation

---

## CHECKLIST DE IMPLEMENTACIÓN

### Alta Prioridad (Bloqueantes para producción)
- [x] Tailwind CSS completo
- [x] JavaScript ES2020+
- [x] React 18 + Hooks
- [x] TypeScript
- [x] Next.js 14 App Router
- [ ] Clean Code / SOLID
- [ ] Seguridad (OWASP Top 10)
- [ ] Autenticación y Autorización
- [ ] Testing (Unit + E2E)
- [ ] CI/CD básico
- [ ] Docker básico
- [ ] PostgreSQL + Prisma avanzado
- [ ] Git workflow

### Media Prioridad (Mejora calidad)
- [ ] Patrones de diseño
- [ ] Arquitectura (Clean, Hexagonal)
- [ ] Redis / Caching
- [ ] Microservicios conceptos
- [ ] GraphQL
- [ ] Kubernetes (conceptos)
- [ ] Monitoring y Logging
- [ ] i18n completo
- [ ] A11y avanzado

### Baja Prioridad (Especialización)
- [ ] Machine Learning básico
- [ ] Mobile (React Native)
- [ ] Blockchain (conceptos)
- [ ] Web3 (conceptos)
- [ ] IoT (conceptos)

---

## ESTADÍSTICAS DEL REPOSITORIO

| Categoría | Archivos Existentes | Archivos Faltantes | % Completado |
|-----------|--------------------:|-------------------:|--------------|
| Fundamentos | 0 | 5 | 0% |
| Lenguajes | 0 | 4 | 0% |
| Arquitectura | 0 | 4 | 0% |
| Frontend Web | 5 | 15 | 25% |
| Backend | 0 | 6 | 0% |
| Bases de Datos | 0 | 6 | 0% |
| Seguridad | 0 | 7 | 0% |
| DevOps | 0 | 6 | 0% |
| Diseño | 4 | 10 | 29% |
| Testing | 0 | 6 | 0% |
| Debugging | 0 | 3 | 0% |
| Cloud | 0 | 5 | 0% |
| Mobile | 0 | 4 | 0% |
| AI/ML | 0 | 4 | 0% |
| Gestión | 0 | 4 | 0% |
| **TOTAL** | **9** | **89** | **~10%** |

---

## PRÓXIMOS PASOS RECOMENDADOS

1. **Seguridad** — Crear `05-security/` con OWASP Top 10
2. **Testing** — Crear `07-testing/` con Jest + Playwright
3. **DevOps** — Crear `04-devops/` con Docker + GitHub Actions
4. **Fundamentos** — Crear `00-foundations/` con SOLID y patrones
5. **Bases de Datos** — Crear `11-databases/` con PostgreSQL + Redis

> **Nota:** Este documento es un mapa vivo. Actualizar conforme se agregue contenido.
