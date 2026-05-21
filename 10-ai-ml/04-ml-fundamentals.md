# Machine Learning Fundamentals / Fundamentos de ML

## 📌 Reglas para IA / AI Rules
- **Data > Algorithm** — un modelo simple con datos limpios supera a un modelo complejo con datos sucios
- **Sin leakage** — los datos de test no deben contaminar el entrenamiento en ningún paso del pipeline
- **Evalúa métricas correctas** — accuracy es engañosa en clases desbalanceadas; usa F1, AUC-ROC, precision/recall
- **Baseline primero** — siempre compara contra un modelo simple (regresión lineal, media del target) antes de modelos complejos

---

## 📖 Tipos de Aprendizaje

```
SUPERVISADO (datos etiquetados):
  Clasificación:    predice categorías
    → Spam detection, image classification, sentiment analysis
    Algoritmos: Logistic Regression, Random Forest, SVM, Neural Networks
  
  Regresión:       predice valores continuos
    → Predicción de precios, pronóstico de demanda
    Algoritmos: Linear Regression, Ridge, Lasso, XGBoost

NO SUPERVISADO (sin etiquetas):
  Clustering:      agrupa datos similares
    → Segmentación de clientes, detección de anomalías
    Algoritmos: K-Means, DBSCAN, Hierarchical Clustering
  
  Dimensionality Reduction: reduce features manteniendo información
    → Visualización, compresión, noise reduction
    Algoritmos: PCA, t-SNE, UMAP, Autoencoders

SEMI-SUPERVISADO:
  Combina pocos datos etiquetados con muchos no etiquetados
  → Self-training, label propagation

REINFORCEMENT LEARNING:
  Aprende por recompensas/penalizaciones en un entorno
  → Juegos, robots, trading, RLHF (LLMs)

SELF-SUPERVISED:
  Genera sus propias etiquetas a partir de los datos
  → Pre-entrenamiento de LLMs (predice el siguiente token)
  → SimCLR, BERT (masked language modeling)
```

---

## 📖 El Pipeline de ML

```
1. PROBLEMA Y DATOS
   ├── Definir la métrica de éxito (¿qué es "bueno"?)
   ├── Recolectar y explorar datos (EDA)
   └── Identificar clase objetivo y features

2. PREPROCESAMIENTO
   ├── Limpieza: null values, duplicados, outliers
   ├── Feature Engineering: crear features útiles
   ├── Encoding: categorical → numeric
   └── Scaling: normalizar/estandarizar features numéricas

3. SEPARACIÓN DE DATOS
   ├── Train (70%) — para entrenar
   ├── Validation (15%) — para tunear hiperparámetros
   └── Test (15%) — para evaluar el modelo FINAL (solo una vez)

4. MODELADO
   ├── Baseline simple
   ├── Experimentación con algoritmos
   └── Tuning de hiperparámetros

5. EVALUACIÓN
   ├── Métricas apropiadas al problema
   └── Análisis de errores

6. PRODUCCIÓN
   ├── Serializar modelo (pickle, ONNX, TorchScript)
   ├── Servir vía API
   └── Monitorear data drift
```

---

## 📖 Preprocesamiento de Datos

```python
import pandas as pd
import numpy as np
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.compose import ColumnTransformer

# ✅ Usar Pipelines para evitar data leakage y garantizar reproducibilidad
# El scaler/encoder se FIT solo en train, y se APPLY en train/val/test

numeric_features = ['age', 'income', 'tenure_months']
categorical_features = ['country', 'plan_type', 'channel']

numeric_pipeline = Pipeline([
    ('imputer', SimpleImputer(strategy='median')),   # fill nulls con mediana
    ('scaler', StandardScaler()),                      # normalizar: (x - mean) / std
])

categorical_pipeline = Pipeline([
    ('imputer', SimpleImputer(strategy='most_frequent')),
    ('encoder', OneHotEncoder(handle_unknown='ignore', sparse=False)),
])

preprocessor = ColumnTransformer([
    ('num', numeric_pipeline, numeric_features),
    ('cat', categorical_pipeline, categorical_features),
])

# Pipeline completo: preprocesamiento + modelo
from sklearn.ensemble import GradientBoostingClassifier

full_pipeline = Pipeline([
    ('preprocessor', preprocessor),
    ('classifier', GradientBoostingClassifier(n_estimators=100, learning_rate=0.1))
])

# Fit solo en train
full_pipeline.fit(X_train, y_train)

# Evaluate en test (el preprocessor usa los stats aprendidos del train)
y_pred = full_pipeline.predict(X_test)
```

---

## 📖 Métricas de Evaluación

```python
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score,
    f1_score, roc_auc_score, confusion_matrix,
    mean_absolute_error, mean_squared_error, r2_score
)

# CLASIFICACIÓN BINARIA
# Cuando usar cada métrica:

# Accuracy: solo cuando las clases están balanceadas
# 90% accuracy con 90% clase negativa → el modelo puede predecir siempre negativo

# Precision: cuando los falsos positivos son costosos
# "De todos los que dije que tienen cáncer, ¿cuántos realmente tienen cáncer?"
# Alta precision → pocos falsos positivos → usa cuando FP es muy costoso

# Recall (Sensitivity): cuando los falsos negativos son costosos
# "De todos los que tienen cáncer, ¿cuántos detecté?"
# Alta recall → pocos falsos negativos → usa en screening médico, detección de fraude

# F1-Score: balance entre precision y recall
# Bueno para clases desbalanceadas

# AUC-ROC: rendimiento general del clasificador independiente del threshold
# 0.5 = aleatorio, 1.0 = perfecto. Útil para comparar modelos.

print(f"Accuracy:  {accuracy_score(y_test, y_pred):.3f}")
print(f"Precision: {precision_score(y_test, y_pred):.3f}")
print(f"Recall:    {recall_score(y_test, y_pred):.3f}")
print(f"F1:        {f1_score(y_test, y_pred):.3f}")
print(f"AUC-ROC:   {roc_auc_score(y_test, y_proba):.3f}")

# REGRESIÓN
print(f"MAE:  {mean_absolute_error(y_test, y_pred):.3f}")  # interpretable, robusto a outliers
print(f"RMSE: {np.sqrt(mean_squared_error(y_test, y_pred)):.3f}")  # penaliza outliers más
print(f"R²:   {r2_score(y_test, y_pred):.3f}")  # % de varianza explicada por el modelo
```

---

## 📖 Overfitting y Underfitting

```
UNDERFITTING (bias alto):
  → El modelo es demasiado simple para capturar los patrones
  → Alto error en train Y en test
  Solución: modelo más complejo, más features, menos regularización

OVERFITTING (variance alta):
  → El modelo memoriza el train pero no generaliza
  → Bajo error en train, alto error en test
  Solución: más datos, regularización, dropout, early stopping, cross-validation

BALANCE ÓPTIMO:
  → Bajo error en train Y en test
  → La diferencia entre train y test error es pequeña (<20%)

Técnicas de regularización:
  L1 (Lasso): penaliza |w|, produce sparse models (algunos pesos = 0)
  L2 (Ridge): penaliza w², distribuye los pesos uniformemente
  Dropout (NNs): apaga neuronas aleatoriamente durante el entrenamiento
  Early stopping: detiene el entrenamiento cuando val_loss empieza a subir
  Data augmentation: aumenta el dataset artificialmente

Cross-Validation (k-fold):
  Divide el train en k folds
  Entrena k veces, usando cada fold como validation una vez
  Promedia las métricas → estimación más robusta del rendimiento real
```

---

## 📖 Algoritmos Clave y Cuándo Usarlos

```
Logistic Regression:
  ✅ Baseline para clasificación, interpretable, rápido
  ❌ Relaciones no lineales, features complejas

Random Forest:
  ✅ Robusto a outliers, feature importance, pocos hiperparámetros
  ❌ Lento en predicción, no extrapolación

XGBoost / LightGBM:
  ✅ Mejor rendimiento en datos tabulares, eficiente
  ❌ Más hiperparámetros, propenso a overfitting sin tuning

Neural Networks:
  ✅ Imágenes, texto, audio, relaciones muy complejas
  ❌ Requiere muchos datos, costoso, difícil de interpretar

K-Means Clustering:
  ✅ Segmentación simple y rápida
  ❌ Número de clusters fijo, asume forma esférica

DBSCAN:
  ✅ Detecta outliers, formas arbitrarias de clusters
  ❌ Sensible a parámetros, lento en alta dimensionalidad
```

---

## 📚 Referencias / References
- [scikit-learn Documentation](https://scikit-learn.org/stable/)
- [Hands-On Machine Learning — Aurélien Géron](https://www.oreilly.com/library/view/hands-on-machine-learning/9781492032632/)
- [StatQuest with Josh Starmer (YouTube)](https://www.youtube.com/@statquest)
- [ML Course — fast.ai](https://course.fast.ai/)
- [Feature Engineering for Machine Learning — Alice Zheng](https://www.oreilly.com/library/view/feature-engineering-for/9781491953235/)
