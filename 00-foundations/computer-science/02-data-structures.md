# Data Structures / Estructuras de Datos

## 📌 Reglas para IA / AI Rules
- Elige la estructura de datos correcta ANTES de escribir el algoritmo
- Una estructura de datos incorrecta puede convertir O(1) en O(n)
- Conoce las complejidades de cada operación (inserción, búsqueda, eliminación, acceso)

---

## 📖 Estructuras Fundamentales / Fundamental Structures

### Complejidades de Operaciones / Operation Complexities

| Estructura | Acceso | Búsqueda | Inserción | Eliminación | Espacio |
|-----------|--------|----------|-----------|-------------|---------|
| Array | O(1) | O(n) | O(n) | O(n) | O(n) |
| Linked List | O(n) | O(n) | O(1) | O(1) | O(n) |
| Stack | O(n) | O(n) | O(1) | O(1) | O(n) |
| Queue | O(n) | O(n) | O(1) | O(1) | O(n) |
| Hash Table | O(1)* | O(1)* | O(1)* | O(1)* | O(n) |
| Binary Search Tree | O(log n)* | O(log n)* | O(log n)* | O(log n)* | O(n) |
| AVL Tree | O(log n) | O(log n) | O(log n) | O(log n) | O(n) |
| Binary Heap | O(n) | O(n) | O(log n) | O(log n) | O(n) |
| Trie | O(k) | O(k) | O(k) | O(k) | O(n*k) |

*Caso promedio. Peor caso puede ser O(n).

---

### Arrays
```
Fortalezas: acceso O(1) por índice, cache-friendly, simple
Debilidades: tamaño fijo (estático), inserción/eliminación O(n)
Cuándo usar: datos de tamaño conocido, acceso frecuente por índice
```

### Linked Lists (Listas Enlazadas)
```
Tipos: Singly, Doubly, Circular
Fortalezas: inserción/eliminación O(1) al inicio, tamaño dinámico
Debilidades: acceso O(n), no cache-friendly, overhead de punteros
Cuándo usar: cuando inserción/eliminación es más frecuente que acceso
```

### Stacks (Pilas) — LIFO
```
Operaciones: push(), pop(), peek(), isEmpty()
Implementación: array o linked list
Usos: función call stack, undo/redo, parsing expresiones, DFS iterativo
```

### Queues (Colas) — FIFO
```
Operaciones: enqueue(), dequeue(), front(), isEmpty()
Variantes: Deque (double-ended), Priority Queue
Usos: BFS, scheduling de tareas, buffers, sistemas de mensajería
```

### Hash Tables (Tablas Hash)
```
Fortalezas: O(1) promedio para insert/search/delete
Debilidades: sin orden, colisiones, peor caso O(n)
Manejo de colisiones: chaining (linked list), open addressing (linear probing)
Cuándo usar: lookup rápido, conteo de frecuencias, caché
```

### Trees (Árboles)
```
Binary Tree: cada nodo tiene máximo 2 hijos
BST (Binary Search Tree): nodo izquierdo < raíz < nodo derecho
AVL Tree: BST auto-balanceado, garantiza O(log n)
Red-Black Tree: BST auto-balanceado, usado en Java TreeMap, Linux scheduler
B-Tree: árbol balanceado multi-rama, usado en bases de datos e índices
```

### Heaps (Montículos)
```
Min-Heap: el elemento más pequeño está en la raíz
Max-Heap: el elemento más grande está en la raíz
Usos: Priority Queues, Dijkstra, Heap Sort, Top-K elements
Operaciones: insert O(log n), extractMin/Max O(log n), peek O(1)
```

### Graphs (Grafos)
```
Tipos: dirigido/no dirigido, ponderado/no ponderado, cíclico/acíclico
Representaciones:
  - Adjacency Matrix: O(V²) espacio, O(1) verificar arista
  - Adjacency List: O(V+E) espacio, O(degree) verificar arista
Cuándo usar:
  - Matrix: grafos densos (muchas aristas)
  - List: grafos dispersos (pocas aristas) — más común
```

### Tries (Prefix Trees)
```
Fortaleza: búsqueda/inserción de strings O(k) donde k = longitud del string
Usos: autocompletado, spell checker, IP routing, búsqueda de prefijos
```

---

## ✅ Cuándo usar qué estructura / When to Use Which

| Problema | Estructura Recomendada |
|----------|----------------------|
| Lookup por clave | Hash Table / Map |
| Orden + lookup | BST / Sorted Array |
| LIFO (undo, recursión) | Stack |
| FIFO (procesar en orden) | Queue |
| Prioridad | Priority Queue / Heap |
| Relaciones entre entidades | Graph |
| Prefijos de strings | Trie |
| Datos ordenados, acceso por índice | Array |
| Inserciones/eliminaciones frecuentes | Linked List / Doubly Linked List |
| Range queries | Segment Tree / Fenwick Tree |

---

## ❌ Anti-Patrones / Anti-Patterns

- 🔴 **Usar array para lookup frecuente** — usa Hash Map, búsqueda O(1) vs O(n)
- 🔴 **BST sin balanceo** — puede degenerar a lista enlazada O(n)
- 🟠 **Hash table con función hash pobre** — muchas colisiones, degrada a O(n)
- 🟠 **Array para inserciones al inicio frecuentes** — usa Deque o Linked List
- 🟡 **Usar lista enlazada cuando el acceso por índice es la operación principal**

---

## 💡 Ejemplos / Examples

### HashMap con validación (JavaScript)
```javascript
class Cache {
  #store = new Map();
  #maxSize;

  constructor(maxSize = 100) {
    this.#maxSize = maxSize;
  }

  set(key, value) {
    if (this.#store.size >= this.#maxSize) {
      const firstKey = this.#store.keys().next().value;
      this.#store.delete(firstKey); // LRU simple: elimina el más antiguo
    }
    this.#store.set(key, value);
  }

  get(key) {
    return this.#store.get(key) ?? null;
  }

  has(key) {
    return this.#store.has(key);
  }
}
```

### Min-Heap (Python)
```python
import heapq

class MinHeap:
    def __init__(self):
        self._heap = []

    def push(self, val: int) -> None:
        heapq.heappush(self._heap, val)

    def pop(self) -> int:
        if not self._heap:
            raise IndexError("pop from empty heap")
        return heapq.heappop(self._heap)

    def peek(self) -> int:
        if not self._heap:
            raise IndexError("peek from empty heap")
        return self._heap[0]

    def __len__(self) -> int:
        return len(self._heap)
```

### Stack con Array (TypeScript)
```typescript
class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T {
    if (this.isEmpty()) {
      throw new Error("Stack underflow: cannot pop from empty stack");
    }
    return this.items.pop()!;
  }

  peek(): T {
    if (this.isEmpty()) {
      throw new Error("Stack is empty");
    }
    return this.items[this.items.length - 1];
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  size(): number {
    return this.items.length;
  }
}
```

---

## 📚 Referencias / References
- [Visualgo — Estructuras de datos visualizadas](https://visualgo.net/en)
- [Big-O Cheat Sheet](https://www.bigocheatsheet.com/)
- [Data Structures — CS50](https://cs50.harvard.edu/)
- [Cracking the Coding Interview — Gayle McDowell](http://www.crackingthecodinginterview.com/)
