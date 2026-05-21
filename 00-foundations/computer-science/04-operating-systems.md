# Operating Systems / Sistemas Operativos

## 📌 Reglas para IA / AI Rules
- Al escribir código concurrente, siempre considera race conditions y deadlocks
- Cierra siempre los recursos abiertos (archivos, conexiones, sockets)
- Usa siempre rutas absolutas o relativas desde un punto de referencia conocido
- Gestiona la memoria manualmente cuando el lenguaje lo requiera

---

## 📖 Conceptos Fundamentales / Core Concepts

### Processes & Threads / Procesos e Hilos

```
Proceso: instancia de un programa en ejecución
  ├── Tiene su propio espacio de memoria
  ├── Comunicación entre procesos: IPC (pipes, sockets, shared memory)
  └── Más costoso de crear que un hilo

Hilo (Thread): unidad mínima de ejecución dentro de un proceso
  ├── Comparte memoria con otros hilos del mismo proceso
  ├── Más ligero que un proceso
  └── Requiere sincronización para acceso a recursos compartidos
```

### Concurrency Problems / Problemas de Concurrencia

**Race Condition (Condición de Carrera)**:
- Dos hilos acceden/modifican el mismo recurso simultáneamente
- Resultado depende del orden de ejecución (no determinista)
- Solución: Mutex (mutual exclusion), Semáforos, Locks

**Deadlock (Bloqueo Mutuo)**:
- Dos o más procesos esperan recursos que el otro tiene bloqueados
- Condiciones necesarias: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait
- Solución: lock ordering, timeouts, algoritmo del banquero

**Starvation (Inanición)**:
- Un proceso nunca obtiene los recursos que necesita
- Causado por scheduling injusto o prioridades
- Solución: algoritmos de scheduling con aging

### Memory Management / Gestión de Memoria

```
Stack Memory:
  ├── Variables locales, parámetros de funciones
  ├── Gestión automática (LIFO)
  ├── Tamaño limitado (~1-8 MB por defecto)
  └── Muy rápido

Heap Memory:
  ├── Objetos creados dinámicamente (new, malloc)
  ├── Gestión manual o garbage collection
  ├── Tamaño limitado por RAM disponible
  └── Más lento que stack

Memory Leaks:
  ├── Memoria asignada que nunca se libera
  ├── En GC languages: referencias que impiden que el GC limpie objetos
  └── Síntomas: uso de memoria creciente, eventual OOM crash
```

### File System / Sistema de Archivos

```
Operaciones atómicas: leer y escribir un solo byte es atómico en mayoría de OS
Operaciones NO atómicas: read-modify-write (requiere locking)

Rutas:
  Unix/Linux/macOS: / (forward slash), case-sensitive
  Windows: \ (backslash), case-insensitive, drive letters (C:\)
  Buena práctica: usar path.join() o os.path.join() — nunca concatenar strings
```

---

## ✅ Buenas Prácticas / Best Practices

```javascript
// SIEMPRE cerrar recursos - usar try/finally o using statement
async function readFile(filePath) {
  let fileHandle;
  try {
    fileHandle = await fs.promises.open(filePath, 'r');
    const content = await fileHandle.readFile('utf-8');
    return content;
  } catch (error) {
    throw new Error(`Failed to read file ${filePath}: ${error.message}`);
  } finally {
    await fileHandle?.close(); // Siempre se ejecuta
  }
}
```

```python
# Python: context managers garantizan cierre de recursos
with open('file.txt', 'r', encoding='utf-8') as f:
    content = f.read()
# El archivo se cierra automáticamente al salir del bloque with
```

```python
# Paths cross-platform con pathlib
from pathlib import Path

# NUNCA hacer esto:
# path = base_dir + "\\" + "file.txt"

# SIEMPRE hacer esto:
path = Path(base_dir) / "file.txt"
```

---

## ❌ Anti-Patrones / Anti-Patterns

- 🔴 **Variables globales mutables en código multihilo** — race condition garantizada
- 🔴 **No cerrar file handles/conexiones** — resource leak, puede causar "too many open files"
- 🔴 **Busy-wait (spinning) esperando un recurso** — desperdicia CPU; usa sleep o semáforos
- 🟠 **Locks en orden diferente en distintos hilos** — causa deadlock
- 🟠 **Asumir que operaciones no-atómicas son thread-safe**
- 🟡 **Hardcodear separadores de path** — usa `path.join()` para portabilidad

---

## 📚 Referencias / References
- [Operating Systems: Three Easy Pieces (OSTEP)](https://pages.cs.wisc.edu/~remzi/OSTEP/)
- [Linux man pages](https://man7.org/linux/man-pages/)
- [The Linux Programming Interface — Kerrisk](https://man7.org/tlpi/)
