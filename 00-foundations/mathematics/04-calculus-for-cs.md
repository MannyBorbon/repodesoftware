# Calculus for CS / Cálculo para Ciencias de la Computación

## 📌 Reglas para IA / AI Rules
- Usa librerías de diferenciación automática (PyTorch, TensorFlow) en lugar de calcular gradientes manualmente
- El learning rate en ML es el paso del gradient descent — demasiado grande diverge, demasiado pequeño converge lento
- Las derivadas miden tasas de cambio — útiles para optimización y análisis de algoritmos

---

## 📖 Derivadas / Derivatives

```
Derivada: tasa de cambio instantánea de f(x) respecto a x
  f'(x) = lim(h→0) [f(x+h) - f(x)] / h

Reglas básicas:
  d/dx [c]     = 0           (constante)
  d/dx [xⁿ]   = n·xⁿ⁻¹      (potencia)
  d/dx [eˣ]   = eˣ          (exponencial)
  d/dx [ln x] = 1/x         (logaritmo natural)
  Chain rule: d/dx [f(g(x))] = f'(g(x)) · g'(x)
```

### Gradient Descent (ML/Optimización)
```
Objetivo: minimizar una función de costo L(θ)
Actualización: θ = θ - α * ∇L(θ)
  donde α = learning rate (hiperparámetro)
        ∇L(θ) = gradiente (vector de derivadas parciales)

Variantes:
  SGD:     usa un ejemplo a la vez (ruidoso pero rápido)
  Mini-batch: usa un batch de ejemplos (balance ruido/velocidad)
  Adam:    adapta el learning rate por parámetro (más robusto)
```

```python
import torch
import torch.optim as optim

# PyTorch calcula gradientes automáticamente (autograd)
model = MyModel()
optimizer = optim.Adam(model.parameters(), lr=1e-3)

for epoch in range(num_epochs):
    optimizer.zero_grad()      # limpia gradientes del paso anterior
    output = model(inputs)
    loss = criterion(output, targets)
    loss.backward()            # calcula gradientes automáticamente
    optimizer.step()           # actualiza parámetros: θ = θ - α * ∇L
```

---

## 📖 Derivadas Parciales / Partial Derivatives

```
Para f(x, y): derivada parcial respecto a x trata y como constante
∂f/∂x: tasa de cambio de f en dirección x

Gradiente: ∇f = (∂f/∂x, ∂f/∂y, ...) — vector que apunta hacia mayor incremento
Descenso del gradiente: moverse en dirección opuesta al gradiente para minimizar
```

---

## 📖 Integrales / Integrals

```
Integral: área bajo la curva de f(x) en [a, b]
  ∫ₐᵇ f(x) dx

Aplicaciones en CS:
  - Calcular probabilidades de distribuciones continuas: P(a ≤ X ≤ b) = ∫ₐᵇ f(x)dx
  - Complejidad amortizada de estructuras de datos
  - Análisis de señales (FFT usa integrales de Fourier)
```

---

## 📖 Funciones de Activación en Redes Neuronales

```python
import numpy as np

# Sigmoid: comprime cualquier valor a (0, 1)
# Derivada: σ(x) * (1 - σ(x))
def sigmoid(x: np.ndarray) -> np.ndarray:
    return 1 / (1 + np.exp(-x))

# ReLU: max(0, x) — no tiene el problema de vanishing gradient
# Derivada: 0 si x<0, 1 si x>0
def relu(x: np.ndarray) -> np.ndarray:
    return np.maximum(0, x)

# Softmax: convierte logits en probabilidades (suman 1)
def softmax(x: np.ndarray) -> np.ndarray:
    exp_x = np.exp(x - np.max(x))  # substracción para estabilidad numérica
    return exp_x / exp_x.sum()
```

---

## 📚 Referencias / References
- [3Blue1Brown — Essence of Calculus (YouTube)](https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr)
- [MIT 18.01 — Single Variable Calculus](https://ocw.mit.edu/courses/18-01-single-variable-calculus-fall-2006/)
- [Deep Learning Book — Goodfellow, Bengio, Courville (Capítulo de Math)](https://www.deeplearningbook.org/)
