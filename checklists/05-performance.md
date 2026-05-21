# Checklist: Performance / Rendimiento

> Usar para features con requisitos de rendimiento o cuando el profiler indica un problema.

---

## ✅ Backend — Queries y Base de Datos

- [ ] No hay queries N+1 (verificado con logs de queries en desarrollo)
- [ ] Las queries de lista usan paginación (nunca `SELECT *` sin LIMIT en tablas grandes)
- [ ] Los campos seleccionados son solo los necesarios (no `SELECT *`)
- [ ] Los índices existen para las columnas usadas en WHERE, JOIN y ORDER BY
- [ ] Las queries lentas (> 100ms) fueron analizadas con `EXPLAIN ANALYZE`
- [ ] Las operaciones que pueden ir en paralelo usan `Promise.all` (no serie)
- [ ] Las transacciones de larga duración están identificadas y minimizadas

---

## ✅ Backend — Caching

- [ ] Los datos que se leen mucho y cambian poco están cacheados (Redis o in-process)
- [ ] El TTL del caché es apropiado para el nivel de frescura requerido
- [ ] La invalidación del caché ocurre al actualizar los datos
- [ ] El caché tiene una estrategia de fallback (graceful degradation si falla Redis)
- [ ] Los resultados de APIs externas lentas están cacheados

---

## ✅ Backend — Recursos

- [ ] El connection pool de BD está dimensionado correctamente (no demasiado grande ni pequeño)
- [ ] No hay memory leaks (event listeners sin removeListener, closures que retienen datos grandes)
- [ ] Los archivos/streams se cierran correctamente (usando try/finally o using)
- [ ] Las operaciones CPU-intensivas corren en worker threads (no bloquean el event loop)

---

## ✅ Frontend — Loading Performance

- [ ] LCP (Largest Contentful Paint) < 2.5 segundos en 3G simulado
- [ ] El JavaScript de terceros no bloquea el render (defer/async o carga lazy)
- [ ] Las fuentes web tienen `font-display: swap` o `optional`
- [ ] Las imágenes above-the-fold tienen `fetchpriority="high"`, el resto tienen `loading="lazy"`
- [ ] El Critical CSS está inline; el resto se carga de forma no bloqueante

---

## ✅ Frontend — Bundle

- [ ] El bundle total de JavaScript < 300 KB gzipped para el initial load
- [ ] Se usa code splitting para rutas y componentes grandes
- [ ] Las librerías se importan de forma tree-shakeable (no `import _ from 'lodash'`)
- [ ] Los chunks de vendors están separados del código de la app (mejor caching)
- [ ] Bundle analyzer fue revisado para imports inesperadamente grandes

---

## ✅ Frontend — Imágenes y Assets

- [ ] Las imágenes están en formato moderno (WebP, AVIF) con fallback
- [ ] Las imágenes tienen dimensiones `width` y `height` definidas (previene CLS)
- [ ] Los assets estáticos tienen cache headers de larga duración (`immutable`)
- [ ] El CDN está configurado para assets estáticos

---

## ✅ Frontend — Runtime Performance

- [ ] No hay cálculos bloqueantes en el main thread (> 50ms)
- [ ] Los re-renders de React son apropiados (sin re-renders innecesarios verificados con Profiler)
- [ ] Las listas largas usan virtualización (react-virtual, TanStack Virtual)
- [ ] Los event listeners costosos usan debounce/throttle
- [ ] Las animaciones usan CSS transforms (no width/height/top/left que causan layout)

---

## ✅ Red y Protocolo

- [ ] HTTP/2 está habilitado en el servidor
- [ ] La compresión gzip/brotli está habilitada para respuestas de texto
- [ ] Las requests precríticas usan `<link rel="preconnect">` y `<link rel="preload">`
- [ ] El tamaño de los payloads de API es apropiado (no over-fetching)

---

## ✅ Métricas de Referencia

```
Backend (targets por percentil):
  P50 latency: < 100ms
  P95 latency: < 300ms
  P99 latency: < 1000ms
  Error rate: < 0.1%

Frontend (Core Web Vitals — "Good"):
  LCP: < 2.5s
  INP: < 200ms
  CLS: < 0.1
  TTFB: < 800ms
  FCP: < 1.8s

Herramientas de medición:
  Backend: Grafana + Prometheus, Datadog
  Frontend: Lighthouse, WebPageTest, Chrome DevTools Performance
  Real users: Core Web Vitals en Google Search Console, Sentry Performance
```
