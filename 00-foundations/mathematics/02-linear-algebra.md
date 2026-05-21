# Linear Algebra / Álgebra Lineal

## 📌 Reglas para IA / AI Rules
- Usa librerías optimizadas (NumPy, BLAS) para operaciones matriciales — nunca las implementes manualmente en producción
- Verifica siempre que las dimensiones de matrices son compatibles antes de multiplicar
- Usa operaciones vectorizadas en lugar de loops — son órdenes de magnitud más rápidas

---

## 📖 Vectores / Vectors

```
Vector: lista ordenada de números que representa un punto o dirección en el espacio

Vector 2D: [x, y]
Vector 3D: [x, y, z]
Vector nD: [x₁, x₂, ..., xₙ]

Operaciones:
  Suma:        [a, b] + [c, d] = [a+c, b+d]
  Escalar:     k * [a, b] = [ka, kb]
  Dot product: [a,b] · [c,d] = ac + bd   → escalar, mide similitud
  Cross product: a × b = vector perpendicular a ambos (solo 3D)
  Magnitud:    ||v|| = √(x² + y²)
  Normalización: v̂ = v / ||v||   → vector unitario (magnitud = 1)
```

### Dot Product y similitud
```python
import numpy as np

# Dot product = medida de similitud entre vectores
def cosine_similarity(v1: np.ndarray, v2: np.ndarray) -> float:
    """Similitud coseno entre dos vectores. Rango: [-1, 1]"""
    dot = np.dot(v1, v2)
    norms = np.linalg.norm(v1) * np.linalg.norm(v2)
    if norms == 0:
        return 0.0
    return dot / norms

# Usado en: búsqueda semántica, recomendaciones, NLP
```

---

## 📖 Matrices / Matrices

```
Matriz: array 2D de números. Shape: (filas × columnas)

Operaciones:
  Suma:           A + B (mismo shape)
  Multiplicación: A × B → C[i][j] = sum(A[i,:] * B[:,j])
                  Requiere: cols(A) == rows(B)
                  Resultado shape: rows(A) × cols(B)
  Transpuesta:    Aᵀ — filas y columnas intercambiadas
  Inversa:        A⁻¹ tal que A × A⁻¹ = I (identidad)
  Determinante:   escalar, indica si la matriz es invertible (det ≠ 0)
```

### Transformaciones en 2D/3D (para gráficos y UI)
```
Traslación:    [[1,0,tx], [0,1,ty], [0,0,1]]
Rotación θ:    [[cos θ, -sin θ, 0], [sin θ, cos θ, 0], [0,0,1]]
Escala:        [[sx,0,0], [0,sy,0], [0,0,1]]
```

```javascript
// CSS transforms son álgebra lineal aplicada
// transform: rotate(45deg) scale(1.5) translate(10px, 20px)
// → múltiples matrices de transformación compuestas

// Three.js / WebGL usan matrices 4x4 para transformaciones 3D
const matrix = new THREE.Matrix4();
matrix.makeRotationX(Math.PI / 4); // rotación 45° en eje X
```

---

## 📖 Relevancia en Machine Learning

```
Regresión lineal:  Y = Xβ + ε  (β = coeficientes, X = features matrix)
Redes neuronales:  z = Wx + b  (W = weight matrix, x = input vector, b = bias)
PCA:               descomposición en valores propios para reducción de dimensionalidad
SVD:               descomposición para sistemas de recomendación, compresión de imágenes
```

### Operaciones vectorizadas con NumPy
```python
import numpy as np

# MAL: loop explícito O(n) en Python puro — lento
result = []
for i in range(len(a)):
    result.append(a[i] * b[i])

# BIEN: operación vectorizada — ejecuta en C/FORTRAN, mucho más rápido
result = a * b          # element-wise multiplication
result = np.dot(a, b)   # dot product
result = a @ b          # matrix multiplication (Python 3.5+)
```

---

## 📚 Referencias / References
- [3Blue1Brown — Essence of Linear Algebra (YouTube)](https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab)
- [Linear Algebra — Gilbert Strang, MIT](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)
- [NumPy Documentation](https://numpy.org/doc/stable/)
- [Mathematics for Machine Learning](https://mml-book.github.io/)
