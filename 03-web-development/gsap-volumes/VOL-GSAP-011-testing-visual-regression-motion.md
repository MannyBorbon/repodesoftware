# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-011-testing-visual-regression-motion.md

---

# VOL-GSAP-011 â€” Testing visual regression para motion

**Skills:** `testing-qa-ci-comprehensive`, `frontend-ui-motion-2026`  
**Objetivo:** detectar regresiones visuales de motion con pruebas reproducibles en CI.

## Estrategia base

1. Congelar animaciÃ³n para snapshots determinÃ­sticos.
2. Validar estados clave (`before`, `mid`, `after`).
3. Ejecutar en viewport y navegador estables.

## Snippet largo â€” Playwright snapshot con freeze de motion

```ts
import { test, expect } from "@playwright/test";

test.describe("Hero motion visual regression", () => {
  test("hero stable visual snapshot", async ({ page }) => {
    await page.addInitScript(() => {
      // Disable transitions/animations for deterministic screenshot
      const style = document.createElement("style");
      style.innerHTML = `
        *, *::before, *::after {
          animation: none !important;
          transition: none !important;
          scroll-behavior: auto !important;
        }
      `;
      document.head.appendChild(style);
      localStorage.setItem("e2e_motion_mode", "freeze");
    });

    await page.goto("/landing");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForLoadState("networkidle");

    const hero = page.locator("[data-test='hero-section']");
    await expect(hero).toBeVisible();

    await expect(hero).toHaveScreenshot("hero-static.png", {
      animations: "disabled",
      maxDiffPixels: 120,
    });
  });
});
```

## Matriz de pruebas mÃ­nima

- Desktop 1440x900
- Mobile 390x844
- Modo reduce-motion on/off
- Ruta con pin/scrub crÃ­tico

## SeÃ±ales de flakiness

- Diferencias de fuente no embebida.
- Render asÃ­ncrono de imÃ¡genes sin placeholder estable.
- AnimaciÃ³n activa en captura.

## Checklist CI

- [ ] Fuente, locale y timezone controlados.
- [ ] Snapshot baseline versionado por rama principal.
- [ ] Umbral de diff documentado.
- [ ] Caso de motion crÃ­tico cubierto por test visual.

