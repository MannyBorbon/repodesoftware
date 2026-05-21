# Testing — Referencia Completa

> Stack: Jest + Vitest + React Testing Library + Playwright
> Regla IA: Antes de implementar una feature crítica, definir qué tests se necesitan.

---

## 1. FUNDAMENTOS — QUÉ Y CUÁNTO TESTEAR

```
Testing Trophy (Kent C. Dodds — más efectivo que la pirámide):

         ▲ E2E (pocos — costosos pero alta confianza)
        ▲▲▲ Integration (mayoría — relación precio/confianza óptima)
       ▲▲▲▲▲ Unit (muchos — baratos, rápidos)
      ▲▲▲▲▲▲▲ Static (TypeScript + ESLint — gratis)

REGLA: No testear implementación, testear comportamiento.
"Testea lo que el usuario ve y hace, no cómo está construido."
```

---

## 2. VITEST + REACT TESTING LIBRARY

### 2.1 Setup

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})

// src/test/setup.ts
import '@testing-library/jest-dom'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => cleanup())
```

### 2.2 Test de Componente — Patrón AAA

```tsx
// components/button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Button } from './button'

describe('Button', () => {
  // ARRANGE — configurar el escenario
  // ACT — ejecutar la acción
  // ASSERT — verificar el resultado

  it('renders with correct text', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument()
  })

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>Click me</Button>)

    fireEvent.click(screen.getByRole('button'))

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Click me</Button>)

    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('shows loading state', () => {
    render(<Button loading>Click me</Button>)

    expect(screen.getByRole('button')).toBeDisabled()
    expect(screen.getByText(/loading/i)).toBeInTheDocument()
  })
})
```

### 2.3 Test de Formulario

```tsx
// components/login-form.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { LoginForm } from './login-form'

describe('LoginForm', () => {
  it('shows validation errors on empty submit', async () => {
    const user = userEvent.setup()
    render(<LoginForm onSubmit={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(await screen.findByText(/email es requerido/i)).toBeInTheDocument()
    expect(await screen.findByText(/contraseña es requerida/i)).toBeInTheDocument()
  })

  it('calls onSubmit with correct values', async () => {
    const user = userEvent.setup()
    const handleSubmit = vi.fn()
    render(<LoginForm onSubmit={handleSubmit} />)

    await user.type(screen.getByLabelText(/email/i), 'test@example.com')
    await user.type(screen.getByLabelText(/contraseña/i), 'password123')
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      })
    })
  })

  it('shows error message on failed login', async () => {
    const user = userEvent.setup()
    const handleSubmit = vi.fn().mockRejectedValue(new Error('Invalid credentials'))
    render(<LoginForm onSubmit={handleSubmit} />)

    await user.type(screen.getByLabelText(/email/i), 'test@example.com')
    await user.type(screen.getByLabelText(/contraseña/i), 'wrong')
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(await screen.findByText(/credenciales inválidas/i)).toBeInTheDocument()
  })
})
```

### 2.4 Test con Mock de API (MSW)

```ts
// test/mocks/handlers.ts
import { http, HttpResponse } from 'msw'

export const handlers = [
  http.get('/api/users', () => {
    return HttpResponse.json([
      { id: '1', name: 'Ana García', email: 'ana@example.com', role: 'user' },
      { id: '2', name: 'Carlos López', email: 'carlos@example.com', role: 'admin' },
    ])
  }),

  http.post('/api/users', async ({ request }) => {
    const body = await request.json()
    return HttpResponse.json({ id: '3', ...body }, { status: 201 })
  }),

  http.delete('/api/users/:id', ({ params }) => {
    return new HttpResponse(null, { status: 204 })
  }),
]

// test/mocks/server.ts
import { setupServer } from 'msw/node'
import { handlers } from './handlers'
export const server = setupServer(...handlers)

// src/test/setup.ts — agregar:
import { server } from './mocks/server'
beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

### 2.5 Test de Hook Custom

```ts
// hooks/use-counter.test.ts
import { renderHook, act } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { useCounter } from './use-counter'

describe('useCounter', () => {
  it('initializes with default value', () => {
    const { result } = renderHook(() => useCounter())
    expect(result.current.count).toBe(0)
  })

  it('increments count', () => {
    const { result } = renderHook(() => useCounter(5))

    act(() => result.current.increment())

    expect(result.current.count).toBe(6)
  })

  it('resets to initial value', () => {
    const { result } = renderHook(() => useCounter(10))

    act(() => result.current.increment())
    act(() => result.current.reset())

    expect(result.current.count).toBe(10)
  })
})
```

---

## 3. PLAYWRIGHT — E2E TESTING

### 3.1 Setup

```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
})
```

### 3.2 Test E2E — Flujo de Auth

```ts
// e2e/auth.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Authentication', () => {
  test('user can register and login', async ({ page }) => {
    // Register
    await page.goto('/register')
    await page.getByLabel('Nombre').fill('Ana García')
    await page.getByLabel('Email').fill('ana@test.com')
    await page.getByLabel('Contraseña').fill('SecurePass123!')
    await page.getByRole('button', { name: 'Registrarse' }).click()

    await expect(page).toHaveURL('/dashboard')
    await expect(page.getByText('Bienvenida, Ana')).toBeVisible()
  })

  test('shows error on invalid credentials', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill('noexiste@test.com')
    await page.getByLabel('Contraseña').fill('wrongpass')
    await page.getByRole('button', { name: 'Iniciar sesión' }).click()

    await expect(page.getByText(/credenciales inválidas/i)).toBeVisible()
    await expect(page).toHaveURL('/login')
  })

  test('redirects to login when accessing protected route', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/.*login.*callbackUrl.*dashboard/)
  })
})
```

### 3.3 Page Object Model — Para Tests Complejos

```ts
// e2e/pages/login.page.ts
import { Page, Locator } from '@playwright/test'

export class LoginPage {
  readonly page: Page
  readonly emailInput: Locator
  readonly passwordInput: Locator
  readonly submitButton: Locator
  readonly errorMessage: Locator

  constructor(page: Page) {
    this.page = page
    this.emailInput = page.getByLabel('Email')
    this.passwordInput = page.getByLabel('Contraseña')
    this.submitButton = page.getByRole('button', { name: 'Iniciar sesión' })
    this.errorMessage = page.getByRole('alert')
  }

  async goto() {
    await this.page.goto('/login')
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email)
    await this.passwordInput.fill(password)
    await this.submitButton.click()
  }
}

// Uso en tests:
// e2e/auth.spec.ts
import { LoginPage } from './pages/login.page'

test('login flow', async ({ page }) => {
  const loginPage = new LoginPage(page)
  await loginPage.goto()
  await loginPage.login('user@test.com', 'password123')
  await expect(page).toHaveURL('/dashboard')
})
```

---

## 4. TESTING DE API ROUTES

```ts
// app/api/users/route.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET, POST } from './route'
import { NextRequest } from 'next/server'

// Mock de Prisma:
vi.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findMany: vi.fn(),
      create: vi.fn(),
      count: vi.fn(),
    },
  },
}))

// Mock de auth:
vi.mock('next-auth', () => ({
  getServerSession: vi.fn(),
}))

import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'

describe('GET /api/users', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 401 when not authenticated', async () => {
    vi.mocked(getServerSession).mockResolvedValue(null)
    const req = new NextRequest('http://localhost:3000/api/users')

    const response = await GET(req)

    expect(response.status).toBe(401)
  })

  it('returns users list when authenticated', async () => {
    vi.mocked(getServerSession).mockResolvedValue({ user: { id: '1', role: 'admin' } })
    vi.mocked(prisma.user.findMany).mockResolvedValue([
      { id: '1', name: 'Ana', email: 'ana@test.com', role: 'user', createdAt: new Date() },
    ])
    vi.mocked(prisma.user.count).mockResolvedValue(1)

    const req = new NextRequest('http://localhost:3000/api/users')
    const response = await GET(req)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.data).toHaveLength(1)
    expect(data.total).toBe(1)
  })
})
```

---

## 5. COMANDOS

```bash
# Vitest:
npx vitest                    # modo watch
npx vitest run                # una sola ejecución
npx vitest run --coverage     # con cobertura
npx vitest ui                 # UI interactiva

# Playwright:
npx playwright test           # todos los tests
npx playwright test auth      # tests que incluyen "auth"
npx playwright test --ui      # modo interactivo
npx playwright show-report    # ver reporte HTML
npx playwright codegen        # grabar tests automáticamente

# Coverage mínimo recomendado:
# Statements: 70%+
# Functions: 70%+
# Branches: 60%+
```

---

## 6. QUÉ TESTEAR — REGLAS RÁPIDAS

| Siempre testear | No necesita test |
|----------------|-----------------|
| Lógica de negocio crítica | Componentes puramente visuales simples |
| Validaciones de formularios | Estilos CSS |
| Flujos de auth (E2E) | Código generado automáticamente |
| API routes con lógica compleja | Wrappers triviales |
| Custom hooks con lógica | Configuraciones |
| Funciones de transformación de datos | Third-party libraries |
