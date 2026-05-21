# Algorithms / Algoritmos

## 📌 Reglas para IA / AI Rules
- Antes de implementar un algoritmo, evalúa su complejidad O(n)
- Prefiere algoritmos con menor complejidad cuando el dataset puede crecer
- Documenta la complejidad temporal y espacial de algoritmos no triviales
- Para búsqueda en listas ordenadas, usa siempre búsqueda binaria, no lineal

---

## 📖 Categorías Principales / Main Categories

### Sorting Algorithms / Algoritmos de Ordenamiento

| Algoritmo | Mejor caso | Caso promedio | Peor caso | Espacio | Estable |
|-----------|------------|---------------|-----------|---------|---------|
| Bubble Sort | O(n) | O(n²) | O(n²) | O(1) | ✅ |
| Selection Sort | O(n²) | O(n²) | O(n²) | O(1) | ❌ |
| Insertion Sort | O(n) | O(n²) | O(n²) | O(1) | ✅ |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) | O(n) | ✅ |
| Quick Sort | O(n log n) | O(n log n) | O(n²) | O(log n) | ❌ |
| Heap Sort | O(n log n) | O(n log n) | O(n log n) | O(1) | ❌ |
| Tim Sort | O(n) | O(n log n) | O(n log n) | O(n) | ✅ |

**Regla**: Para uso general, usa `Merge Sort` o el sort nativo del lenguaje (generalmente Tim Sort). Usa `Insertion Sort` solo para arrays pequeños (< 20 elementos).

### Searching Algorithms / Algoritmos de Búsqueda

| Algoritmo | Complejidad | Requisito | Uso |
|-----------|-------------|-----------|-----|
| Linear Search | O(n) | Ninguno | Arrays pequeños no ordenados |
| Binary Search | O(log n) | Array ordenado | Arrays grandes ordenados |
| BFS | O(V + E) | Grafo | Camino más corto en grafos no ponderados |
| DFS | O(V + E) | Grafo | Exploración de grafos, detección de ciclos |
| Dijkstra | O((V+E) log V) | Grafos ponderados sin pesos negativos | Camino más corto ponderado |
| A* | O(E log V) | Grafo con heurística | Pathfinding con heurística |

### Graph Algorithms / Algoritmos de Grafos

```
BFS (Breadth-First Search) — Búsqueda en amplitud
├── Uso: camino más corto en grafos no ponderados
├── Usa: Queue (FIFO)
└── Complejidad: O(V + E)

DFS (Depth-First Search) — Búsqueda en profundidad  
├── Uso: detección de ciclos, topological sort, componentes conectados
├── Usa: Stack (LIFO) o recursión
└── Complejidad: O(V + E)

Dijkstra
├── Uso: camino más corto con pesos positivos
├── Usa: Priority Queue (Min-Heap)
└── Complejidad: O((V+E) log V)

Bellman-Ford
├── Uso: camino más corto con pesos negativos
├── Detecta: ciclos negativos
└── Complejidad: O(V * E)
```

### Dynamic Programming / Programación Dinámica

**Cuándo usar DP**:
1. El problema tiene **subproblemas superpuestos** (los mismos cálculos se repiten)
2. Tiene **subestructura óptima** (la solución óptima contiene soluciones óptimas de subproblemas)

**Técnicas**:
- **Memoización** (Top-Down): recursión + caché de resultados
- **Tabulación** (Bottom-Up): llenar tabla iterativamente desde casos base

**Problemas clásicos**:
- Fibonacci, Knapsack 0/1, Longest Common Subsequence (LCS)
- Coin Change, Edit Distance, Matrix Chain Multiplication

### Divide and Conquer / Divide y Vencerás
- Divide el problema en subproblemas más pequeños
- Resuelve cada subproblema recursivamente
- Combina las soluciones
- Ejemplos: Merge Sort, Quick Sort, Binary Search, Strassen Matrix Multiplication

---

## ✅ Buenas Prácticas / Best Practices

1. **Elige el algoritmo correcto para el tamaño del dato**:
   - n < 100: cualquier algoritmo es aceptable
   - n < 10,000: O(n²) puede ser aceptable
   - n < 1,000,000: requiere O(n log n) o mejor
   - n > 1,000,000: requiere O(n) o O(log n)

2. **Mide antes de optimizar**: no asumas que hay un problema de performance sin medir primero

3. **Claridad sobre micro-optimización**: un algoritmo O(n²) claro es mejor que uno O(n log n) ilegible, si el dataset es pequeño y predecible

4. **Considera el espacio**: a veces un algoritmo más lento usa menos memoria, lo cual puede ser crucial

---

## ❌ Anti-Patrones / Anti-Patterns

- 🔴 **Usar búsqueda lineal en arrays grandes ordenados** — usa búsqueda binaria
- 🔴 **Recursión sin caso base** — causa stack overflow
- 🔴 **Recursión sin memoización en problemas con subproblemas superpuestos** — O(2^n) innecesario
- 🟠 **Ordenar un array para cada query** — ordena una vez, busca muchas veces
- 🟠 **Usar sort O(n²) en arrays grandes** — usa Merge Sort o el sort nativo

---

## 💡 Ejemplos / Examples

### Binary Search (JavaScript)
```javascript
function binarySearch(sortedArray, target) {
  let left = 0;
  let right = sortedArray.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    
    if (sortedArray[mid] === target) return mid;
    if (sortedArray[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  
  return -1; // No encontrado
}
```

### Memoización (JavaScript)
```javascript
function memoize(fn) {
  const cache = new Map();
  return function(...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

const fibonacci = memoize(function(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
});
```

### BFS (Python)
```python
from collections import deque

def bfs(graph: dict, start: str) -> list:
    visited = set()
    queue = deque([start])
    result = []
    
    while queue:
        node = queue.popleft()
        if node not in visited:
            visited.add(node)
            result.append(node)
            queue.extend(graph.get(node, []))
    
    return result
```

---

## 📚 Referencias / References

- [Visualgo — Visualización de algoritmos](https://visualgo.net/)
- [Big-O Cheat Sheet](https://www.bigocheatsheet.com/)
- [LeetCode — Práctica de algoritmos](https://leetcode.com/)
- [Introduction to Algorithms (CLRS)](https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/)
- [Algorithm Design Manual — Skiena](https://www.algorist.com/)
