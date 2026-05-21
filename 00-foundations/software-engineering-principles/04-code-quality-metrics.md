# Code Quality Metrics / Métricas de Calidad de Código

## 📌 Reglas para IA / AI Rules
- La complejidad ciclomática > 10 en una función es señal de refactoring obligatorio
- Cobertura de tests < 70% en lógica de negocio crítica es inaceptable
- La deuda técnica debe documentarse — lo que no se mide no se gestiona

---

## 📖 Complejidad Ciclomática / Cyclomatic Complexity

```
Mide el número de caminos de ejecución linealmente independientes en el código.
Fórmula: CC = E - N + 2P
  E = edges (aristas del grafo de flujo)
  N = nodes (nodos)
  P = número de componentes conectados (típicamente 1)

Simplificado: CC = 1 + número de decisiones (if, else, for, while, case, &&, ||, ?)

Valores de referencia:
  1-5:   Código simple — excelente
  6-10:  Moderadamente complejo — aceptable
  11-20: Complejo — refactoring recomendado
  21+:   Muy complejo — refactoring OBLIGATORIO, propenso a bugs

Una función con CC=15 necesita 15 tests para cobertura completa de paths.
```

### Ejemplo — reduciendo complejidad
```typescript
// CC = 8 (demasiado alto para una función)
function calculateShipping(order: Order): number {
  let cost = 5;
  if (order.weight > 10) {
    cost += 10;
  }
  if (order.destination === 'international') {
    cost += 20;
    if (order.weight > 20) {
      cost += 15;
    }
  }
  if (order.isPriority) {
    cost *= 1.5;
  }
  if (order.user.isPremium) {
    cost *= 0.8;
  }
  return cost;
}

// Refactorizado — CC distribuido entre funciones pequeñas (CC = 2 cada una)
function calculateShipping(order: Order): number {
  const baseCost = getBaseCost(order.weight);
  const destinationSurcharge = getDestinationSurcharge(order);
  const prioritySurcharge = order.isPriority ? 1.5 : 1.0;
  const premiumDiscount = order.user.isPremium ? 0.8 : 1.0;
  
  return (baseCost + destinationSurcharge) * prioritySurcharge * premiumDiscount;
}

function getBaseCost(weight: number): number {
  return weight > 10 ? 15 : 5;
}

function getDestinationSurcharge(order: Order): number {
  if (order.destination !== 'international') return 0;
  return order.weight > 20 ? 35 : 20;
}
```

---

## 📖 Code Coverage / Cobertura de Tests

```
Statement coverage:  % de líneas ejecutadas por los tests
Branch coverage:     % de ramas (if/else) ejecutadas
Function coverage:   % de funciones llamadas
Line coverage:       % de líneas de código ejecutadas

Objetivos recomendados:
  Lógica de negocio crítica:   ≥ 90%
  Código general:              ≥ 70-80%
  Scripts de infraestructura:  ≥ 50%

Advertencia: 100% de cobertura NO garantiza ausencia de bugs.
  Los tests deben probar comportamientos, no solo ejecutar líneas.
```

---

## 📖 Cognitive Complexity / Complejidad Cognitiva

```
A diferencia de la ciclomática, mide qué tan difícil es ENTENDER el código.
Penaliza:
  - Anidamiento profundo
  - Rupturas de flujo (break, continue, goto)
  - Recursión
  - Secuencias de operadores lógicos mixtos

Herramientas: SonarQube, CodeClimate
Objetivo: < 15 por función
```

---

## 📖 Technical Debt / Deuda Técnica

```
Deuda técnica: costo de trabajo adicional causado por soluciones rápidas/incorrectas.

Tipos:
  Deliberada: "Lo hacemos rápido ahora y lo limpiamos después" (documentar el por qué)
  Inadvertida: código malo por desconocimiento
  Bit rot: código que se vuelve obsoleto con el tiempo

Indicadores de deuda alta:
  - Funciones largas (> 50 líneas)
  - Clases grandes (> 300 líneas)
  - Muchos TODOs y HACKs en el código
  - Tiempo de onboarding > 1 semana
  - Miedo a cambiar código existente
  - Tests que se deshabilitan "temporalmente"

Gestión:
  - Documenta la deuda con // DEBT: explicación
  - Prioriza con impacto de negocio × probabilidad de cambio
  - Dedica 20% del tiempo de sprint a pagar deuda técnica
```

---

## 📖 Code Smells / Malos Olores de Código

```
God Class / God Object:
  → Una clase que sabe demasiado o hace demasiado
  → Fix: dividir en clases con responsabilidades específicas

Long Method:
  → Funciones de más de 20-30 líneas
  → Fix: extraer sub-funciones con nombres descriptivos

Feature Envy:
  → Un método que usa más datos de otra clase que los de la propia
  → Fix: mover el método a la clase cuyos datos usa

Data Clumps:
  → Grupos de variables que siempre aparecen juntas
  → Fix: encapsularlas en un objeto/clase

Primitive Obsession:
  → Usar tipos primitivos donde debería haber objetos de dominio
  → Fix: crear value objects (Email, Money, PhoneNumber)

Shotgun Surgery:
  → Un cambio requiere modificar muchas clases distintas
  → Fix: consolidar la lógica relacionada

Divergent Change:
  → Una clase cambia por múltiples razones
  → Fix: SRP — una clase, una razón para cambiar

Dead Code:
  → Código que nunca se ejecuta
  → Fix: eliminar (Git lo tiene si se necesita después)
```

---

## 📖 Métricas adicionales / Additional Metrics

| Métrica | Descripción | Objetivo |
|---------|-------------|---------|
| **Lines of Code (LOC)** | Tamaño del codebase | Contexto, no objetivo |
| **Coupling** | Interdependencia entre módulos | Bajo (loose coupling) |
| **Cohesion** | Relación entre elementos de un módulo | Alto (high cohesion) |
| **LCOM** | Lack of Cohesion in Methods | < 0.5 |
| **Afferent Coupling (Ca)** | # de clases que dependen de este módulo | Bajo para módulos internos |
| **Efferent Coupling (Ce)** | # de módulos de los que depende esta clase | Bajo |
| **Instability (I)** | Ce/(Ca+Ce) | Módulos estables: bajo |

---

## 📚 Referencias / References
- [SonarQube — análisis de calidad de código](https://www.sonarqube.org/)
- [CodeClimate — métricas automáticas](https://codeclimate.com/)
- [Working Effectively with Legacy Code — Michael Feathers](https://www.amazon.com/Working-Effectively-Legacy-Michael-Feathers/dp/0131177052)
- [Refactoring: Improving the Design of Existing Code — Fowler](https://refactoring.com/)
