# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-014-cms-driven-motion-tokens.md

---

# VOL-GSAP-014 â€” CMS-driven motion tokens

**Skills:** `frontend-ui-motion-2026`, `technical-docs-api-openapi`  
**Objetivo:** controlar motion desde CMS/config sin editar cÃ³digo por cada ajuste de timing/easing.

## Motion tokens recomendados

- `duration.fast|base|slow`
- `easing.emphasized|standard|exit`
- `stagger.tight|base|loose`
- `distance.sm|md|lg`

## Modelo de datos (CMS)

```json
{
  "motionTheme": "brand-default",
  "tokens": {
    "duration": { "fast": 0.2, "base": 0.4, "slow": 0.7 },
    "easing": { "standard": "power2.out", "emphasized": "expo.out" },
    "stagger": { "base": 0.06 },
    "distance": { "md": 18 }
  },
  "flags": {
    "enableAdvancedMotion": true
  }
}
```

## Snippet largo â€” resolver tokens con fallback seguro

```ts
type MotionTokenConfig = {
  tokens?: {
    duration?: { fast?: number; base?: number; slow?: number };
    easing?: { standard?: string; emphasized?: string };
    stagger?: { base?: number };
    distance?: { md?: number };
  };
  flags?: { enableAdvancedMotion?: boolean };
};

const DEFAULT_MOTION = {
  duration: { fast: 0.2, base: 0.4, slow: 0.7 },
  easing: { standard: "power2.out", emphasized: "power3.out" },
  stagger: { base: 0.06 },
  distance: { md: 16 },
  flags: { enableAdvancedMotion: true },
};

export function resolveMotionTokens(remote?: MotionTokenConfig) {
  return {
    duration: { ...DEFAULT_MOTION.duration, ...(remote?.tokens?.duration ?? {}) },
    easing: { ...DEFAULT_MOTION.easing, ...(remote?.tokens?.easing ?? {}) },
    stagger: { ...DEFAULT_MOTION.stagger, ...(remote?.tokens?.stagger ?? {}) },
    distance: { ...DEFAULT_MOTION.distance, ...(remote?.tokens?.distance ?? {}) },
    flags: { ...DEFAULT_MOTION.flags, ...(remote?.flags ?? {}) },
  };
}
```

## Riesgos

- Token invÃ¡lido rompe experiencia visual.
- Editors sin lÃ­mites pueden introducir valores extremos.

## MitigaciÃ³n

- ValidaciÃ³n esquema (Zod/JSON schema) del payload CMS.
- Rango permitido (`duration <= 1.2`, `stagger <= 0.2`).
- Fallback automÃ¡tico a defaults.

## Checklist

- [ ] Config motion versionada.
- [ ] ValidaciÃ³n del payload activa.
- [ ] Kill switch global disponible.

