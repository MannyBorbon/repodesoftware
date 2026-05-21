# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\github-workflow-backups\SKILL.md

---

---
name: github-workflow-backups
description: >-
  Runs safe Git and GitHub workflows: branch naming, small conventional commits,
  checkpoints before risky work, push cadence, PR descriptions, tags/releases,
  rollback, avoiding secrets, and recovery from conflicts. Use when the user says
  commit, push, pull, branch, PR, merge, rebase, tag, release, backup, or GitHub
  remote sync.
---

# GitHub y backups â€” procedimiento claro

## Objetivo

Que el trabajo **nunca** quede solo en una mÃ¡quina sin hitos recuperables y que el historial sea entendible por otro humano o por el propio usuario en 3 meses.

## Reglas de oro

1. **Commit pequeÃ±o y lÃ³gico**: un commit = una intenciÃ³n reversible (o fÃ¡cil de `revert`).
2. **Push frecuente** al remoto en ramas de trabajo; no acumular dÃ­as sin `git push`.
3. **Nunca** commitear secretos (`.env`, claves API, PEM). Usar `.env.example` y secretos en GitHub Secrets / entorno local ignorado.
4. **Antes de experimentos destructivos**: rama nueva o commit con mensaje explÃ­cito tipo `chore: checkpoint before prisma migration`.

## Ramas (por defecto)

| Tipo | PatrÃ³n ejemplo |
|------|------------------|
| Feature | `feat/descripcion-corta` |
| Fix | `fix/issue-descripcion` |
| Chore | `chore/actualizar-deps` |
| Hotfix | `hotfix/prod-descripcion` |

Integrar a `main` o `develop` segÃºn lo que ya use el repo; **no inventar** `develop` si el proyecto solo usa `main`.

## Mensajes de commit (Conventional Commits)

Formato: `tipo(alcance opcional): descripciÃ³n en imperativo`

Tipos: `feat`, `fix`, `docs`, `style` (formato), `refactor`, `test`, `chore`, `perf`, `ci`.

Cuerpo opcional: *quÃ©* y *por quÃ©*, no solo *cÃ³mo*.

Ejemplos buenos:

- `feat(cart): persist guest cart in cookie`
- `fix(auth): handle expired refresh token without loop`

## Flujo diario recomendado

1. `git status` â€” saber quÃ© hay staged.
2. `git pull --rebase` (si el equipo lo usa) **o** `git pull` merge segÃºn convenciÃ³n del repo.
3. Trabajar en commits atÃ³micos.
4. `git push -u origin rama` en primer push.
5. Abrir PR cuando la unidad estÃ© lista para revisiÃ³n (no â€œWIP eternoâ€ sin etiqueta).

## Antes de merge grande o rebase largo

- Confirmar working tree limpio o cambios guardados en commit/WIP branch.
- Opcional: `git tag backup/pre-merge-YYYYMMDD` solo si el usuario quiere marcadors locales (los tags suben con `--tags`).

## Pull Request â€” contenido mÃ­nimo

- **QuÃ©** cambia y **por quÃ©**.
- **CÃ³mo probar** (pasos numerados).
- **Riesgos** y **rollback** (quÃ© revertir o flag).
- Screenshots si UI.

## Conflictos

1. Leer ambos lados; no aceptar ciegamente â€œincomingâ€.
2. Preservar imports y tipos; correr build/typecheck del proyecto si existe.
3. Commit de resoluciÃ³n con mensaje `fix: resolve merge conflict in X`.

## Force-push

- **Solo** si el usuario lo pide explÃ­citamente y la rama es personal.
- **Nunca** force-push a `main` compartido.

## RecuperaciÃ³n

- `git reflog` para encontrar commits â€œperdidosâ€ tras reset.
- Si se borrÃ³ remoto por error: recuperar desde otro clon o PR cerrado.

## Checklist

- [ ] Sin secretos en diff.
- [ ] Commits con intenciÃ³n clara.
- [ ] Push hecho tras unidad Ãºtil.
- [ ] PR con test plan.
- [ ] Rama alineada a convenciÃ³n del repo.

## Hooks y CI (si el repo los tiene)

- No desactivar hooks (`--no-verify`) salvo peticiÃ³n explÃ­cita del usuario con conciencia del riesgo.
- Si el CI falla: leer log completo; fix mÃ­nimo; no mezclar refactors masivos con el fix.

## Trabajo largo en sesiÃ³n

Cada ~1â€“2 horas de cambio sustancial: commit + push en rama de feature para checkpoint remoto.

## Ramas compartidas

- Evitar commits directos a rama compartida de equipo; usar PR aunque sea pequeÃ±o si asÃ­ lo define el repo.

## DefiniciÃ³n de hecho (DoD) Git

- [ ] `git status` limpio o WIP intencional en rama correcta.
- [ ] Enlace al PR en la respuesta al usuario si se abriÃ³ uno.

## Referencia

Tabla de emergencias, `.gitignore`, releases: [reference.md](reference.md).

