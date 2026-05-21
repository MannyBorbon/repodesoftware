# Reactive Programming / Programación Reactiva

## 📌 Reglas para IA / AI Rules
- Siempre desuscribirse (unsubscribe) de observables cuando el componente se destruye
- Usa operadores de RxJS en lugar de lógica imperativa compleja dentro de suscripciones
- Maneja siempre el error en las suscripciones — un observable sin error handler silencia fallos

---

## 📖 Concepto / Concept

La programación reactiva es un paradigma orientado a flujos de datos asíncronos y propagación de cambios. Todo es un stream: clicks, requests HTTP, valores que cambian en el tiempo.

```
Observable: productor de valores en el tiempo (stream)
Observer:   consumidor que reacciona a cada valor
Operators:  transformaciones de streams (map, filter, merge, etc.)
Subject:    observable y observer al mismo tiempo (para multicast)
```

---

## 📖 RxJS — Observables en JavaScript/TypeScript

### Creación de Observables
```typescript
import { Observable, of, from, interval, fromEvent } from 'rxjs';
import { map, filter, takeUntil, debounceTime, switchMap, catchError } from 'rxjs/operators';

// Observable simple
const numbers$ = of(1, 2, 3, 4, 5);

// Desde array
const users$ = from(fetchUsers());

// Intervalos de tiempo
const tick$ = interval(1000); // emite 0, 1, 2... cada segundo

// Eventos del DOM
const clicks$ = fromEvent(button, 'click');
```

### Operadores Fundamentales
```typescript
// map: transforma cada valor
const doubled$ = numbers$.pipe(
  map(n => n * 2)
); // 2, 4, 6, 8, 10

// filter: filtra valores
const evens$ = numbers$.pipe(
  filter(n => n % 2 === 0)
); // 2, 4

// switchMap: cancela el observable anterior cuando llega uno nuevo
// Ideal para autocomplete y búsquedas
const search$ = searchInput$.pipe(
  debounceTime(300),           // espera 300ms sin escribir
  filter(query => query.length >= 2), // mínimo 2 caracteres
  switchMap(query => searchAPI(query)), // cancela búsquedas previas
  catchError(err => {
    console.error('Search failed:', err);
    return of([]);
  })
);

// combineLatest: combina múltiples streams
import { combineLatest } from 'rxjs';

const dashboardData$ = combineLatest([
  userProfile$,
  userOrders$,
  notifications$
]).pipe(
  map(([profile, orders, notifications]) => ({
    profile,
    orders,
    notificationCount: notifications.length
  }))
);
```

### Gestión de Suscripciones (Memory Leaks)
```typescript
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

// ✅ Patrón takeUntil — en Angular/componentes
class UserComponent implements OnDestroy {
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    // El observable se cancela automáticamente cuando el componente se destruye
    userService.currentUser$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(user => {
      this.user = user;
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

// ✅ async pipe en Angular templates — gestiona suscripción automáticamente
// En template: {{ user$ | async }}
// No requiere suscripción manual ni unsubscribe
```

---

## 📖 Promesas vs Observables

| Característica | Promise | Observable |
|---------------|---------|------------|
| Valores | Un solo valor | Múltiples valores en el tiempo |
| Eager/Lazy | Eager (ejecuta inmediatamente) | Lazy (ejecuta al suscribirse) |
| Cancelable | ❌ No | ✅ Sí (unsubscribe) |
| Operadores | `.then()`, `.catch()` | 100+ operadores (RxJS) |
| Multicast | ❌ No | ✅ Con Subject |
| Mejor para | Request único | Streams, eventos, websockets |

---

## 📖 Patrones Reactivos Comunes

```typescript
// Autocomplete con debounce y cancelación
const autocomplete$ = input$.pipe(
  debounceTime(300),
  distinctUntilChanged(),
  switchMap(term => api.search(term).pipe(
    catchError(() => of([]))
  ))
);

// Polling con intervalo
const liveData$ = interval(5000).pipe(
  switchMap(() => api.getLatestData()),
  retry(3),
  shareReplay(1) // caché del último valor para nuevos suscriptores
);

// WebSocket con reconexión automática
const wsMessages$ = webSocket('wss://api.example.com').pipe(
  retryWhen(errors => errors.pipe(
    delayWhen(() => timer(3000)) // reconectar después de 3 segundos
  ))
);
```

---

## ❌ Anti-Patrones Reactivos

- 🔴 **Suscripciones sin unsubscribe** — memory leaks
- 🔴 **Lógica compleja dentro de `subscribe()`** — usa operadores en `pipe()`
- 🔴 **`subscribe` anidado** — usa `switchMap`, `mergeMap`, `concatMap`
- 🟠 **`Subject` público** — expón solo como `Observable` (`subject.asObservable()`)
- 🟠 **Sin manejo de errores en suscripciones** — silencia fallos
- 🟡 **Usar observables donde una promesa es suficiente** — over-engineering

---

## 📚 Referencias / References
- [RxJS Official Documentation](https://rxjs.dev/guide/overview)
- [Learn RxJS](https://www.learnrxjs.io/)
- [ReactiveX — The Reactive Extensions](http://reactivex.io/)
- [The Introduction to Reactive Programming — André Staltz (GitHub)](https://gist.github.com/staltz/868e7e9bc2a7b8c1f754)
