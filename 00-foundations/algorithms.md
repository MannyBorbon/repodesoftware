# Algorithms & Complexity / Algoritmos y Complejidad

## 📌 Reglas para IA / AI Rules
- **Big O describe el peor caso** — siempre razona sobre la complejidad antes de proponer un algoritmo
- **Elige el algoritmo correcto para el tamaño de datos** — O(n²) es aceptable para n<1000; O(n log n) es necesario para n>100K
- **La constante importa en la práctica** — O(n log n) con constante grande puede ser más lento que O(n²) con constante pequeña para n pequeño
- **Memoización transforma recursión exponencial en lineal** — identifica los subproblemas superpuestos

---

## 📖 Complejidad Temporal — Big O

```
O(1)       Constante     Hash lookup, array index access
O(log n)   Logarítmica   Binary search, BST operations (balanced)
O(n)       Lineal        Linear scan, traversal
O(n log n) Cuasilineal   Merge sort, heap sort, balanced BST build
O(n²)      Cuadrática    Bubble/insertion/selection sort, nested loops
O(2ⁿ)      Exponencial   Subsets, brute-force recursion
O(n!)      Factorial     Permutations, traveling salesman brute-force

Comparación para n = 1,000,000:
  O(1):       1 op
  O(log n):   ~20 ops
  O(n):       1,000,000 ops
  O(n log n): ~20,000,000 ops
  O(n²):      10^12 ops ← 3 años a 10^9 ops/seg
  O(2ⁿ):      imposible

Reglas prácticas:
  ≤ O(n log n):  Bueno para cualquier tamaño
  O(n²):         OK para n < 10,000
  O(2ⁿ):         Solo para n < 25
```

---

## 📖 Algoritmos de Búsqueda

```typescript
// Binary Search — O(log n) — requiere array ORDENADO
function binarySearch(arr: number[], target: number): number {
  let left = 0;
  let right = arr.length - 1;
  
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2); // evitar overflow
    
    if (arr[mid] === target) return mid;
    if (arr[mid] < target)  left = mid + 1;
    else                    right = mid - 1;
  }
  
  return -1; // no encontrado
}

// Búsqueda en array 2D ordenado — O(m + n)
function searchMatrix(matrix: number[][], target: number): boolean {
  let row = 0;
  let col = matrix[0].length - 1;
  
  while (row < matrix.length && col >= 0) {
    if (matrix[row][col] === target) return true;
    if (matrix[row][col] > target)  col--;
    else                            row++;
  }
  
  return false;
}

// Two Pointers — O(n) para problemas de array/string
function twoSum(nums: number[], target: number): [number, number] | null {
  // Requiere array ordenado
  let left = 0;
  let right = nums.length - 1;
  
  while (left < right) {
    const sum = nums[left] + nums[right];
    if (sum === target) return [left, right];
    if (sum < target)  left++;
    else               right--;
  }
  
  return null;
}

// Sliding Window — O(n) para subarrays/substrings
function maxSumSubarray(nums: number[], k: number): number {
  let windowSum = nums.slice(0, k).reduce((a, b) => a + b, 0);
  let maxSum = windowSum;
  
  for (let i = k; i < nums.length; i++) {
    windowSum += nums[i] - nums[i - k]; // Deslizar ventana
    maxSum = Math.max(maxSum, windowSum);
  }
  
  return maxSum;
}
```

---

## 📖 Algoritmos de Ordenamiento

```typescript
// Merge Sort — O(n log n) — estable, bueno para arrays grandes
function mergeSort(arr: number[]): number[] {
  if (arr.length <= 1) return arr;
  
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  
  return merge(left, right);
}

function merge(left: number[], right: number[]): number[] {
  const result: number[] = [];
  let i = 0, j = 0;
  
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) result.push(left[i++]);
    else                     result.push(right[j++]);
  }
  
  return [...result, ...left.slice(i), ...right.slice(j)];
}

// Quick Sort — O(n log n) promedio, O(n²) worst case — in-place, más rápido en práctica
function quickSort(arr: number[], low = 0, high = arr.length - 1): void {
  if (low >= high) return;
  
  const pivotIndex = partition(arr, low, high);
  quickSort(arr, low, pivotIndex - 1);
  quickSort(arr, pivotIndex + 1, high);
}

function partition(arr: number[], low: number, high: number): number {
  const pivot = arr[high];
  let i = low - 1;
  
  for (let j = low; j < high; j++) {
    if (arr[j] <= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]]; // swap
    }
  }
  
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
}

// Counting Sort — O(n + k) — para integers con rango pequeño k
function countingSort(arr: number[]): number[] {
  const max = Math.max(...arr);
  const count = new Array(max + 1).fill(0);
  
  for (const num of arr) count[num]++;
  
  const result: number[] = [];
  for (let i = 0; i <= max; i++) {
    while (count[i]-- > 0) result.push(i);
  }
  
  return result;
}
```

---

## 📖 Dynamic Programming — Memoización y Tabulación

```typescript
// Sin DP: Fibonacci exponencial O(2ⁿ)
function fibSlow(n: number): number {
  if (n <= 1) return n;
  return fibSlow(n - 1) + fibSlow(n - 2); // Recalcula los mismos subproblemas
}

// Con memoización (top-down): O(n)
function fib(n: number, memo = new Map<number, number>()): number {
  if (n <= 1) return n;
  if (memo.has(n)) return memo.get(n)!;
  
  const result = fib(n - 1, memo) + fib(n - 2, memo);
  memo.set(n, result);
  return result;
}

// Con tabulación (bottom-up): O(n) tiempo, O(1) espacio
function fibOptimal(n: number): number {
  if (n <= 1) return n;
  let prev = 0, curr = 1;
  for (let i = 2; i <= n; i++) {
    [prev, curr] = [curr, prev + curr];
  }
  return curr;
}

// Longest Common Subsequence (LCS) — clásico de DP 2D
function longestCommonSubsequence(text1: string, text2: string): number {
  const m = text1.length, n = text2.length;
  // dp[i][j] = LCS de text1[0..i-1] y text2[0..j-1]
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i - 1] === text2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  
  return dp[m][n];
}

// Knapsack 0/1 — DP clásico de optimización
function knapsack(weights: number[], values: number[], capacity: number): number {
  const n = weights.length;
  // dp[i][w] = valor máximo usando primeros i items con capacidad w
  const dp = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));
  
  for (let i = 1; i <= n; i++) {
    for (let w = 0; w <= capacity; w++) {
      dp[i][w] = dp[i - 1][w]; // No incluir item i
      
      if (weights[i - 1] <= w) {
        dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - weights[i - 1]] + values[i - 1]);
      }
    }
  }
  
  return dp[n][capacity];
}
```

---

## 📖 Grafos — BFS y DFS

```typescript
type Graph = Map<number, number[]>;

// BFS — O(V + E) — camino más corto en grafos no ponderados
function bfs(graph: Graph, start: number): number[] {
  const visited = new Set<number>();
  const queue: number[] = [start];
  const order: number[] = [];
  
  visited.add(start);
  
  while (queue.length > 0) {
    const node = queue.shift()!;
    order.push(node);
    
    for (const neighbor of graph.get(node) ?? []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }
  
  return order;
}

// Shortest path con BFS (no ponderado)
function shortestPath(graph: Graph, start: number, end: number): number[] | null {
  const visited = new Set<number>([start]);
  const queue: Array<{ node: number; path: number[] }> = [
    { node: start, path: [start] }
  ];
  
  while (queue.length > 0) {
    const { node, path } = queue.shift()!;
    
    if (node === end) return path;
    
    for (const neighbor of graph.get(node) ?? []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push({ node: neighbor, path: [...path, neighbor] });
      }
    }
  }
  
  return null; // No hay camino
}

// DFS — O(V + E) — detección de ciclos, topological sort
function dfs(graph: Graph, start: number, visited = new Set<number>()): number[] {
  if (visited.has(start)) return [];
  
  visited.add(start);
  const result = [start];
  
  for (const neighbor of graph.get(start) ?? []) {
    result.push(...dfs(graph, neighbor, visited));
  }
  
  return result;
}

// Dijkstra — O((V + E) log V) — camino más corto en grafos ponderados positivos
function dijkstra(graph: Map<number, Array<[number, number]>>, start: number): Map<number, number> {
  const distances = new Map<number, number>();
  const visited = new Set<number>();
  const pq: Array<[number, number]> = [[0, start]]; // [distancia, nodo]
  
  for (const node of graph.keys()) distances.set(node, Infinity);
  distances.set(start, 0);
  
  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]); // Min-heap simplificado (usar heap real en producción)
    const [dist, node] = pq.shift()!;
    
    if (visited.has(node)) continue;
    visited.add(node);
    
    for (const [neighbor, weight] of graph.get(node) ?? []) {
      const newDist = dist + weight;
      if (newDist < (distances.get(neighbor) ?? Infinity)) {
        distances.set(neighbor, newDist);
        pq.push([newDist, neighbor]);
      }
    }
  }
  
  return distances;
}
```

---

## 📚 Referencias / References
- [Introduction to Algorithms (CLRS) — Cormen et al.](https://mitpress.mit.edu/books/introduction-algorithms-third-edition)
- [Algorithm Design — Kleinberg & Tardos](https://www.cs.cornell.edu/home/kleinber/adp.html)
- [LeetCode — Practice](https://leetcode.com/)
- [Visualgo — Algorithm Visualizations](https://visualgo.net/)
- [Big-O Cheat Sheet](https://www.bigocheatsheet.com/)
