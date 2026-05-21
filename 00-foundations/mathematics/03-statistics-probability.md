# Statistics & Probability / Estadística y Probabilidad

## 📌 Reglas para IA / AI Rules
- No confundas correlación con causalidad en análisis de datos
- Usa la distribución correcta para modelar el fenómeno
- Al comparar métricas, usa pruebas estadísticas — no solo promedios
- En A/B testing, calcula siempre el tamaño de muestra antes de empezar

---

## 📖 Estadística Descriptiva / Descriptive Statistics

```
Media (Mean):       promedio aritmético. Sensible a outliers.
Mediana (Median):   valor del medio. Robusta a outliers.
Moda (Mode):        valor más frecuente.
Varianza:           promedio de (xi - μ)². Mide dispersión.
Desviación estándar (σ): √varianza. En las mismas unidades que los datos.
Percentil:          valor bajo el cual cae un X% de los datos.
  p50 = mediana, p95 = 95% de los valores están por debajo de este punto.

Regla 68-95-99.7 (distribución normal):
  68% de datos dentro de ±1σ
  95% de datos dentro de ±2σ
  99.7% de datos dentro de ±3σ
```

### Uso en software / software relevance
```python
import statistics
import numpy as np

response_times = [120, 135, 142, 180, 128, 132, 2500]  # ms, con un outlier

mean    = statistics.mean(response_times)      # 762 — distorsionado por outlier
median  = statistics.median(response_times)    # 135 — más representativo
stdev   = statistics.stdev(response_times)     # desviación estándar
p95     = np.percentile(response_times, 95)    # p95 latency — métrica estándar de SLAs

# En performance monitoring, usa p95/p99, NO la media — la media oculta los outliers
```

---

## 📖 Probabilidad / Probability

```
P(A):        probabilidad del evento A (0 ≤ P ≤ 1)
P(A ∪ B):    P(A) + P(B) - P(A ∩ B)  (unión)
P(A ∩ B):    P(A) * P(B|A)            (intersección)
P(A|B):      P(A ∩ B) / P(B)          (probabilidad condicional)
Independencia: P(A ∩ B) = P(A) * P(B)

Teorema de Bayes:
  P(A|B) = P(B|A) * P(A) / P(B)
  
  Ejemplo: filtro de spam
  P(spam | "oferta") = P("oferta" | spam) * P(spam) / P("oferta")
```

### Distribuciones comunes
```
Bernoulli:  experimento binario (éxito/fracaso). P(éxito) = p.
            Uso: clic o no clic en un botón, conversión o no.

Binomial:   n experimentos Bernoulli independientes.
            Uso: # de conversiones en n visitas.

Normal (Gaussian): distribución en forma de campana.
            Uso: errores de medición, características naturales, CLT.

Poisson:    # de eventos en un intervalo de tiempo.
            Uso: requests por segundo, errores por día, llegadas a una cola.

Exponencial: tiempo entre eventos Poisson.
            Uso: tiempo hasta la próxima falla, tiempo de vida de un servidor.

Uniforme:   todos los valores igualmente probables.
            Uso: generación de números aleatorios, IDs.
```

---

## 📖 A/B Testing (Pruebas de Hipótesis)

```
H₀ (Hipótesis nula):      no hay diferencia entre A y B
H₁ (Hipótesis alternativa): hay diferencia

p-value: probabilidad de observar estos resultados si H₀ fuera cierta.
  p < 0.05 → rechaza H₀ (resultado estadísticamente significativo al 95%)
  p < 0.01 → rechaza H₀ (al 99%)

Errores:
  Tipo I (falso positivo, α): rechazar H₀ cuando es cierta. Control: umbral de significancia.
  Tipo II (falso negativo, β): no rechazar H₀ cuando es falsa. Control: tamaño de muestra.

Statistical Power: P(detectar efecto real) = 1 - β. Típicamente se busca ≥ 0.8.
```

### Reglas para A/B Testing correcto
1. **Define la métrica primaria ANTES** de empezar el test
2. **Calcula el tamaño de muestra requerido** antes de empezar (usa calculadoras como Evan Miller's)
3. **No pares el test antes** de alcanzar el tamaño de muestra definido (p-hacking)
4. **Una sola métrica primaria** — múltiples métricas requieren corrección de Bonferroni
5. **Asignación aleatoria** — no asignes usuarios por día o por ID modular sin verificar distribución uniforme

---

## ❌ Anti-Patrones / Anti-Patterns

- 🔴 **Parar un A/B test apenas el p-value llega a 0.05** — p-hacking, resultados no confiables
- 🔴 **Usar la media para latencia** — usa p95/p99 que representan la experiencia de los usuarios lentos
- 🟠 **Correlación = causalidad** — siempre busca la variable de confusión
- 🟠 **Sample size muy pequeño** — resultados no generalizables
- 🟡 **No normalizar datos antes de comparar grupos de diferente tamaño**

---

## 📚 Referencias / References
- [Statistics for Hackers — Jake VanderPlas (PyCon 2016)](https://www.youtube.com/watch?v=Iq9DzN6mvYA)
- [Evan Miller's A/B Test Sample Size Calculator](https://www.evanmiller.org/ab-testing/sample-size.html)
- [Think Stats — Allen Downey (gratis online)](https://greenteapress.com/wp/think-stats-2e/)
- [Statistical Rethinking — Richard McElreath](https://xcelab.net/rm/statistical-rethinking/)
