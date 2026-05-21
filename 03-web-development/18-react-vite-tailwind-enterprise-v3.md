# React + Vite + Tailwind — Version 3 Enterprise

> Objetivo: extender la guía v2 con capacidades enterprise para operación real en equipos: i18n, observabilidad (Sentry/Datadog), feature flags, rollback por release y plantillas PRD/ADR del stack.
>
> Base: usar junto con `16-react-vite-tailwind-implementation-guide.md` (arquitectura y casos base) y `17-gsap-advanced-web-animation-systems.md` (motion avanzada).

---

## 1) Alcance enterprise

Esta v3 añade cinco bloques obligatorios:

1. Multilenguaje (`i18n`) con fallback, detección y versionado de copy.
2. Monitoreo de errores y performance con Sentry + Datadog RUM/APM.
3. Feature flags con rollout gradual y kill switch.
4. Estrategia de rollback por release con pasos ejecutables.
5. Plantillas PRD y ADR específicas para React + Vite + Tailwind.

---

## 2) i18n enterprise (multilenguaje)

### 2.1 Reglas no negociables

- No hardcodear copy en componentes.
- Usar claves semánticas (`auth.login.title`, no `title1`).
- Definir idioma por defecto (`es`) y fallback (`en` o `es`, según negocio).
- Mantener formato de fechas/números por locale con `Intl`.
- No mezclar traducción de UI con mensajes técnicos de logs.

### 2.2 Estructura sugerida

```txt
src/
  i18n/
    index.ts
    config.ts
    locales/
      es/
        common.json
        auth.json
      en/
        common.json
        auth.json
```

### 2.3 Snippet largo (react-i18next)

```ts
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import Backend from "i18next-http-backend";

const supportedLngs = ["es", "en"] as const;

i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    supportedLngs,
    fallbackLng: "es",
    defaultNS: "common",
    ns: ["common", "auth"],
    interpolation: { escapeValue: false },
    detection: {
      order: ["querystring", "localStorage", "navigator"],
      caches: ["localStorage"],
    },
    backend: {
      loadPath: "/locales/{{lng}}/{{ns}}.json",
    },
    returnEmptyString: false,
  });

export default i18n;
```

### 2.4 Checklist i18n

- [ ] 100% de copy visible traducible por clave.
- [ ] Fallback validado cuando falta clave.
- [ ] Selector de idioma persistente.
- [ ] Fechas/monedas por locale con `Intl`.
- [ ] QA de overflow de textos largos.

---

## 3) Monitoreo Sentry + Datadog

### 3.1 Objetivo operativo

- Detectar errores de frontend en minutos.
- Correlacionar errores con release, usuario anonimizado y sesión.
- Medir performance real (LCP/CLS/INP, JS errors, rutas críticas).

### 3.2 Sentry (frontend)

```ts
import * as Sentry from "@sentry/react";
import { BrowserTracing } from "@sentry/tracing";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  integrations: [new BrowserTracing()],
  tracesSampleRate: 0.2,
  environment: import.meta.env.MODE,
  release: import.meta.env.VITE_RELEASE_VERSION,
  beforeSend(event) {
    // Remover potenciales datos sensibles
    if (event.request?.headers) {
      delete event.request.headers.Authorization;
    }
    return event;
  },
});
```

### 3.3 Datadog RUM (frontend) + APM (backend)

```ts
import { datadogRum } from "@datadog/browser-rum";

datadogRum.init({
  applicationId: import.meta.env.VITE_DD_APP_ID,
  clientToken: import.meta.env.VITE_DD_CLIENT_TOKEN,
  site: "datadoghq.com",
  service: "bonifacios-web",
  env: import.meta.env.MODE,
  version: import.meta.env.VITE_RELEASE_VERSION,
  sessionSampleRate: 100,
  sessionReplaySampleRate: 10,
  trackResources: true,
  trackLongTasks: true,
  trackUserInteractions: true,
  defaultPrivacyLevel: "mask-user-input",
});
```

### 3.4 Eventos mínimos a instrumentar

- `checkout_started`
- `checkout_failed`
- `auth_login_failed`
- `api_timeout`
- `feature_flag_exposed` (flag key + variant)

### 3.5 Checklist observabilidad

- [ ] Sentry y Datadog separados por entorno (`dev/staging/prod`).
- [ ] `release` y `version` presentes en eventos.
- [ ] PII enmascarada (inputs, tokens, headers sensibles).
- [ ] Alertas básicas configuradas (error spike, caída de conversión).

---

## 4) Feature flags enterprise

### 4.1 Casos de uso

- Rollout progresivo de features de alto riesgo.
- A/B test controlado.
- Kill switch inmediato ante degradación.

### 4.2 Diseño de flags

- `key` estable (`checkout.new-flow`)
- `type` (`boolean`, `variant`)
- `owner` (equipo responsable)
- `expiresAt` (fecha de limpieza)
- `fallback` seguro

### 4.3 Snippet largo (proveedor simple + hook)

```ts
type FlagValue = boolean | "control" | "variantA" | "variantB";

type FlagDefinition = {
  key: string;
  defaultValue: FlagValue;
};

const FLAGS: Record<string, FlagDefinition> = {
  "checkout.new-flow": { key: "checkout.new-flow", defaultValue: false },
  "pricing.experiment": { key: "pricing.experiment", defaultValue: "control" },
};

export function getFlagValue(
  key: keyof typeof FLAGS,
  remoteFlags?: Record<string, FlagValue>
): FlagValue {
  return remoteFlags?.[key] ?? FLAGS[key].defaultValue;
}

export function isFlagEnabled(
  key: keyof typeof FLAGS,
  remoteFlags?: Record<string, FlagValue>
): boolean {
  return getFlagValue(key, remoteFlags) === true;
}
```

### 4.4 Reglas de operación

- Ningún flag crítico sin fallback seguro.
- No anidar flags sin justificación.
- Borrar flags expiradas después del rollout definitivo.
- Registrar exposición de flag en analytics/observabilidad.

---

## 5) Estrategia de rollback por release

### 5.1 Pre-release checklist

- [ ] Build, typecheck, tests y smoke test en verde.
- [ ] Feature flags de riesgo en modo OFF por defecto.
- [ ] Sentry/Datadog dashboards listos para monitoreo post-release.
- [ ] Tag de release generado (`vX.Y.Z`).
- [ ] Procedimiento de rollback ensayado.

### 5.2 Estrategia recomendada

1. **Canary release** (5-10% tráfico o entorno piloto).
2. Observación 15-30 min con métricas clave.
3. Si KPI cae o error rate sube: kill switch de flags.
4. Si persiste: rollback de versión (redeploy tag anterior).

### 5.3 Runbook de rollback (plantilla)

```txt
RUNBOOK ROLLBACK RELEASE
1) Detectar degradación (alerta Sentry/Datadog o soporte).
2) Confirmar scope: endpoint/ruta/feature afectada.
3) Activar kill switch de flags relacionadas.
4) Evaluar recuperación en 5-10 min.
5) Si no recupera: redeploy a tag estable anterior.
6) Ejecutar smoke tests críticos.
7) Comunicar estado y causa preliminar.
8) Abrir ADR o postmortem corto con acciones preventivas.
```

### 5.4 Métricas de salida de incidente

- Error rate vuelve a baseline.
- Conversión de flujo crítico normalizada.
- Latencia p95 dentro de umbral acordado.

---

## 6) Plantilla PRD específica (React + Vite + Tailwind)

```md
# PRD — [Nombre del feature]

## 1. Contexto y objetivo
- Problema de negocio:
- Objetivo medible:
- No-objetivos:

## 2. Usuarios y escenarios
- Usuario principal:
- JTBD:
- Escenarios críticos:

## 3. Requisitos funcionales
- RF-01:
- RF-02:
- RF-03:

## 4. Requisitos no funcionales
- Performance (LCP/INP objetivo):
- Accesibilidad (WCAG mínimo):
- Seguridad (validación, no secretos, sanitización):
- Observabilidad (eventos, dashboards, alertas):

## 5. i18n y contenido
- Idiomas soportados:
- Estrategia fallback:
- Responsables de traducción:

## 6. Feature flags y rollout
- Flag(s):
- Estrategia de exposición:
- Kill switch:

## 7. Métricas de éxito
- KPI principal:
- KPI secundarios:

## 8. Riesgos y mitigaciones
- Riesgo 1:
- Riesgo 2:

## 9. Plan de release y rollback
- Plan release:
- Condición de rollback:
- Pasos de rollback:
```

---

## 7) Plantilla ADR específica (stack)

```md
# ADR-XXX — [Decisión]

## Estado
Propuesto | Aprobado | Rechazado | Reemplazado

## Contexto
- Sistema: React + Vite + Tailwind
- Problema:
- Restricciones:

## Opciones evaluadas
1. Opción A
2. Opción B
3. Opción C

## Decisión
- Elegimos:
- Motivo:

## Consecuencias
- Positivas:
- Negativas:
- Trade-offs:

## Impacto técnico
- i18n:
- Observabilidad:
- Feature flags:
- Deploy/rollback:

## Plan de implementación
1.
2.
3.

## Plan de reversión
1.
2.

## Evidencia
- PR:
- Métricas:
- Fecha revisión:
```

---

## 8) Matriz rápida de operación enterprise

| Situación | Respuesta inmediata | Respuesta estructural |
|-----------|---------------------|------------------------|
| Spike de errores JS | revisar release en Sentry + kill switch | fix + test de regresión + ADR |
| Baja de conversión tras release | rollback canary / desactivar feature flag | revisión PRD supuestos + rediseño parcial |
| Error de traducción en producción | fallback locale + hotfix de diccionario | pipeline de validación de claves i18n |
| Degradación de INP/LCP | revert chunk pesado o script tercero | presupuesto de performance por release |

---

## 9) Definition of Done (Enterprise v3)

- [ ] i18n implementado y validado en al menos 2 idiomas.
- [ ] Sentry + Datadog activos con release tagging.
- [ ] Feature flags con fallback y plan de limpieza.
- [ ] Rollback strategy documentada y probada.
- [ ] PRD y ADR creados para el feature principal.
- [ ] Dashboards/alertas mínimas configuradas.
- [ ] Sin PII en logs/eventos.

---

## 10) Referencias internas

- `03-web-development/16-react-vite-tailwind-implementation-guide.md`
- `03-web-development/17-gsap-advanced-web-animation-systems.md`
- `05-security/`
- `07-testing/`
- `12-cloud/`
- `15-ai-operating-guide/08-live-errors-and-fixes-registry.md`
