# Git — Workflow y Mejores Prácticas

## 📌 Reglas para IA / AI Rules
- **Un commit = un cambio lógico** — no mezcles refactoring con features
- **Mensajes de commit en formato Conventional Commits** — el historial debe contar una historia
- **Nunca hagas force-push a main/master** — usa `--force-with-lease` en ramas personales
- **Revisa siempre el diff antes de commit** — `git diff --staged`

---

## 📖 Conventional Commits

```
Formato: <tipo>[alcance opcional]: <descripción>

Tipos:
  feat:     Nueva funcionalidad
  fix:      Corrección de bug
  docs:     Solo cambios de documentación
  style:    Cambios de formato (espacios, comas, etc. sin cambio de lógica)
  refactor: Ni nueva funcionalidad ni fix de bug
  perf:     Mejora de performance
  test:     Agregar o corregir tests
  build:    Cambios en el sistema de build o dependencias externas
  ci:       Cambios en archivos de CI/CD
  chore:    Otras tareas de mantenimiento
  revert:   Revertir un commit anterior

Ejemplos:
  feat(auth): add JWT refresh token rotation
  fix(orders): prevent double-charging on payment retry
  fix!: change user ID format from integer to UUID  ← ! = BREAKING CHANGE
  docs(api): update authentication endpoint examples
  perf(queries): add index on orders.user_id column
  test(payment): add unit tests for discount calculation
  chore(deps): update express from 4.18.0 to 4.19.0
```

---

## 📖 Branching Strategy — GitFlow simplificado

```
main          → código en producción. NUNCA push directo.
develop       → integración. PRs de feature branches van aquí.
feature/xxx   → una feature o bugfix. Vida corta (< 1 semana ideal).
hotfix/xxx    → fix urgente en producción. Merge a main Y develop.
release/x.x.x → estabilización antes de release.

Flujo de trabajo:
1. git checkout -b feature/TICKET-123-user-login
2. Implementar cambios con commits semánticos
3. git push origin feature/TICKET-123-user-login
4. Abrir PR → code review → CI pasa → merge a develop
5. Eliminar branch después del merge
```

---

## 📖 Comandos Esenciales

```bash
# Iniciar feature branch desde develop actualizado
git checkout develop
git pull origin develop
git checkout -b feature/TICKET-123-short-description

# Staging selectivo
git add -p                    # agrega cambios por hunk (interactivo)
git add src/users/            # agrega solo un directorio
git diff --staged             # revisa QUÉ vas a commitear

# Commit con mensaje completo
git commit -m "feat(auth): add email verification on signup

Sends a verification email when a new user registers.
The account is marked as unverified until the link is clicked.

Closes #123"

# Actualizar branch con los últimos cambios de develop (rebase > merge)
git fetch origin
git rebase origin/develop

# Arreglar el último commit (antes de push)
git commit --amend --no-edit  # agrega staged changes al último commit
git commit --amend -m "feat(auth): corrected message"

# Deshacer cambios
git restore <file>            # descarta cambios en working tree
git restore --staged <file>   # unstage (no descarta cambios)
git reset HEAD~1              # deshace el último commit (mantiene cambios)
git revert <commit>           # crea nuevo commit que revierte (seguro en main)

# Cherry-pick (portar un commit específico a otra rama)
git cherry-pick <commit-hash>

# Guardar trabajo en progreso temporalmente
git stash push -m "WIP: refactoring payment flow"
git stash pop

# Ver historial bonito
git log --oneline --graph --decorate --all
```

---

## 📖 Git Hooks (con Husky)

```json
// package.json
{
  "scripts": {
    "prepare": "husky"
  }
}
```

```bash
# .husky/pre-commit
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

# Lint y format solo en archivos staged
npx lint-staged
```

```json
// package.json — lint-staged config
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ],
    "*.{json,md,yml}": [
      "prettier --write"
    ]
  }
}
```

```bash
# .husky/commit-msg — valida formato Conventional Commits
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npx --no-install commitlint --edit "$1"
```

```js
// commitlint.config.js
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', [
      'feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert'
    ]],
    'subject-max-length': [2, 'always', 100],
  }
};
```

---

## 📖 .gitignore — Reglas Esenciales

```gitignore
# Dependencies
node_modules/
__pycache__/
*.pyc
.venv/
venv/

# Environment & secrets — NUNCA en git
.env
.env.local
.env.*.local
*.pem
*.key
secrets/

# Build output
dist/
build/
.next/
out/
*.egg-info/

# IDE
.idea/
.vscode/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*
yarn-debug.log*

# Test coverage
coverage/
.nyc_output/
htmlcov/
```

---

## 📚 Referencias / References
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Git Flight Rules](https://github.com/k88hudson/git-flight-rules)
- [Oh Shit, Git!](https://ohshitgit.com/)
- [Husky](https://typicode.github.io/husky/)
