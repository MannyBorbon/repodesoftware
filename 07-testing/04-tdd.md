# Test-Driven Development (TDD)

## 📌 Reglas para IA / AI Rules
- **Red → Green → Refactor** — escribe el test que falla PRIMERO, luego el código mínimo, luego mejora
- **El test define el contrato** — no cambies un test para que pase, cambia el código de producción
- **Avanza en pasos pequeños** — cada ciclo TDD debe durar minutos, no horas
- **TDD no es para todo** — para UI compleja y exploración inicial, puede ser contraproducente

---

## 📖 El Ciclo Red-Green-Refactor

```
1. RED 🔴
   Escribe un test que describe el comportamiento deseado.
   El test DEBE fallar (si pasa sin código, el test está mal).

2. GREEN 🟢
   Escribe el código MÍNIMO para que el test pase.
   No te preocupes por elegancia — solo haz que pase.
   Puedes hardcodear valores si es necesario.

3. REFACTOR ♻️
   Mejora el código sin cambiar el comportamiento.
   Los tests deben seguir pasando después de refactorizar.
   Ahora sí: extrae funciones, renombra variables, elimina duplicación.
```

---

## 📖 Ejemplo Completo: Desarrollar una Feature con TDD

```
Feature: Sistema de descuentos para órdenes

Reglas de negocio:
- Descuento del 10% para órdenes > $100
- Descuento del 20% para órdenes > $500
- Descuento del 5% para usuarios con más de 12 meses de membresía
- Los descuentos son acumulables (máximo 25% total)
```

### Ciclo 1 — Descuento por volumen básico

```typescript
// 1. RED 🔴 — Escribimos el test primero
describe('calculateVolumeDiscount', () => {
  it('should return 0 for orders under $100', () => {
    expect(calculateVolumeDiscount(99.99)).toBe(0);
  });
});
// $ npx vitest → FAIL: calculateVolumeDiscount is not defined

// 2. GREEN 🟢 — Código mínimo para que pase
function calculateVolumeDiscount(orderTotal: number): number {
  return 0;
}
// $ npx vitest → PASS ✅

// 3. REFACTOR — nada que mejorar aún, código es mínimo
```

### Ciclo 2 — Descuento del 10%

```typescript
// 1. RED 🔴
it('should return 10% discount for orders >= $100', () => {
  expect(calculateVolumeDiscount(100)).toBe(0.10);
  expect(calculateVolumeDiscount(150)).toBe(0.10);
  expect(calculateVolumeDiscount(499.99)).toBe(0.10);
});
// FAIL: Expected 0.10, Received 0

// 2. GREEN 🟢
function calculateVolumeDiscount(orderTotal: number): number {
  if (orderTotal >= 100) return 0.10;
  return 0;
}
// PASS ✅
```

### Ciclo 3 — Descuento del 20%

```typescript
// 1. RED 🔴
it('should return 20% discount for orders >= $500', () => {
  expect(calculateVolumeDiscount(500)).toBe(0.20);
  expect(calculateVolumeDiscount(1000)).toBe(0.20);
});
// FAIL: Expected 0.20, Received 0.10

// 2. GREEN 🟢
function calculateVolumeDiscount(orderTotal: number): number {
  if (orderTotal >= 500) return 0.20;
  if (orderTotal >= 100) return 0.10;
  return 0;
}
// PASS ✅

// 3. REFACTOR — los umbrales como constantes con nombre
const DISCOUNT_TIERS = [
  { minAmount: 500, rate: 0.20 },
  { minAmount: 100, rate: 0.10 },
] as const;

function calculateVolumeDiscount(orderTotal: number): number {
  const tier = DISCOUNT_TIERS.find(t => orderTotal >= t.minAmount);
  return tier?.rate ?? 0;
}
// PASS ✅ — mismo comportamiento, código más declarativo
```

### Ciclo 4 — Descuento por membresía

```typescript
// 1. RED 🔴
describe('calculateMembershipDiscount', () => {
  it('should return 5% for members with 12+ months', () => {
    const memberSince = new Date();
    memberSince.setMonth(memberSince.getMonth() - 13);
    expect(calculateMembershipDiscount(memberSince)).toBe(0.05);
  });

  it('should return 0 for members with less than 12 months', () => {
    const memberSince = new Date();
    memberSince.setMonth(memberSince.getMonth() - 6);
    expect(calculateMembershipDiscount(memberSince)).toBe(0);
  });
});
// FAIL: calculateMembershipDiscount is not defined

// 2. GREEN 🟢
function calculateMembershipDiscount(memberSince: Date): number {
  const monthsAsMember = differenceInMonths(new Date(), memberSince);
  return monthsAsMember >= 12 ? 0.05 : 0;
}
// PASS ✅
```

### Ciclo 5 — Descuentos acumulables con tope

```typescript
// 1. RED 🔴
describe('calculateTotalDiscount', () => {
  it('should combine volume and membership discounts', () => {
    const memberSince = subtractMonths(new Date(), 13);
    // 10% volumen + 5% membresía = 15%
    expect(calculateTotalDiscount(150, memberSince)).toBe(0.15);
  });

  it('should cap total discount at 25%', () => {
    const memberSince = subtractMonths(new Date(), 13);
    // 20% volumen + 5% membresía = 25% → no supera el tope
    expect(calculateTotalDiscount(600, memberSince)).toBe(0.25);
  });

  it('should not exceed 25% even theoretically', () => {
    const memberSince = subtractMonths(new Date(), 25);
    // incluso con reglas futuras que sumen más de 25%
    const discount = calculateTotalDiscount(1000, memberSince);
    expect(discount).toBeLessThanOrEqual(0.25);
  });
});

// 2. GREEN 🟢
const MAX_DISCOUNT = 0.25;

function calculateTotalDiscount(orderTotal: number, memberSince: Date): number {
  const volumeDiscount     = calculateVolumeDiscount(orderTotal);
  const membershipDiscount = calculateMembershipDiscount(memberSince);
  return Math.min(volumeDiscount + membershipDiscount, MAX_DISCOUNT);
}
// PASS ✅
```

---

## 📖 TDD con Outside-In (London School)

```
Diferencia entre las dos escuelas:
  Classic TDD (Detroit School): trabaja desde adentro hacia afuera
    → Empieza con las unidades más pequeñas
    → Poco uso de mocks
    → Emergencia del diseño desde los tests

  Outside-In TDD (London School): trabaja desde afuera hacia adentro
    → Empieza con el comportamiento del sistema completo
    → Mocks de las dependencias internas
    → El diseño emerge del comportamiento externo esperado
```

```typescript
// Outside-In: empezamos con el test de aceptación (nivel alto)
describe('Order Processing Acceptance Test', () => {
  it('should successfully process an order from creation to payment', async () => {
    // Arrange — todo el sistema real, no mocks
    const orderService = new OrderService(realOrderRepo, realPaymentGateway);
    
    // Act
    const result = await orderService.processOrder({
      userId: 'user_123',
      items: [{ productId: 'prod_1', quantity: 2, unitPrice: 10 }]
    });
    
    // Assert — comportamiento de negocio
    expect(result.status).toBe('paid');
    expect(result.total).toBe(20);
  });
});
// Este test guía el diseño de las capas internas
```

---

## 📖 Cuándo usar TDD

```
✅ TDD es efectivo cuando:
  - La lógica de negocio es compleja con muchos edge cases
  - El dominio está bien entendido
  - Las reglas son estables
  - Trabajas con APIs o integraciones con contrato claro

⚠️ TDD es difícil cuando:
  - Explorando un dominio nuevo (no sabes qué testear aún)
  - UI compleja (los tests de UI son frágiles)
  - Performance crítica (el diseño lo dicta la optimización)
  - Prototipos / spikes (código desechable)

🔑 Regla de oro: si el test es difícil de escribir,
   el código es probablemente difícil de usar.
   El dolor en el test es feedback del diseño.
```

---

## 📚 Referencias / References
- [Test Driven Development: By Example — Kent Beck](https://www.goodreads.com/book/show/387190.Test_Driven_Development)
- [Growing Object-Oriented Software, Guided by Tests — Freeman & Pryce](https://www.goodreads.com/book/show/4268826)
- [TDD — Martin Fowler](https://martinfowler.com/bliki/TestDrivenDevelopment.html)
