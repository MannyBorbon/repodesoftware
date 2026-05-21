# Compilers & Interpreters / Compiladores e Intérpretes

## 📌 Reglas para IA / AI Rules
- Comprende la diferencia entre errores de compilación, runtime y lógica — tienen causas distintas
- En lenguajes compilados, los errores de tipo son detectados antes de ejecutar
- En lenguajes interpretados, los errores pueden aparecer solo en runtime

---

## 📖 Fases de Compilación / Compilation Phases

```
Código fuente → [Lexer/Scanner] → Tokens
Tokens → [Parser] → AST (Abstract Syntax Tree)
AST → [Semantic Analyzer] → AST anotado
AST anotado → [Optimizer] → AST optimizado
AST optimizado → [Code Generator] → Código objeto/bytecode
Código objeto → [Linker] → Ejecutable
```

### Lexical Analysis (Tokenización)
- Convierte el texto fuente en tokens (palabras clave, identificadores, operadores, literales)
- Ejemplo: `let x = 42;` → `[LET, IDENTIFIER("x"), ASSIGN, NUMBER(42), SEMICOLON]`

### Parsing (Análisis Sintáctico)
- Construye el AST verificando que los tokens siguen la gramática del lenguaje
- Errores de parsing: sintaxis inválida (`let = 42;`)

### Semantic Analysis (Análisis Semántico)
- Verifica tipos, declaraciones, alcance (scope)
- Errores semánticos: usar variable no declarada, tipos incompatibles

---

## 📖 Tipos de lenguajes por ejecución

| Tipo | Ejemplos | Cuándo detecta errores | Velocidad |
|------|----------|----------------------|-----------|
| Compilado estático | C, C++, Rust, Go | Compilación | Más rápido |
| JIT (Just-in-Time) | Java (JVM), C# (.NET), JS (V8) | Compilación + Runtime | Muy rápido |
| Interpretado | Python, Ruby, PHP | Runtime | Más lento |
| Transpilado | TypeScript, CoffeeScript | Transpilación | Depende del target |

---

## 📖 Scope y Closures

```javascript
// Lexical scope: el scope se determina en tiempo de escritura, no de ejecución
function outer() {
  const x = 10;
  
  function inner() {
    console.log(x); // Accede a x del scope exterior — esto es un CLOSURE
  }
  
  return inner;
}

const fn = outer();
fn(); // Imprime 10 — x todavía existe gracias al closure
```

### Hoisting (JavaScript)
```javascript
// var es hoisted — EVITAR
console.log(a); // undefined (no ReferenceError!)
var a = 5;

// let/const NO son hoisted de la misma manera
console.log(b); // ReferenceError: Cannot access 'b' before initialization
let b = 5;

// Las declaraciones de función sí son hoisted completamente
greet(); // "Hola" — funciona aunque greet está declarada después
function greet() { console.log("Hola"); }

// Las function expressions NO son hoisted
sayBye(); // TypeError: sayBye is not a function
var sayBye = function() { console.log("Bye"); };
```

---

## 📖 Garbage Collection / Recolección de Basura

```
Mark and Sweep:
  1. Marca todos los objetos alcanzables desde raíces (variables globales, stack)
  2. Barre (libera) todos los objetos no marcados
  
Reference Counting:
  - Cuenta referencias a cada objeto
  - Cuando llega a 0, el objeto se libera
  - Problema: ciclos de referencia (A → B → A, ambos con count > 0 aunque inaccesibles)
  - Python usa RC + mark-and-sweep para ciclos

Generational GC (V8, JVM):
  - Objetos nuevos mueren joven → Young Generation (GC frecuente, rápido)
  - Objetos que sobreviven → Old Generation (GC infrecuente, lento)
```

---

## ❌ Anti-Patrones / Anti-Patterns

- 🔴 **Memory leaks por referencias circulares en lenguajes con RC**
- 🔴 **Asumir que el GC libera memoria inmediatamente** — no es determinista
- 🟠 **Usar `var` en JavaScript** — scope confuso, hoisting inesperado; usa `const`/`let`
- 🟠 **Confiar en el orden de evaluación no especificado**
- 🟡 **Ignorar warnings del compilador** — a menudo son bugs reales esperando activarse

---

## 📚 Referencias / References
- [Crafting Interpreters — Robert Nystrom (gratis online)](https://craftinginterpreters.com/)
- [Engineering a Compiler — Cooper & Torczon](https://www.elsevier.com/books/engineering-a-compiler/cooper/978-0-12-815412-0)
- [How JavaScript Works — Alexander Zlatkov](https://blog.sessionstack.com/how-does-javascript-actually-work-part-1-b0bacc073cf)
