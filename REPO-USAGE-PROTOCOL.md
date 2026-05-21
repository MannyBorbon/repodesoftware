# REPO USAGE PROTOCOL (Detallado)

> Protocolo operativo para que cualquier IA o desarrollador use este repositorio
> de forma consistente, auditable y sin ambiguedad.

---

## 1) Orden obligatorio de lectura (por sesion)

1. `AI-GLOBAL-RULES.md`
2. `DEVELOPMENT-USER-GUIDE.md`
3. `README.md` (este repositorio)
4. Carpeta tecnica aplicable (`03-web-development`, `05-security`, etc.)
5. `16-code-templates/` si la tarea encaja con un template
5b. `16-code-templates/alexandria/` (`INDEX.md` + `index.meta.yaml`) si ningún template `0X-*.md` encaja o hace falta descubrimiento por tags/situación
6. `checklists/` para verificacion final

Si existe conflicto entre documentos:
- Prioridad 1: `AI-GLOBAL-RULES.md`
- Prioridad 2: `DEVELOPMENT-USER-GUIDE.md`
- Prioridad 3: carpeta tecnica y templates

---

## 2) Modo de uso por tipo de tarea

### Bugfix
- Leer: `08-debugging/` + carpeta tecnica del bug + checklist relevante
- Entregar: causa raiz, evidencia, fix minimo, verificacion, prevencion

### Feature nuevo
- Leer: fase actual en `DEVELOPMENT-USER-GUIDE.md`
- Leer template en `16-code-templates/` si aplica
- Validar: seguridad + testing + integracion + despliegue

### Refactor
- Leer: `01-programming/best-practices`, `02-software-architecture`
- Definir limites: que no cambia funcionalmente
- Probar regresiones con `07-testing/`

### Proyecto nuevo
- Ejecutar fases 1-5 de `DEVELOPMENT-USER-GUIDE.md` antes de construir grande
- No saltar discovery/brief/arquitectura sin aviso de riesgo

---

## 3) Definicion de completitud (DoD global)

Una tarea solo se considera "terminada" si:

- [ ] Requisitos explicitos cubiertos
- [ ] Requisitos implicitos criticos cubiertos (seguridad, errores, edge cases)
- [ ] Sin secretos hardcodeados
- [ ] Inputs validados
- [ ] Errores manejados sin filtrar datos sensibles
- [ ] Integracion con callers verificada
- [ ] Checklist del dominio marcada
- [ ] Verificacion de ejecucion (test/build/manual) documentada

---

## 4) Politica anti-alucinacion

- No usar APIs no verificadas por docs o por uso existente en el repo
- No inventar rutas, variables de entorno, tablas o contratos
- Si falta referencia: declarar incertidumbre y preguntar 1 cosa critica

---

## 5) Politica de decisiones tecnicas

Toda decision no trivial debe registrar:

- Decision
- Razon
- Impacto
- Condicion de cambio futuro

Formato sugerido:

```md
DECISION: ...
RAZON: ...
IMPACTO: ...
NO CAMBIAR SIN: ...
```

---

## 6) Checklist de arranque automatico (resumen)

Cada inicio de proyecto/sesion:

- [ ] Confirmar acceso a `D:\repo de software\`
- [ ] Detectar stack real del proyecto
- [ ] Seleccionar secciones y templates relevantes
- [ ] Definir objetivo de la sesion y criterio de terminado
- [ ] Aplicar checklist de dominio al cierre

---

## 7) Recomendacion para modelos con poco contexto

No cargar todo el repo en una sola pasada.

Usar esta secuencia minima:
1) `AI-GLOBAL-RULES.md`
2) un archivo tecnico central del dominio
3) un template de `16-code-templates/`
4) un checklist de `checklists/`

Esto reduce errores por saturacion de contexto.



---

## 8) Canonical Skills Routing

- Use `15-ai-operating-guide/10-skills-migration-matrix.md` as the canonical routing table for migrated skills.
- Use `15-ai-operating-guide/skills-orchestration/README.md` for compendio orchestration navigation.
- Use `03-web-development/gsap-volumes/README.md` for GSAP-specific volumes.
- Prefer links to canonical docs; do not duplicate long blocks from `AI-GLOBAL-RULES.md`.

## 9) Conflict Priority (Canonical)

1. `AI-GLOBAL-RULES.md`
2. `REPO-USAGE-PROTOCOL.md`
3. Migration matrix + orchestration index
4. Domain section docs and migrated skill docs

