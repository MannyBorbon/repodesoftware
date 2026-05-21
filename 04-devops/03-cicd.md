# CI/CD — Continuous Integration & Deployment

## 📌 Reglas para IA / AI Rules
- **El pipeline debe fallar rápido** — lint y tests unitarios primero, integración después
- **Nunca mergear un PR con CI en rojo** — ni aunque "sea solo un test flaky"
- **Los secretos van en variables de entorno del CI**, nunca hardcodeados en `.yml`
- **Deploy automático solo a staging** — producción requiere aprobación manual (o feature flags)

---

## 📖 GitHub Actions — Pipeline Completo

```yaml
# .github/workflows/ci.yml
name: CI Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

env:
  NODE_VERSION: '20'

jobs:
  # ─────────────────────────────────────────
  # Stage 1: Code Quality (falla rápido)
  # ─────────────────────────────────────────
  quality:
    name: Code Quality
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Type check
        run: npm run type-check

      - name: Lint
        run: npm run lint

      - name: Format check
        run: npm run format:check

  # ─────────────────────────────────────────
  # Stage 2: Unit Tests
  # ─────────────────────────────────────────
  test-unit:
    name: Unit Tests
    runs-on: ubuntu-latest
    needs: quality
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      - run: npm ci
      - name: Run unit tests
        run: npm run test:unit -- --coverage
      - name: Upload coverage
        uses: codecov/codecov-action@v4
        with:
          token: ${{ secrets.CODECOV_TOKEN }}
          fail_ci_if_error: true

  # ─────────────────────────────────────────
  # Stage 3: Integration Tests (necesita BD)
  # ─────────────────────────────────────────
  test-integration:
    name: Integration Tests
    runs-on: ubuntu-latest
    needs: quality
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: test_db
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
      redis:
        image: redis:7-alpine
        ports:
          - 6379:6379
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      - run: npm ci
      - name: Run migrations
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/test_db
        run: npm run db:migrate
      - name: Run integration tests
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/test_db
          REDIS_URL: redis://localhost:6379
          NODE_ENV: test
        run: npm run test:integration

  # ─────────────────────────────────────────
  # Stage 4: Security Scan
  # ─────────────────────────────────────────
  security:
    name: Security Scan
    runs-on: ubuntu-latest
    needs: quality
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      - run: npm ci
      - name: Audit dependencies
        run: npm audit --audit-level=high
      - name: Check for secrets in code
        uses: trufflesecurity/trufflehog@main
        with:
          path: ./
          base: ${{ github.event.repository.default_branch }}

  # ─────────────────────────────────────────
  # Stage 5: Build & Push Docker image
  # ─────────────────────────────────────────
  build:
    name: Build Docker Image
    runs-on: ubuntu-latest
    needs: [test-unit, test-integration, security]
    if: github.event_name == 'push'
    steps:
      - uses: actions/checkout@v4
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3
      - name: Login to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ghcr.io/${{ github.repository }}
          tags: |
            type=ref,event=branch
            type=sha,prefix={{branch}}-
      - name: Build and push
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  # ─────────────────────────────────────────
  # Stage 6: Deploy to Staging
  # ─────────────────────────────────────────
  deploy-staging:
    name: Deploy to Staging
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/develop'
    environment:
      name: staging
      url: https://staging.myapp.com
    steps:
      - name: Deploy to staging
        run: |
          # Ejemplo con kubectl o AWS ECS
          echo "Deploying ${{ github.sha }} to staging"
```

---

## 📖 Branch Protection Rules (GitHub)

```yaml
# Configurar en Settings → Branches → Branch protection rules para main:
- Require pull request reviews before merging: ✅ (1+ reviewer)
- Require status checks to pass before merging: ✅
  - quality
  - test-unit
  - test-integration
  - security
- Require branches to be up to date: ✅
- Require signed commits: ✅ (opcional pero recomendado)
- Include administrators: ✅
- Allow force pushes: ❌
- Allow deletions: ❌
```

---

## 📖 Environment Variables y Secretos

```yaml
# ✅ Secretos en GitHub Actions Secrets
# Settings → Secrets and variables → Actions

# En el workflow, se accede como:
env:
  DATABASE_URL: ${{ secrets.DATABASE_URL }}
  JWT_SECRET: ${{ secrets.JWT_SECRET }}
  STRIPE_SECRET_KEY: ${{ secrets.STRIPE_SECRET_KEY }}

# ❌ Nunca hardcodear en el workflow
env:
  DATABASE_URL: postgresql://admin:password123@prod-db:5432/myapp  # ← NUNCA

# ✅ Variables de entorno por environment
# Se configuran en Settings → Environments → [staging|production] → Secrets
```

---

## 📖 Release Strategy

```yaml
# .github/workflows/release.yml — Semantic Release automatizado
name: Release

on:
  push:
    branches: [main]

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
          token: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Semantic Release
        uses: cycjimmy/semantic-release-action@v4
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
        # Lee commits con Conventional Commits y determina automáticamente:
        # fix: → patch (1.0.1)
        # feat: → minor (1.1.0)
        # feat!: o BREAKING CHANGE → major (2.0.0)
```

---

## 📚 Referencias / References
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [semantic-release](https://github.com/semantic-release/semantic-release)
- [DORA Metrics](https://dora.dev/research/)
