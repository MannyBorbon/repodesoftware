# Docker — Best Practices

## 📌 Reglas para IA / AI Rules
- **Siempre usa imágenes con tag específico**, nunca `latest` en producción
- **Multi-stage builds** para mantener imágenes de producción pequeñas y seguras
- **Usuario no-root** en el contenedor de producción
- **Un proceso por contenedor** — no ejecutes múltiples servicios en el mismo contenedor

---

## 📖 Dockerfile — Node.js (Producción)

```dockerfile
# ✅ Multi-stage build — imagen final pequeña sin devDependencies ni build tools

# ═══ Stage 1: Dependencies ═══
FROM node:20-alpine AS deps
WORKDIR /app

# Copiar solo archivos de dependencias primero (aprovecha cache de Docker)
COPY package.json package-lock.json ./
RUN npm ci --only=production

# ═══ Stage 2: Builder ═══
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ═══ Stage 3: Runner (imagen final) ═══
FROM node:20-alpine AS runner
WORKDIR /app

# Variables de entorno de producción
ENV NODE_ENV=production
ENV PORT=3000

# Seguridad: usuario no-root
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nodeuser

# Solo copiar lo necesario del builder
COPY --from=deps    --chown=nodeuser:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodeuser:nodejs /app/dist        ./dist
COPY --from=builder --chown=nodeuser:nodejs /app/package.json ./

USER nodeuser

EXPOSE 3000

# ✅ Healthcheck integrado
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

CMD ["node", "dist/main.js"]
```

---

## 📖 Dockerfile — Python (FastAPI/Django)

```dockerfile
FROM python:3.12-slim AS builder
WORKDIR /app

# Instalar dependencias del sistema (solo las necesarias para compilar)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential libpq-dev && \
    rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

FROM python:3.12-slim AS runner
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8000

# Solo librerías de runtime (no compiladores)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 curl && \
    rm -rf /var/lib/apt/lists/*

# Usuario no-root
RUN useradd --create-home --system appuser
USER appuser

# Copiar dependencias instaladas
COPY --from=builder /root/.local /home/appuser/.local
ENV PATH=/home/appuser/.local/bin:$PATH

COPY --chown=appuser:appuser . .

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=10s CMD curl -f http://localhost:8000/health || exit 1

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

---

## 📖 .dockerignore

```dockerignore
# Control de versiones
.git
.gitignore

# Dependencies (se instalan en el build)
node_modules
__pycache__
*.pyc
.venv
venv

# Environment y secrets — NUNCA en imagen
.env
.env.*
*.pem
*.key

# Build outputs y temporales
dist
build
.next
coverage
*.log
tmp

# IDE
.idea
.vscode
*.swp

# Docs y tests (no necesarios en producción)
docs
*.md
tests
__tests__
*.test.ts
*.spec.ts
```

---

## 📖 Docker Compose — Desarrollo Local

```yaml
# docker-compose.yml
version: '3.9'

services:
  app:
    build:
      context: .
      target: builder   # usa el stage de desarrollo, no el de producción
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/myapp_dev
      - REDIS_URL=redis://redis:6379
    volumes:
      - .:/app                 # hot reload en desarrollo
      - /app/node_modules      # no montar node_modules del host
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started
    command: npm run dev

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: myapp_dev
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./scripts/init.sql:/docker-entrypoint-initdb.d/init.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    command: redis-server --maxmemory 256mb --maxmemory-policy allkeys-lru

volumes:
  postgres_data:
```

---

## 📖 Reglas de Seguridad en Docker

```dockerfile
# ✅ Imagen base slim o alpine (superficie de ataque menor)
FROM node:20-alpine          # ✅ ~50MB
# vs
FROM node:20                 # ❌ ~1GB

# ✅ Actualizar y limpiar en una sola capa RUN
RUN apt-get update && \
    apt-get install -y --no-install-recommends libpq5 && \
    rm -rf /var/lib/apt/lists/*   # limpia caché de apt en la misma capa

# ✅ No instalar herramientas de debugging en producción
# wget, curl, git, bash → solo si son estrictamente necesarios

# ✅ Escanear imagen por vulnerabilidades
# docker scout cves <image>
# trivy image <image>

# ✅ No secretos en ENV del Dockerfile — usa Docker Secrets o vault en runtime
# ❌ ENV DATABASE_PASSWORD=mysecret123  ← visible en docker history
# ✅ Los secretos vienen en runtime: docker run -e DATABASE_URL=...
```

---

## 📚 Referencias / References
- [Docker Documentation](https://docs.docker.com/)
- [Best Practices for Writing Dockerfiles](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)
- [Docker Security](https://docs.docker.com/engine/security/)
- [Trivy — Vulnerability Scanner](https://github.com/aquasecurity/trivy)
