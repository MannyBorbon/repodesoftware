# Data Structures / Estructuras de Datos

## 📌 Reglas para IA / AI Rules
- **Elige la estructura correcta para el caso de uso** — un hash map es O(1) para lookup, un array es mejor para acceso por índice
- **Conoce las complejidades** — antes de proponer código, razona sobre tiempo y espacio
- **Las listas enlazadas rara vez son la respuesta en lenguajes modernos** — los arrays contiguos en memoria tienen mejor cache performance
- **Un heap (priority queue) para top-K elementos** — más eficiente que ordenar todo cada vez

---

## 📖 Complejidades por Estructura

```
Estructura         Acceso   Búsqueda  Inserción  Eliminación  Espacio
─────────────────────────────────────────────────────────────────────
Array              O(1)     O(n)      O(n)       O(n)         O(n)
Dynamic Array      O(1)     O(n)      O(1)*      O(n)         O(n)  * amortizado
Linked List        O(n)     O(n)      O(1)       O(1)         O(n)
Hash Map           O(1)     O(1)*     O(1)*      O(1)*        O(n)  * promedio
Binary Search Tree O(log n) O(log n)  O(log n)   O(log n)     O(n)  balanced
Heap (Min/Max)     O(1)     O(n)      O(log n)   O(log n)     O(n)  (solo top)
Stack              O(n)     O(n)      O(1)       O(1)         O(n)
Queue              O(n)     O(n)      O(1)       O(1)         O(n)
Trie               -        O(m)      O(m)       O(m)         O(n*m) m=key length

Cuándo usar cada una:
  Array:          Acceso aleatorio, datos ordenados, cache-friendly
  Hash Map:       Lookup rápido por key, frecuencia de elementos, memoización
  Linked List:    Inserción/eliminación frecuente en el medio (raro en práctica)
  Stack:          DFS, parsing de expresiones, undo/redo
  Queue:          BFS, procesamiento FIFO, rate limiting
  Heap:           Top-K elementos, scheduling por prioridad, Dijkstra
  Trie:           Autocompletado, validación de prefijos, IP routing
  BST (balanced): Rango de queries, datos ordenados con inserciones
```

---

## 📖 Hash Map — Implementación y Patrones

```typescript
// Patrones comunes con Map en JavaScript/TypeScript

// 1. Frecuencia de elementos
function characterFrequency(s: string): Map<string, number> {
  const freq = new Map<string, number>();
  for (const char of s) {
    freq.set(char, (freq.get(char) ?? 0) + 1);
  }
  return freq;
}

// 2. Two Sum con hash map — O(n)
function twoSum(nums: number[], target: number): [number, number] | null {
  const seen = new Map<number, number>(); // valor → índice
  
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement)!, i];
    }
    seen.set(nums[i], i);
  }
  
  return null;
}

// 3. Agrupar anagramas
function groupAnagrams(strs: string[]): string[][] {
  const map = new Map<string, string[]>();
  
  for (const str of strs) {
    const key = str.split('').sort().join(''); // "eat" → "aet"
    const group = map.get(key) ?? [];
    group.push(str);
    map.set(key, group);
  }
  
  return Array.from(map.values());
}

// 4. LRU Cache — O(1) get y put
class LRUCache {
  private readonly capacity: number;
  private readonly cache: Map<number, number>;
  
  constructor(capacity: number) {
    this.capacity = capacity;
    this.cache = new Map(); // Map mantiene orden de inserción
  }
  
  get(key: number): number {
    if (!this.cache.has(key)) return -1;
    
    // Mover al final (más recientemente usado)
    const value = this.cache.get(key)!;
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }
  
  put(key: number, value: number): void {
    if (this.cache.has(key)) this.cache.delete(key);
    else if (this.cache.size >= this.capacity) {
      // Eliminar el primero (menos recientemente usado)
      this.cache.delete(this.cache.keys().next().value);
    }
    this.cache.set(key, value);
  }
}
```

---

## 📖 Stack y Queue

```typescript
// Stack — LIFO (Last In, First Out)
class Stack<T> {
  private items: T[] = [];
  
  push(item: T): void { this.items.push(item); }
  pop(): T | undefined { return this.items.pop(); }
  peek(): T | undefined { return this.items[this.items.length - 1]; }
  isEmpty(): boolean { return this.items.length === 0; }
  size(): number { return this.items.length; }
}

// Aplicación: verificar paréntesis balanceados
function isBalanced(s: string): boolean {
  const stack = new Stack<string>();
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  
  for (const char of s) {
    if ('([{'.includes(char)) {
      stack.push(char);
    } else if (')]}'.includes(char)) {
      if (stack.isEmpty() || stack.peek() !== pairs[char]) return false;
      stack.pop();
    }
  }
  
  return stack.isEmpty();
}

// Aplicación: evaluar expresión postfix
function evalPostfix(tokens: string[]): number {
  const stack = new Stack<number>();
  const ops: Record<string, (a: number, b: number) => number> = {
    '+': (a, b) => a + b,
    '-': (a, b) => a - b,
    '*': (a, b) => a * b,
    '/': (a, b) => Math.trunc(a / b),
  };
  
  for (const token of tokens) {
    if (token in ops) {
      const b = stack.pop()!;
      const a = stack.pop()!;
      stack.push(ops[token](a, b));
    } else {
      stack.push(parseInt(token));
    }
  }
  
  return stack.peek()!;
}

// Queue — FIFO (First In, First Out) con amortized O(1)
class Queue<T> {
  private inbox: T[] = [];
  private outbox: T[] = [];
  
  enqueue(item: T): void { this.inbox.push(item); }
  
  dequeue(): T | undefined {
    if (this.outbox.length === 0) {
      // Transferir inbox a outbox (invertido)
      while (this.inbox.length > 0) {
        this.outbox.push(this.inbox.pop()!);
      }
    }
    return this.outbox.pop();
  }
  
  isEmpty(): boolean { return this.inbox.length === 0 && this.outbox.length === 0; }
  size(): number { return this.inbox.length + this.outbox.length; }
}
```

---

## 📖 Heap (Priority Queue)

```typescript
// Min-Heap — el elemento más pequeño siempre está en la cima
class MinHeap {
  private heap: number[] = [];
  
  insert(val: number): void {
    this.heap.push(val);
    this.bubbleUp(this.heap.length - 1);
  }
  
  extractMin(): number | undefined {
    if (this.heap.length === 0) return undefined;
    if (this.heap.length === 1) return this.heap.pop();
    
    const min = this.heap[0];
    this.heap[0] = this.heap.pop()!;
    this.sinkDown(0);
    return min;
  }
  
  peek(): number | undefined { return this.heap[0]; }
  size(): number { return this.heap.length; }
  
  private bubbleUp(i: number): void {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent] <= this.heap[i]) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }
  
  private sinkDown(i: number): void {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      
      if (left < n && this.heap[left] < this.heap[smallest]) smallest = left;
      if (right < n && this.heap[right] < this.heap[smallest]) smallest = right;
      
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }
}

// Aplicación: Top-K elementos más frecuentes
function topKFrequent(nums: number[], k: number): number[] {
  // Frecuencia con Map
  const freq = new Map<number, number>();
  for (const n of nums) freq.set(n, (freq.get(n) ?? 0) + 1);
  
  // Max heap por frecuencia — en JS usamos array con sort (O(n log n))
  // Para producción usar una biblioteca de heap real
  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([num]) => num);
}

// Merge K sorted arrays con min heap — O(N log K) donde N=total, K=arrays
function mergeKSortedArrays(arrays: number[][]): number[] {
  type HeapItem = { val: number; arrayIdx: number; itemIdx: number };
  const heap: HeapItem[] = [];
  
  // Insertar el primer elemento de cada array
  for (let i = 0; i < arrays.length; i++) {
    if (arrays[i].length > 0) {
      heap.push({ val: arrays[i][0], arrayIdx: i, itemIdx: 0 });
    }
  }
  heap.sort((a, b) => a.val - b.val); // Inicializar heap
  
  const result: number[] = [];
  
  while (heap.length > 0) {
    const { val, arrayIdx, itemIdx } = heap.shift()!;
    result.push(val);
    
    const nextIdx = itemIdx + 1;
    if (nextIdx < arrays[arrayIdx].length) {
      // Insertar siguiente elemento del mismo array
      const next = { val: arrays[arrayIdx][nextIdx], arrayIdx, itemIdx: nextIdx };
      // Insertar en posición correcta (binary search)
      let pos = heap.length;
      for (let i = 0; i < heap.length; i++) {
        if (heap[i].val >= next.val) { pos = i; break; }
      }
      heap.splice(pos, 0, next);
    }
  }
  
  return result;
}
```

---

## 📖 Trie — Autocompletado y Búsqueda de Prefijos

```typescript
class TrieNode {
  children: Map<string, TrieNode> = new Map();
  isEndOfWord = false;
}

class Trie {
  private root = new TrieNode();
  
  insert(word: string): void {
    let node = this.root;
    for (const char of word) {
      if (!node.children.has(char)) {
        node.children.set(char, new TrieNode());
      }
      node = node.children.get(char)!;
    }
    node.isEndOfWord = true;
  }
  
  search(word: string): boolean {
    const node = this.traverse(word);
    return node?.isEndOfWord ?? false;
  }
  
  startsWith(prefix: string): boolean {
    return this.traverse(prefix) !== null;
  }
  
  autocomplete(prefix: string): string[] {
    const node = this.traverse(prefix);
    if (!node) return [];
    
    const results: string[] = [];
    this.dfs(node, prefix, results);
    return results;
  }
  
  private traverse(str: string): TrieNode | null {
    let node = this.root;
    for (const char of str) {
      if (!node.children.has(char)) return null;
      node = node.children.get(char)!;
    }
    return node;
  }
  
  private dfs(node: TrieNode, current: string, results: string[]): void {
    if (node.isEndOfWord) results.push(current);
    for (const [char, child] of node.children) {
      this.dfs(child, current + char, results);
    }
  }
}

// Uso
const trie = new Trie();
['apple', 'app', 'application', 'apply', 'banana'].forEach(w => trie.insert(w));

trie.search('apple')        // true
trie.startsWith('app')      // true
trie.autocomplete('app')    // ['app', 'apple', 'application', 'apply']
```

---

## 📖 Union-Find (Disjoint Set Union)

```typescript
// Para: detectar ciclos, componentes conectados, Kruskal MST
class UnionFind {
  private parent: number[];
  private rank: number[];
  
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i); // Cada nodo es su propio padre
    this.rank = new Array(n).fill(0);
  }
  
  find(x: number): number {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]); // Path compression
    }
    return this.parent[x];
  }
  
  union(x: number, y: number): boolean {
    const rootX = this.find(x);
    const rootY = this.find(y);
    
    if (rootX === rootY) return false; // Ya están conectados
    
    // Union by rank
    if (this.rank[rootX] < this.rank[rootY]) {
      this.parent[rootX] = rootY;
    } else if (this.rank[rootX] > this.rank[rootY]) {
      this.parent[rootY] = rootX;
    } else {
      this.parent[rootY] = rootX;
      this.rank[rootX]++;
    }
    
    return true;
  }
  
  connected(x: number, y: number): boolean {
    return this.find(x) === this.find(y);
  }
}

// Detectar ciclo en grafo no dirigido
function hasCycle(n: number, edges: Array<[number, number]>): boolean {
  const uf = new UnionFind(n);
  for (const [u, v] of edges) {
    if (!uf.union(u, v)) return true; // Ya conectados → ciclo
  }
  return false;
}
```

---

## 📚 Referencias / References
- [Introduction to Algorithms (CLRS)](https://mitpress.mit.edu/books/introduction-algorithms-third-edition)
- [Data Structures and Algorithms — Visualized (Neetcode)](https://neetcode.io/)
- [LeetCode — Data Structures Practice](https://leetcode.com/study-plan/data-structure/)
- [Visualgo — Data Structure Visualizations](https://visualgo.net/en)
