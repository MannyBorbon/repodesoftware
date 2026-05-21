# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-031-testing-e2e-playwright-flake.md

---

# VOL-031 â€” E2E Playwright y anti-flake

**Skills:** `testing-qa-ci-comprehensive`

## Objetivo

E2E Ãºtiles, no frÃ¡giles.

## Esperas

- `expect(locator).toBeVisible()` con timeout explÃ­cito.
- Evitar `waitForTimeout` fijo salvo Ãºltimo recurso documentado.

## Datos

- Factories con UUID; limpieza entre tests o base efÃ­mera.

## Auth

- `storageState` o login por API seed para no repetir UI 50 veces.

## Checklist

- [ ] Artefactos (trace, video) en CI al fallo.
- [ ] ParalelizaciÃ³n sin colisiones de email Ãºnico.

## Anti-patrones

- Depender de orden de ejecuciÃ³n entre archivos.

## Cruce

- Vol **030**, **032**.

