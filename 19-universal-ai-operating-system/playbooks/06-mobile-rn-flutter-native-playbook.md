# Playbook — Mobile (React Native / Flutter / Swift / Kotlin)

## Instrucciones

1. Definir contrato API estable y versionado.
2. Manejar estados `loading/empty/error/success`.
3. Implementar auth segura (tokens/cookies según plataforma).
4. Tolerancia a red inestable y reintentos.

## Código base (referencia ejecutable)

```ts
export type ApiError = {
  code: string;
  message: string;
  requestId: string;
};
```

```dart
class ApiError {
  final String code;
  final String message;
  final String requestId;
  ApiError(this.code, this.message, this.requestId);
}
```

## Validación mínima

- RN/Expo: `npm test` + `npx tsc --noEmit`
- Flutter: `flutter test` + `flutter analyze`
- Native: suite mínima unit/UI por plataforma

## CI/CD mínimo

- Build por plataforma.
- Tests y lint.
- Distribución staging interna antes de prod.

## Runbook (crash spike en release móvil)

1. Pausar rollout.
2. Revisar crash-free sessions y stack traces.
3. Activar kill switch de feature nueva.
4. Publicar hotfix o rollback de versión.

## Checklist

- [ ] Estados UI completos.
- [ ] Manejo offline/retry.
- [ ] Trazabilidad de errores.
- [ ] Accesibilidad móvil básica.

## Rollback

1. Desactivar feature flags críticas.
2. Revertir release en store si aplica.
3. Comunicar versión mínima estable.
