# E2E Testing / Tests End-to-End

## 📌 Reglas para IA / AI Rules
- **E2E prueba flujos completos de usuario**, no detalles de implementación
- **Usa selectores accesibles** (`getByRole`, `getByLabel`) no `#id` o `.class`
- **Aísla tests con datos propios** — nunca dependas de datos de otro test
- **Paraleliza en múltiples workers** — los E2E son lentos, el paralelismo los hace viables

---

## 📖 Playwright — Configuración y Tests

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 4 : 2,
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list']
  ],

  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    trace: 'on-first-retry',  // captura trace en el primer retry
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
    { name: 'mobile',   use: { ...devices['iPhone 13'] } },
  ],

  // Levantar servidor de dev automáticamente
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  }
});
```

---

## 📖 Page Object Model (POM)

```typescript
// e2e/pages/LoginPage.ts
import { type Page, type Locator, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    // ✅ Selectores accesibles — resistentes a cambios de CSS
    this.emailInput    = page.getByLabel('Email address');
    this.passwordInput = page.getByLabel('Password');
    this.submitButton  = page.getByRole('button', { name: 'Sign in' });
    this.errorMessage  = page.getByRole('alert');
  }

  async goto() {
    await this.page.goto('/login');
    await expect(this.page).toHaveTitle(/Sign in/);
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async loginAndWait(email: string, password: string) {
    await this.login(email, password);
    // Esperar navegación exitosa
    await this.page.waitForURL('/dashboard');
  }
}

// e2e/pages/CheckoutPage.ts
export class CheckoutPage {
  readonly page: Page;
  readonly orderSummary: Locator;
  readonly placeOrderButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.orderSummary    = page.getByRole('region', { name: 'Order summary' });
    this.placeOrderButton = page.getByRole('button', { name: 'Place order' });
    this.successMessage  = page.getByRole('status'); // aria-live region
  }

  async fillShippingAddress(address: ShippingAddress) {
    await this.page.getByLabel('Street address').fill(address.street);
    await this.page.getByLabel('City').fill(address.city);
    await this.page.getByLabel('ZIP code').fill(address.zip);
  }

  async placeOrder() {
    await this.placeOrderButton.click();
    await expect(this.successMessage).toBeVisible({ timeout: 10_000 });
  }
}
```

---

## 📖 Flujos de Test Completos

```typescript
// e2e/checkout.spec.ts
import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { createTestUser, deleteTestUser } from './helpers/api';

// ✅ Datos de test aislados — creados y destruidos por este test
test.describe('Checkout Flow', () => {
  let testEmail: string;
  let testPassword: string;

  test.beforeAll(async () => {
    // Crear usuario de test via API directamente (más rápido que UI)
    const user = await createTestUser();
    testEmail = user.email;
    testPassword = user.password;
  });

  test.afterAll(async () => {
    await deleteTestUser(testEmail);
  });

  test('should complete a full checkout successfully', async ({ page }) => {
    const loginPage   = new LoginPage(page);
    const checkoutPage = new CheckoutPage(page);

    // Step 1: Login
    await loginPage.goto();
    await loginPage.loginAndWait(testEmail, testPassword);

    // Step 2: Agregar producto al carrito
    await page.goto('/products/test-product');
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByRole('status')).toContainText('Added to cart');

    // Step 3: Ir al checkout
    await page.goto('/checkout');
    await expect(checkoutPage.orderSummary).toBeVisible();

    // Step 4: Llenar dirección
    await checkoutPage.fillShippingAddress({
      street: '123 Test St',
      city: 'Test City',
      zip: '12345'
    });

    // Step 5: Completar pago (test card de Stripe)
    const stripe = page.frameLocator('iframe[name*="stripe"]').first();
    await stripe.getByLabel('Card number').fill('4242 4242 4242 4242');
    await stripe.getByLabel('Expiry').fill('12/30');
    await stripe.getByLabel('CVC').fill('123');

    // Step 6: Hacer el pedido
    await checkoutPage.placeOrder();

    // Step 7: Verificar estado final
    await expect(page).toHaveURL(/\/orders\/[a-z0-9-]+\/confirmation/);
    await expect(page.getByRole('heading', { name: /Order Confirmed/i })).toBeVisible();
    await expect(page.getByText(testEmail)).toBeVisible(); // confirmación al email correcto
  });

  test('should show error when payment is declined', async ({ page }) => {
    await loginPage.goto();
    await loginPage.loginAndWait(testEmail, testPassword);

    await page.goto('/checkout');
    
    // Stripe card que siempre declina
    const stripe = page.frameLocator('iframe[name*="stripe"]').first();
    await stripe.getByLabel('Card number').fill('4000 0000 0000 0002');
    await stripe.getByLabel('Expiry').fill('12/30');
    await stripe.getByLabel('CVC').fill('123');

    await page.getByRole('button', { name: 'Place order' }).click();

    await expect(page.getByRole('alert')).toContainText(/declined|payment failed/i);
    await expect(page).not.toHaveURL(/confirmation/); // no navega a confirmación
  });
});
```

---

## 📖 Helpers de Test Reutilizables

```typescript
// e2e/helpers/auth.ts
import { type BrowserContext, type Page } from '@playwright/test';
import { createTestUser } from './api';

// ✅ Autenticación vía storage state (más rápido que hacer login en cada test)
export async function loginAsUser(context: BrowserContext, page: Page): Promise<{ userId: string }> {
  const user = await createTestUser();
  
  // Hacer login una vez
  await page.goto('/login');
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Password').fill(user.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('/dashboard');
  
  // Guardar storage state para reusar
  await context.storageState({ path: `./e2e/.auth/${user.id}.json` });
  
  return { userId: user.id };
}

// En playwright.config.ts — autenticación compartida entre tests del mismo usuario
// projects: [{ name: 'authenticated', use: { storageState: './e2e/.auth/user.json' } }]
```

---

## 📖 Assertions Robustas

```typescript
// ✅ Assertions con timeout apropiado para operaciones async
await expect(page.getByRole('status')).toBeVisible({ timeout: 10_000 });
await expect(page).toHaveURL('/dashboard', { timeout: 15_000 });

// ✅ Assertions de accesibilidad integradas
await expect(page).toHaveAccessibility(); // escaneo axe integrado

// ✅ Tomar screenshot de comparación visual
await expect(page).toHaveScreenshot('checkout-form.png', {
  maxDiffPixelRatio: 0.01 // 1% de diferencia máxima
});

// ✅ Assertions de red — verificar que la API fue llamada correctamente
const orderRequest = page.waitForRequest(req =>
  req.url().includes('/api/v1/orders') && req.method() === 'POST'
);
await page.getByRole('button', { name: 'Place order' }).click();
const request = await orderRequest;
expect(JSON.parse(request.postData() ?? '{}')).toMatchObject({
  items: expect.arrayContaining([expect.objectContaining({ productId: expect.any(String) })])
});
```

---

## 📚 Referencias / References
- [Playwright Documentation](https://playwright.dev/docs/)
- [Page Object Model Pattern](https://playwright.dev/docs/pom)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
