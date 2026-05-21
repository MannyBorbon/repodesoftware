# GitHub Actions — CI/CD Referencia Completa

> Automatizar: tests, linting, build, deploy en cada push/PR.

---

## 1. PIPELINE COMPLETO — Next.js + Vercel

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '20'

jobs:
  # JOB 1 — Calidad de código
  quality:
    name: Lint & Type Check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: TypeScript check
        run: npx tsc --noEmit

      - name: ESLint
        run: npm run lint

  # JOB 2 — Tests
  test:
    name: Unit & Integration Tests
    runs-on: ubuntu-latest
    needs: quality

    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: password
          POSTGRES_DB: test_db
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432

    env:
      DATABASE_URL: postgresql://postgres:password@localhost:5432/test_db
      NEXTAUTH_SECRET: test-secret-min-32-chars-for-ci
      NEXTAUTH_URL: http://localhost:3000

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Setup database
        run: npx prisma migrate deploy

      - name: Run tests
        run: npm test -- --coverage

      - name: Upload coverage
        uses: codecov/codecov-action@v4
        with:
          token: ${{ secrets.CODECOV_TOKEN }}

  # JOB 3 — Build
  build:
    name: Build
    runs-on: ubuntu-latest
    needs: test

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build
        env:
          NEXT_PUBLIC_APP_URL: ${{ vars.NEXT_PUBLIC_APP_URL }}

  # JOB 4 — Deploy (solo en main)
  deploy:
    name: Deploy to Production
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'

    steps:
      - uses: actions/checkout@v4

      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

---

## 2. WORKFLOW DE PR — Checks automáticos

```yaml
# .github/workflows/pr-checks.yml
name: PR Checks

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  pr-title:
    name: Validate PR Title
    runs-on: ubuntu-latest
    steps:
      - uses: amannn/action-semantic-pull-request@v5
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}

  size-check:
    name: Bundle Size Check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - name: Analyze bundle
        run: ANALYZE=true npm run build

  e2e:
    name: E2E Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - name: Install Playwright browsers
        run: npx playwright install --with-deps chromium
      - name: Run E2E tests
        run: npx playwright test
        env:
          DATABASE_URL: ${{ secrets.TEST_DATABASE_URL }}
          NEXTAUTH_SECRET: ${{ secrets.NEXTAUTH_SECRET }}
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```

---

## 3. SECRETS Y VARIABLES

```
# En GitHub → Settings → Secrets and variables → Actions

SECRETS (valores sensibles — nunca visibles después de guardar):
  DATABASE_URL          → postgresql://...
  NEXTAUTH_SECRET       → string aleatorio ≥32 chars
  VERCEL_TOKEN          → token de Vercel
  VERCEL_ORG_ID         → ID de la organización Vercel
  VERCEL_PROJECT_ID     → ID del proyecto Vercel
  STRIPE_SECRET_KEY     → sk_live_...

VARIABLES (valores no sensibles — visibles):
  NEXT_PUBLIC_APP_URL   → https://miapp.com
  NODE_ENV              → production
```

```yaml
# Usar secrets en workflow:
env:
  DATABASE_URL: ${{ secrets.DATABASE_URL }}
  NEXTAUTH_SECRET: ${{ secrets.NEXTAUTH_SECRET }}

# Usar variables de entorno del repositorio:
env:
  APP_URL: ${{ vars.NEXT_PUBLIC_APP_URL }}
```

---

## 4. CACHE — Acelerar workflows

```yaml
# Cache de node_modules (automático con setup-node cache: 'npm'):
- uses: actions/setup-node@v4
  with:
    node-version: '20'
    cache: 'npm'  # usa package-lock.json como cache key

# Cache manual para casos especiales:
- uses: actions/cache@v4
  with:
    path: |
      ~/.npm
      ${{ github.workspace }}/.next/cache
    key: ${{ runner.os }}-nextjs-${{ hashFiles('**/package-lock.json') }}-${{ hashFiles('**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx') }}
    restore-keys: |
      ${{ runner.os }}-nextjs-${{ hashFiles('**/package-lock.json') }}-
```

---

## 5. CONVENCIONES DE COMMITS (Conventional Commits)

```
# Formato: <tipo>(<scope>): <descripción>

feat(auth): add OAuth with Google
fix(api): handle null user in getUserById
docs(readme): update setup instructions
style(button): fix padding inconsistency
refactor(db): extract query helpers
test(auth): add login flow tests
chore(deps): update dependencies
ci(github): add bundle size check
perf(api): add caching to products endpoint
```

```yaml
# Enforce en CI con commitlint:
# .commitlintrc.json
{
  "extends": ["@commitlint/config-conventional"],
  "rules": {
    "type-enum": [2, "always", ["feat", "fix", "docs", "style", "refactor", "test", "chore", "ci", "perf", "revert"]]
  }
}
```

---

## 6. ENVIRONMENTS — Staging y Producción

```yaml
# Deploy con aprobación manual para producción:
deploy-production:
  name: Deploy Production
  runs-on: ubuntu-latest
  needs: deploy-staging
  environment:
    name: production
    url: https://miapp.com
  # En GitHub → Settings → Environments → production → Required reviewers
  # Alguien debe aprobar antes de que corra este job
  steps:
    - name: Deploy to production
      run: echo "Deploying to production..."
```
