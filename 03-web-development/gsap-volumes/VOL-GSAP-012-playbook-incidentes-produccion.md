# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-012-playbook-incidentes-produccion.md

---

# VOL-GSAP-012 â€” Playbook de incidentes GSAP en producciÃ³n

**Skills:** `observability-sre-production`, `errors-resilience-fullstack`, `frontend-ui-motion-2026`  
**Objetivo:** responder rÃ¡pido a incidentes de motion con mitigaciÃ³n y recuperaciÃ³n controlada.

## ClasificaciÃ³n de severidad

- **SEV-1:** bloquea navegaciÃ³n/conversiÃ³n.
- **SEV-2:** degradaciÃ³n fuerte de performance (jank severo).
- **SEV-3:** glitch visual sin impacto crÃ­tico.

## Runbook operativo (0-30 minutos)

1. Confirmar severidad y alcance (dispositivo/navegador/ruta).
2. Activar mitigaciÃ³n rÃ¡pida:
   - disable motion flag
   - fallback CSS bÃ¡sico
3. Validar KPI de recuperaciÃ³n (error rate, conversiÃ³n, INP/LCP).
4. Si persiste: rollback release.

## Snippet largo â€” kill switch de motion por flag

```ts
type MotionConfig = {
  enableAdvancedMotion: boolean;
};

export function shouldEnableMotion(config: MotionConfig): boolean {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return config.enableAdvancedMotion && !reduced;
}

export function applyEmergencyMotionMode() {
  document.documentElement.setAttribute("data-motion-mode", "reduced");
  // Hook global where app reads this and avoids GSAP heavy modules
  localStorage.setItem("motion_emergency_mode", "1");
}

export function clearEmergencyMotionMode() {
  document.documentElement.removeAttribute("data-motion-mode");
  localStorage.removeItem("motion_emergency_mode");
}
```

## ComunicaciÃ³n de incidente (plantilla)

```txt
INCIDENTE GSAP [SEV-X]
- Inicio:
- Alcance:
- SÃ­ntoma:
- MitigaciÃ³n aplicada:
- Estado actual:
- PrÃ³xima actualizaciÃ³n:
```

## Cierre y postmortem

- Documentar causa raÃ­z en 1 frase verificable.
- Adjuntar evidencia (capturas, logs, mÃ©tricas).
- Registrar fix en `08-live-errors-and-fixes-registry.md`.
- Definir acciÃ³n preventiva (test, monitor, guideline).

## Checklist de salida

- [ ] MitigaciÃ³n efectiva validada.
- [ ] Feature flags restablecidas de forma controlada.
- [ ] Postmortem corto publicado.
- [ ] Ãtem preventivo agregado al backlog.

