# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\compendio-maestro\volumenes\VOL-GSAP-015-qa-matrix-cross-browser.md

---

# VOL-GSAP-015 â€” QA matrix cross-browser para motion

**Skills:** `testing-qa-ci-comprehensive`, `frontend-ui-motion-2026`, `accessibility-wcag-engineering`  
**Objetivo:** validar motion crÃ­tica en matriz navegador/dispositivo sin sorpresas en producciÃ³n.

## Matriz mÃ­nima obligatoria

| Entorno | Navegador | Dispositivo |
|--------|-----------|-------------|
| Desktop | Chrome estable | Windows/macOS |
| Desktop | Safari | macOS |
| Desktop | Firefox | Windows/macOS |
| Mobile | Safari iOS | iPhone real |
| Mobile | Chrome Android | Android real |

## Casos a probar

- Entrada inicial de hero.
- SecciÃ³n pin/scrub.
- NavegaciÃ³n de ruta ida/vuelta.
- `prefers-reduced-motion` activado.
- Resize/rotate en mobile.

## Snippet largo â€” checklist ejecutable por caso

```txt
CASE: Scroll storytelling main section
1) Cargar pÃ¡gina en cold start.
2) Verificar inicio sin salto de layout.
3) Scroll continuo hasta final de secciÃ³n pin.
4) Confirmar que no se bloquea scroll/focus.
5) Navegar a otra ruta y volver.
6) Confirmar que no duplica animaciones.
7) Activar reduce motion y repetir pasos 1-4.
RESULTADO esperado:
- Sin glitches crÃ­ticos
- Sin regresiÃ³n de accesibilidad
- FPS razonable en dispositivos target
```

## Criterios de aceptaciÃ³n

- 0 bloqueos de navegaciÃ³n (SEV-1).
- 0 hydration warnings crÃ­ticos en Next.
- Sin incrementos severos de INP/LCP por motion.

## Checklist QA

- [ ] Evidencia (video/capturas) por plataforma.
- [ ] Bugs clasificados por severidad.
- [ ] AprobaciÃ³n final de QA y frontend owner.

