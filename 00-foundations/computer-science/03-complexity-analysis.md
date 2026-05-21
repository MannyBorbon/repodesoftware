# Complexity Analysis / Análisis de Complejidad

## 📌 Reglas para IA / AI Rules
- Evalúa la complejidad O(n) de TODA solución no trivial antes de implementarla
- Si hay una solución con menor complejidad y legibilidad aceptable, úsala siempre
- Documenta la complejidad en comentarios para algoritmos no obvios

---

## 📖 Notación Big-O / Big-O Notation

### Orden de complejidades (de mejor a peor)
```
O(1)        → Constante       — ideal, independiente del tamaño
O(log n)    → Logarítmica     — excelente (binary search, operaciones en árboles balanceados)
O(n)        → Lineal          — buena para la mayoría de casos
O(n log n)  → Linearítmica    — aceptable (merge sort, heap sort)
O(n²)       → Cuadrática      — evitar para n > 10,000
O(n³)       → Cúbica          — evitar para n > 1,000
O(2^n)      → Exponencial     — solo con memoización, n muy pequeño
O(n!)       → Factorial       — solo para n < 15
```

### Reglas de simplificación
1. **Elimina constantes**: O(2n) → O(n), O(500) → O(1)
2. **Elimina términos no dominantes**: O(n² + n) → O(n²)
3. **Diferentes entradas = diferentes variables**: O(a + b), no O(2n)

---

## 📊 Complejidad por tipo de operación

### O(1) — Constante
```javascript
// Acceso a array por índice
const first = arr[0];

// Inserción en hash map
map.set('key', 'value');

// Push a stack
stack.push(item);
```

### O(log n) — Logarítmica
```javascript
// Binary search — divide el espacio de búsqueda a la mitad cada iteración
function binarySearch(arr, target) {
  let left = 0, right = arr.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    arr[mid] < target ? left = mid + 1 : right = mid - 1;
  }
  return -1;
}
```

### O(n) — Lineal
```javascript
// Un solo loop — visita cada elemento una vez
function findMax(arr) {
  let max = -Infinity;
  for (const num of arr) {    // O(n)
    if (num > max) max = num;
  }
  return max;
}
```

### O(n log n) — Linearítmica
```javascript
// Merge Sort — divide en mitades (log n), procesa cada mitad (n)
arr.sort((a, b) => a - b); // El sort nativo es O(n log n)
```

### O(n²) — Cuadrática
```javascript
// Loop anidado — doble iteración sobre los datos
function hasDuplicate(arr) {
  for (let i = 0; i < arr.length; i++) {       // O(n)
    for (let j = i + 1; j < arr.length; j++) { // O(n)
      if (arr[i] === arr[j]) return true;
    }
  }
  return false;
}

// Versión mejorada a O(n) con Set:
function hasDuplicateOptimal(arr) {
  const seen = new Set();
  for (const num of arr) {
    if (seen.has(num)) return true;
    seen.add(num);
  }
  return false;
}
```

---

## ✅ Guía de decisión por tamaño de n

| Tamaño de n | Complejidad aceptable | Ejemplo de operación |
|-------------|----------------------|---------------------|
| n ≤ 10 | O(n!), O(2^n) | Permutaciones, subconjuntos |
| n ≤ 20 | O(2^n) | Backtracking con n pequeño |
| n ≤ 100 | O(n³) | Multiplicación de matrices pequeñas |
| n ≤ 1,000 | O(n²) | Bubble sort acceptable |
| n ≤ 100,000 | O(n log n) | Merge sort, heap sort |
| n ≤ 1,000,000 | O(n) | Hash table, single pass |
| n > 1,000,000 | O(log n) o O(1) | Binary search, hash map |

---

## ❌ Anti-Patrones / Anti-Patterns

- 🔴 **Búsqueda lineal dentro de otro loop** → O(n²) evitable con Set/Map
- 🔴 **Recalcular resultados costosos en cada iteración** → memoizar o cachear
- 🟠 **Ordenar en cada llamada cuando solo se ordena una vez** → ordenar fuera del loop
- 🟠 **Usar `.includes()` o `.indexOf()` dentro de loops grandes** → convierte a Set primero
- 🟡 **Ignorar complejidad espacial** → el espacio también es un recurso limitado

---

## 📚 Referencias / References
- [Big-O Cheat Sheet](https://www.bigocheatsheet.com/)
- [MIT 6.006 — Introduction to Algorithms](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/)
- [Grokking Algorithms — Aditya Bhargava](https://www.manning.com/books/grokking-algorithms)
