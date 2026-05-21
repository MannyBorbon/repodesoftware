# 08 — Live Errors & Fixes Registry / Registro vivo de errores y soluciones

> Objetivo: documentar cada error nuevo que no exista en el repositorio, con su causa raíz y fix confirmado, para que no se repita.

---

## Cuándo usar este archivo

Agregar una entrada cuando ocurra cualquiera de estos casos:

- Error no cubierto en `03-common-errors-fixes.md`.
- Error conocido pero con variante nueva (otro stack, versión o contexto).
- Incidente en producción con impacto real.
- Bug repetido que ya ocurrió antes y se quiere blindar.

---

## Flujo obligatorio por cada error nuevo

1. Registrar el error con evidencia real (mensaje, contexto, impacto).
2. Ejecutar análisis de causa raíz (5 Whys o equivalente breve).
3. Aplicar fix mínimo y verificable.
4. Confirmar verificación (build/test/manual reproducible).
5. Añadir prevención para evitar recurrencia.
6. Si el patrón se vuelve frecuente, migrarlo también a `03-common-errors-fixes.md`.

---

## Plantilla de entrada (copiar y pegar)

```md
### ERR-YYYYMMDD-### — [Título corto]

- Fecha:
- Proyecto:
- Entorno: (dev/staging/prod)
- Severidad: (Low/Medium/High/Critical)
- Área: (frontend/backend/db/devops/security/etc.)
- Stack: (React 18, Vite 5, Node 20, Prisma 5, etc.)

#### Síntoma
- Qué se observó exactamente.

#### Evidencia
- Error exacto:
- Archivo/ruta:
- Logs o stack trace relevante:

#### Causa raíz
- Explicación de 1-3 líneas (sin describir solo el síntoma).

#### Fix aplicado
- Cambio exacto realizado.
- Archivos tocados.

#### Verificación
- [ ] Build OK
- [ ] Tests relevantes OK
- [ ] Escenario manual reproducido OK
- [ ] No regresión evidente

#### Prevención
- Regla/checklist nueva o ajuste para evitar que vuelva a pasar.

#### Referencias cruzadas
- `03-common-errors-fixes.md` (si aplica)
- Runbook/incidente relacionado (si aplica)
```

---

## Ejemplo real (modelo)

### ERR-20260427-001 — Build falla por `window is not defined` en Next

- Fecha: 2026-04-27
- Proyecto: `bonifacios-website`
- Entorno: staging
- Severidad: Medium
- Área: frontend
- Stack: Next.js App Router + React 18 + TypeScript

#### Síntoma
- La build de Next falla durante SSR al renderizar un componente con GSAP.

#### Evidencia
- Error exacto: `ReferenceError: window is not defined`
- Archivo/ruta: `app/home/HeroMotion.tsx`
- Logs: aparece al ejecutar `next build`

#### Causa raíz
- Se estaba leyendo `window.matchMedia` fuera de un efecto cliente y sin `"use client"`.

#### Fix aplicado
- Se marcó el componente como cliente con `"use client"`.
- Se movió cualquier acceso a `window` dentro de `useEffect/useLayoutEffect`.

#### Verificación
- [x] Build OK
- [x] Tests relevantes OK
- [x] Escenario manual reproducido OK
- [x] No regresión evidente

#### Prevención
- Regla: cualquier componente con GSAP o APIs del browser se implementa como client component.
- Se añade check en revisión: “No usar `window/document` en SSR”.

#### Referencias cruzadas
- `03-common-errors-fixes.md`
- `03-web-development/17-gsap-advanced-web-animation-systems.md`

---

### ERR-20260501-001 — `sync-historico.php` cae por método faltante de MAPAS

- Fecha: 2026-05-01
- Proyecto: `bonifacios website`
- Entorno: prod (PC sincronizador Windows)
- Severidad: High
- Área: backend / integración SR
- Stack: PHP + SQL Server (ODBC 18) + API MySQL

#### Síntoma
- El proceso se detenía con fatal error y reinicio automático.

#### Evidencia
- Error exacto: `Fatal error: Uncaught Error: Call to undefined method ...::syncPosTableLiveFromSr()`
- Archivo/ruta: `C:\Sincronizador\softrestaurant-sync\sync-historico.php`
- Logs: crash en `run()` al llamar MAPAS.

#### Causa raíz
- El script en servidor tenía `run()` llamando `syncPosTableLiveFromSr()` pero el método no existía (versión incompleta/desalineada).

#### Fix aplicado
- Se reintrodujo el método en `sync-historico.php`.
- Se blindó `run()` con `method_exists` + `try/catch` no bloqueante para MAPAS.

#### Verificación
- [x] Build OK
- [ ] Tests relevantes OK
- [x] Escenario manual reproducido OK
- [x] No regresión evidente

#### Prevención
- No desplegar `sync-historico.php` parcial: validar `method_exists` y módulo MAPAS antes de producción.
- Mantener MAPAS como módulo no bloqueante para preservar ventas/asistencias/cortes.

#### Referencias cruzadas
- `03-common-errors-fixes.md`

---

### ERR-20260501-002 — ODBC18 `SQLSTATE[22018]` por conversión `varchar`→`int` (`BAR`)

- Fecha: 2026-05-01
- Proyecto: `bonifacios website`
- Entorno: prod
- Severidad: High
- Área: DB / SQL Server
- Stack: PHP PDO + SQL Server ODBC 18

#### Síntoma
- MAPAS fallaba al sincronizar estado de mesas.

#### Evidencia
- Error exacto: `SQLSTATE[22018] ... Error de conversión al convertir el valor varchar 'BAR' al tipo de datos int`
- Archivo/ruta: `sync-historico.php` / `sync-final.php` (consulta MAPAS previa)

#### Causa raíz
- JOIN/comparación entre `mesa` textual (ej. `BAR`) y columnas numéricas (`idmesa`) forzaba conversión implícita en SQL Server.

#### Fix aplicado
- Se eliminó dependencia de JOIN riesgoso para MAPAS.
- Se movió el mapeo `idmesa/idmesasistema` a PHP (lookup en memoria) y la fuente de ocupación quedó basada en cheques abiertos.

#### Verificación
- [x] Build OK
- [ ] Tests relevantes OK
- [x] Escenario manual reproducido OK
- [x] No regresión evidente

#### Prevención
- Evitar comparaciones mixtas int/varchar en SQL Server con ODBC18.
- Preferir normalización en PHP cuando `mesa` puede venir textual o codificada.

#### Referencias cruzadas
- `03-common-errors-fixes.md`

---

### ERR-20260501-003 — Falso ámbar y mesa no detectada por mapeo interno (`M2P4`→`20061`)

- Fecha: 2026-05-01
- Proyecto: `bonifacios website`
- Entorno: prod
- Severidad: Medium
- Área: lógica de negocio (estado de mesas)
- Stack: PHP sync + dashboard reservas

#### Síntoma
- Mesa activa aparecía verde o ámbar incorrecto; `pos_table_states` reportaba 0 ocupadas aun con cheque abierto.

#### Evidencia
- Logs: `debug mesa raw=M2P4 resolved=20061 ...` y `campo mesa sin mapeo al plano: 20061`
- Logs: `abiertos sin valor en campo mesa (folios): ...`

#### Causa raíz
- El lookup reemplazaba código útil (`M2P4`) por id interno no mapeable (`20061`).
- Además, coexistían filas abiertas viejas/actuales para una mesa y se priorizaba “estado más fuerte” en vez de la fila más reciente.

#### Fix aplicado
- Resolver mesa priorizando códigos canónicos del plano (no id interno numérico cuando el código SR es válido).
- Reglas: rojo = cheque abierto no impreso; ámbar = abierto impreso; verde = sin abierto.
- Selección del estado por mesa usando la fila abierta más reciente.
- Se añadió mapeo `B-11..B-18 -> TB1..TB8`.

#### Verificación
- [x] Build OK
- [ ] Tests relevantes OK
- [x] Escenario manual reproducido OK
- [x] No regresión evidente

#### Prevención
- Incluir logging de `raw/resolved/canonical` al introducir nuevas variantes de código de mesa.
- Definir prioridad por “fila abierta más reciente” para evitar falsos ámbar.

#### Referencias cruzadas
- `03-common-errors-fixes.md`

---

## Convenciones de IDs

- Formato: `ERR-YYYYMMDD-###`
- `###` incrementa dentro del mismo día (`001`, `002`, ...).
- No reutilizar IDs.

---

## Regla de mantenimiento semanal

- Revisar entradas nuevas de la semana.
- Promover patrones repetidos a:
  - `03-common-errors-fixes.md` (catálogo base), o
  - `18-operational-runbooks/` (si fue incidente operativo real).
- Eliminar duplicados y mantener una sola versión canónica del fix.
