# Computer Architecture / Arquitectura de Computadoras

## 📌 Reglas para IA / AI Rules
- Considera la arquitectura del hardware cuando optimices código de bajo nivel
- Entiende la jerarquía de memoria para escribir código cache-friendly
- En sistemas de 32 bits, los enteros tienen límites distintos a 64 bits — no asumas tamaños

---

## 📖 Jerarquía de Memoria / Memory Hierarchy

```
Registros CPU   →  ~0.3 ns   | ~1 KB        | Más rápido, más caro
L1 Cache        →  ~1 ns     | 32-64 KB     | Por núcleo
L2 Cache        →  ~5 ns     | 256 KB - 1MB | Por núcleo
L3 Cache        →  ~20 ns    | 4-64 MB      | Compartido entre núcleos
RAM (DRAM)      →  ~100 ns   | 4-128 GB     | Memoria principal
SSD (NVMe)      →  ~100 µs   | 256 GB - 8TB | Almacenamiento rápido
HDD             →  ~5 ms     | 500 GB - 20TB| Almacenamiento lento
```

**Implicación para código**: acceso a memoria cache-friendly puede ser 100x más rápido que acceso aleatorio a RAM.

### Cache Locality (Localidad de Caché)
```
Temporal locality: datos accedidos recientemente son probables de accederse de nuevo
Spatial locality: datos cercanos en memoria son probables de accederse pronto

Cache-friendly (secuencial):
for (int i = 0; i < n; i++) {
  sum += arr[i]; // acceso secuencial — cache hit frecuente
}

Cache-unfriendly (aleatorio):
for (int i = 0; i < n; i++) {
  sum += arr[random_indices[i]]; // acceso aleatorio — cache miss frecuente
}
```

---

## 📖 CPU y Ejecución

### Pipelining
- CPU moderna descompone instrucciones en etapas: Fetch → Decode → Execute → Memory → Writeback
- Múltiples instrucciones en diferentes etapas simultáneamente
- Branch misprediction interrumpe el pipeline (costoso ~15-20 ciclos)

### Endianness
```
Little-Endian (x86, ARM): byte menos significativo en la dirección más baja
Big-Endian (Network protocols, algunos RISC): byte más significativo primero

// Importa cuando: serializas datos binarios, comunicación de red, lees archivos binarios
const buffer = Buffer.alloc(4);
buffer.writeUInt32LE(0x12345678, 0); // Little-Endian
buffer.writeUInt32BE(0x12345678, 0); // Big-Endian
```

### Integer Overflow / Desbordamiento de Enteros
```
JavaScript: números son float64 (IEEE 754) — enteros exactos hasta 2^53 - 1
  Number.MAX_SAFE_INTEGER = 9007199254740991

Java/C#: int = 32 bits (±2,147,483,647), long = 64 bits
C: tamaños dependen del compilador y plataforma

Para números grandes: usar BigInt (JS), decimal (C#), BigInteger (Java)
```

---

## 📖 Paralelismo y Concurrencia

```
Concurrencia: múltiples tareas progresando (pueden no ejecutarse simultáneamente)
Paralelismo:  múltiples tareas ejecutándose SIMULTÁNEAMENTE (requiere múltiples núcleos)

Single-threaded: JavaScript, Node.js (event loop + async)
Multi-threaded: Java, C#, C++ (threads del OS)
Multi-process: Python multiprocessing (evita GIL)
```

### Event Loop (Node.js/JavaScript)
```
┌─────────────────────────────────────────────┐
│  Call Stack  │  → Código síncrono aquí      │
├─────────────────────────────────────────────┤
│  Microtask Queue (Promises)                 │ ← Mayor prioridad
├─────────────────────────────────────────────┤
│  Macrotask Queue (setTimeout, setInterval)  │ ← Menor prioridad
└─────────────────────────────────────────────┘
```

---

## ❌ Anti-Patrones / Anti-Patterns

- 🔴 **Integer overflow no manejado** — especialmente en cálculos financieros
- 🔴 **Asumir tamaño de tipos primitivos** — varía entre arquitecturas y lenguajes
- 🟠 **Acceso a memoria no alineado** — puede causar crash en algunas arquitecturas
- 🟠 **Floating point para valores monetarios** — usa Decimal o enteros en centavos
- 🟡 **Loops cache-unfriendly** en código de alta performance

---

## 📚 Referencias / References
- [Computer Organization and Design — Patterson & Hennessy](https://www.elsevier.com/books/computer-organization-and-design-risc-v-edition/patterson/978-0-12-820331-6)
- [What Every Programmer Should Know About Memory — Ulrich Drepper](https://people.freebsd.org/~lstewart/articles/cpumemory.pdf)
- [Latency Numbers Every Programmer Should Know](https://github.com/sirupsen/napkin-math)
