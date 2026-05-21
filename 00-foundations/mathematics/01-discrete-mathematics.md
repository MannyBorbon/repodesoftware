# Discrete Mathematics / Matemáticas Discretas

## 📌 Reglas para IA / AI Rules
- La lógica booleana es la base de toda condición en código — domínala completamente
- Los grafos modelan relaciones entre entidades — úsalos cuando el problema involucre conexiones
- La combinatoria evita iterar cuando puedes calcular directamente

---

## 📖 Lógica Proposicional / Propositional Logic

### Operadores lógicos y sus tablas de verdad
```
AND (∧): true solo si AMBOS son true
OR  (∨): true si AL MENOS UNO es true
NOT (¬): invierte el valor
XOR (⊕): true si EXACTAMENTE UNO es true
IMPLIES (→): A → B = ¬A ∨ B (falso solo si A=true y B=false)

Leyes de De Morgan:
  ¬(A ∧ B) = ¬A ∨ ¬B
  ¬(A ∨ B) = ¬A ∧ ¬B

En código:
  !(a && b) === !a || !b
  !(a || b) === !a && !b
```

### Short-circuit Evaluation (Evaluación cortocircuito)
```javascript
// AND: si el primero es false, el segundo NO se evalúa
const result = user && user.getProfile(); // seguro si user es null

// OR: si el primero es true, el segundo NO se evalúa
const name = user?.name || 'Anonymous'; // valor por defecto

// Nullish coalescing (??): solo cortocircuita si es null/undefined, no para falsy
const count = value ?? 0; // 0 solo si value es null/undefined, no si es 0
```

---

## 📖 Teoría de Conjuntos / Set Theory

```
Unión (A ∪ B):         todos los elementos de A o B (sin duplicados)
Intersección (A ∩ B):  elementos que están en A Y en B
Diferencia (A - B):    elementos de A que NO están en B
Complemento (¬A):      elementos que NO están en A (del universo)
Subconjunto (A ⊆ B):   todos los elementos de A están en B

// Implementación en JavaScript/TypeScript
const a = new Set([1, 2, 3, 4]);
const b = new Set([3, 4, 5, 6]);

const union        = new Set([...a, ...b]);          // {1,2,3,4,5,6}
const intersection = new Set([...a].filter(x => b.has(x)));  // {3,4}
const difference   = new Set([...a].filter(x => !b.has(x))); // {1,2}
```

---

## 📖 Grafos / Graph Theory

```
G = (V, E) donde V = vértices (nodos), E = aristas (edges)

Grafos no dirigidos: aristas sin dirección (amistades en red social)
Grafos dirigidos (Digraph): aristas con dirección (seguir en Twitter)
Grafos ponderados: aristas con peso (distancia entre ciudades)
DAG (Directed Acyclic Graph): sin ciclos → topological sort posible

Propiedades importantes:
  Grado de un nodo: número de aristas que tiene
  Camino: secuencia de nodos conectados
  Ciclo: camino que empieza y termina en el mismo nodo
  Componente conectado: grupo de nodos todos alcanzables entre sí
  Árbol: grafo acíclico conectado con n nodos y n-1 aristas
```

### Aplicaciones de grafos en software
```
Dependency graphs      → npm, Maven, Docker layers
State machines         → frontend routing, game states
Database relationships → entidades y sus relaciones
Network topology       → infraestructura de servidores
Social graphs          → amigos, seguidores, recomendaciones
```

---

## 📖 Combinatoria / Combinatorics

```
Permutaciones: orden importa
  P(n, r) = n! / (n-r)!   → # de formas de ordenar r elementos de n

Combinaciones: orden NO importa
  C(n, r) = n! / (r! * (n-r)!)   → # de subconjuntos de tamaño r de n

Principio de Pigeonhole:
  Si n+1 elementos se distribuyen en n cajones,
  al menos un cajón tiene 2+ elementos.
  Aplicación: si hasheas más de n elementos en una tabla de n slots, habrá colisiones.
```

---

## 📖 Relaciones de Recurrencia / Recurrence Relations

```
Fibonacci: T(n) = T(n-1) + T(n-2), T(0)=0, T(1)=1
Divide & Conquer (Merge Sort): T(n) = 2T(n/2) + O(n) → O(n log n)
Binary Search: T(n) = T(n/2) + O(1) → O(log n)
```

---

## ❌ Anti-Patrones / Anti-Patterns

- 🔴 **Confundir `=` (asignación) con `==` (igualdad)** en lenguajes como C/Java/JS
- 🔴 **No usar De Morgan para simplificar condiciones negadas complejas**
- 🟠 **Usar array donde un Set/Hash sería O(1)** para pertenencia
- 🟡 **Calcular factorial completo para combinatoria** — puede causar overflow; usa fórmulas iterativas

---

## 📚 Referencias / References
- [Discrete Mathematics and Its Applications — Rosen](https://www.mheducation.com/highered/product/discrete-mathematics-its-applications-rosen/M9781259676512.html)
- [Mathematics for Computer Science — MIT OpenCourseWare](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/)
