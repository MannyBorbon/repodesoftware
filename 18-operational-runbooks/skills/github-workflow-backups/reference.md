# Migrated from cursor skills

Source: C:\Users\Chef Manuel\.cursor\skills\github-workflow-backups\reference.md

---

# Git / GitHub â€” referencia

## Emergencias rÃ¡pidas

| SituaciÃ³n | AcciÃ³n |
|-----------|--------|
| Commit sin push y miedo a perder | `git branch backup/local-work` |
| Mal commit, no push | `git reset --soft HEAD~1` (reacomodar) |
| Mal commit, ya push | `git revert SHA` (preferido en compartido) |
| Archivo grande commiteado por error | parar push; usar `git rm --cached` + BFG/filter-repo segÃºn polÃ­tica del equipo |

## .gitignore mÃ­nimo sugerido (Node/web)

`.env`, `.env.local`, `node_modules/`, `.next/`, `dist/`, `build/`, logs, artefactos de IDE si el equipo lo acuerda.

## Releases

- Tag semver `v1.2.3` alineado a `package.json` si aplica.
- Notas de release: breaking changes primero.

## GitHub como backup

El remoto es backup **si** push es frecuente y ramas/PR conservan historia. Para datos no cÃ³digo (BD), backup separado fuera de Git.

## Archivos grandes y Git LFS

- No versionar binarios pesados sin LFS si el equipo lo usa; preferir releases/artefactos.

## Monorepo

- Commits por paquete afectado en mensaje (`feat(web):`, `fix(api):`) si hay convenciÃ³n turborepo/nx.

## Borrado de archivos sensibles del historial

- Requiere acuerdo de equipo y posible rotaciÃ³n de secretos; documentar en incident response; no hacer a la ligera.

## Enlace al compendio maestro

- [CATALOGO-COMPLETO.md](../compendio-maestro/CATALOGO-COMPLETO.md) â€” mapa global de skills
- [CHECKLISTS-UNIVERSALES.md](../compendio-maestro/CHECKLISTS-UNIVERSALES.md) â€” checklists Aâ€“P
- [GLOSARIO-TERMINOS.md](../compendio-maestro/GLOSARIO-TERMINOS.md) â€” glosario cruzado

