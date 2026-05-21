---
name: code-templates-library
description: Activar al elegir o aplicar plantillas FE/BE/FS, patrones atómicos, o buscar por situación antes de codificar.
---

# Biblioteca de plantillas (Alexandria)

## Cuándo usar esta skill

- Tarea ambigua entre varios patrones (auth, pago, formularios, webhooks, tablas, etc.).
- Necesitas el orden correcto de lectura sin duplicar manuales enterprise.

## Orden de lectura obligatorio

0. `16-code-templates/alexandria/AI-GUIDE-FOR-MODELS.md` (reglas de comportamiento del modelo)
0b. *(Opcional)* `16-code-templates/alexandria/AI-REASONING-ARCHITECT.md` — si la **tabla canónica** en `CONTRIBUTING.md` (disparadores) lo exige o zona gris; **después** del paso 0 y **antes** del `INDEX.md`
1. `16-code-templates/alexandria/INDEX.md`
2. `16-code-templates/alexandria/index.meta.yaml` (filtrar `tags` / `aliases`)
3. Capítulo `16-code-templates/alexandria/chapters/{id}-*.md` correspondiente
4. Plantilla `16-code-templates/*.md` si el capítulo o meta enlaza
5. Volúmenes design / gsap según `related` del capítulo

## Skills secundarias (según riesgo)

| Riesgo / tema | Skill |
|---------------|--------|
| UI + a11y | accessibility-wcag-engineering |
| BE API / webhooks | backend-api-solid |
| Seguridad / OWASP | security-owasp-hardening |
| Errores / contratos | errors-resilience-fullstack |
| Producción / SRE | observability-sre-production |
| Mobile / PWA | mobile-experience-patterns |

## Instalación en Cursor (local)

1. Copiar **solo** este archivo a `~/.cursor/skills/code-templates-library/SKILL.md`.
2. No copiar la carpeta `alexandria/` fuera del repo; abrir el workspace que incluya el repo de conocimiento o rutas absolutas en el prompt.

## Checklist rápido

- [ ] Guía IA + (si aplica) REASONING según **tabla canónica** (`CONTRIBUTING.md` ancla disparadores; README solo resumen)
- [ ] Índice + meta leídos
- [ ] DoD del capítulo enlazado
- [ ] Precedencia: reglas globales > enterprise > Alexandria
