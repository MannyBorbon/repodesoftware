# Docker — Referencia Completa

> Para: containerizar aplicaciones Next.js, Node.js y bases de datos en desarrollo y producción.

---

## 1. DOCKERFILE — Next.js Producción

```dockerfile
# Dockerfile (en la raíz del proyecto Next.js)
FROM node:20-alpine AS base

# Instalar dependencias solo cuando cambien
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --only=production

# Build de la aplicación
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Variables de entorno para el build (no secretos)
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# Imagen de producción — mínima
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
```

```js
// next.config.js — necesario para standalone:
module.exports = {
  output: 'standalone',
}
```

---

## 2. DOCKER COMPOSE — Desarrollo Local

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile.dev
    ports:
      - '3000:3000'
    volumes:
      - .:/app
      - /app/node_modules
      - /app/.next
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/myapp
      - NEXTAUTH_URL=http://localhost:3000
      - NEXTAUTH_SECRET=dev-secret-min-32-chars-here
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy

  db:
    image: postgres:16-alpine
    restart: unless-stopped
    ports:
      - '5432:5432'
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: myapp
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U postgres']
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    ports:
      - '6379:6379'
    volumes:
      - redis_data:/data
    healthcheck:
      test: ['CMD', 'redis-cli', 'ping']
      interval: 5s
      timeout: 3s
      retries: 5

volumes:
  postgres_data:
  redis_data:
```

```dockerfile
# Dockerfile.dev — para desarrollo con hot reload
FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]
```

---

## 3. COMANDOS ESENCIALES

```bash
# Construir imagen:
docker build -t mi-app .
docker build -t mi-app:v1.0.0 .

# Correr contenedor:
docker run -p 3000:3000 mi-app
docker run -d -p 3000:3000 --name mi-app mi-app  # en background

# Docker Compose:
docker compose up              # levantar todos los servicios
docker compose up -d           # en background
docker compose up --build      # rebuild antes de levantar
docker compose down            # bajar servicios
docker compose down -v         # bajar + borrar volúmenes

# Ver logs:
docker compose logs -f         # todos los servicios
docker compose logs -f app     # solo el servicio app

# Ejecutar comando en contenedor corriendo:
docker compose exec app sh     # shell en el contenedor
docker compose exec db psql -U postgres myapp  # psql directo
docker compose exec app npx prisma migrate dev # correr migraciones

# Limpiar:
docker system prune            # borrar todo lo no usado
docker volume prune            # borrar volúmenes huérfanos
```

---

## 4. .dockerignore

```
# .dockerignore
node_modules
.next
.git
.env
.env.local
.env*.local
npm-debug.log
README.md
.vscode
coverage
```

---

## 5. VARIABLES DE ENTORNO EN DOCKER

```yaml
# docker-compose.yml — opciones:

# Opción A — inline (solo para dev, no secrets):
environment:
  NODE_ENV: development
  PORT: 3000

# Opción B — desde archivo .env:
env_file:
  - .env.local

# Opción C — mezcla (recomendado):
environment:
  NODE_ENV: production
env_file:
  - .env.production
```

---

## 6. PATRONES COMUNES

### Health Check en la app
```ts
// app/api/health/route.ts
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`
    return Response.json({ status: 'ok', db: 'connected' })
  } catch {
    return Response.json({ status: 'error', db: 'disconnected' }, { status: 503 })
  }
}
```

### Multi-stage para reducir tamaño
```bash
# Imagen sin multi-stage: ~1.2GB
# Imagen con multi-stage standalone: ~150MB
# Diferencia: 8x más pequeña → deploy más rápido
```
