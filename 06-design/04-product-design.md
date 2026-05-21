# Product Design / Diseño de Producto

## 📌 Reglas para IA / AI Rules
- **Problema antes que solución** — entiende profundamente el problema antes de diseñar
- **Diseña con datos** — decisiones de diseño respaldadas por research o métricas, no por opiniones
- **Prototipa lo que vale la pena probar** — fidelidad apropiada para la etapa (wireframe → mockup → prototype)
- **Una feature no lanzada no tiene valor** — entrega pequeño y frecuente, valida con usuarios reales

---

## 📖 Design Thinking — El Proceso

```
1. EMPATIZAR
   Entender profundamente al usuario
   ├── Entrevistas de usuario (5-8 personas para patrones)
   ├── Observación contextual
   ├── Journey maps
   └── Personas (arquetipos, no demografías)

2. DEFINIR
   Articular el problema correctamente
   ├── Problem Statement: "¿Cómo podríamos [hacer X] para [persona] que [contexto]?"
   ├── Jobs to be Done: ¿Qué 'trabajo' está contratando el usuario para que haga el producto?
   └── Success metrics: ¿Cómo sabremos que resolvimos el problema?

3. IDEAR
   Generar múltiples soluciones posibles
   ├── Brainstorming sin juicios
   ├── Crazy 8s (8 ideas en 8 minutos)
   └── Dot voting para priorizar

4. PROTOTIPAR
   Construir para aprender (no para mostrar)
   ├── Baja fidelidad: papel, whiteboard, wireframes
   ├── Media fidelidad: wireframes interactivos (Figma)
   └── Alta fidelidad: prototype que se siente real

5. TESTEAR
   Validar con usuarios reales
   ├── Usability testing (5 usuarios revelan 85% de problemas)
   ├── A/B testing (para cambios cuantificables en conversión)
   └── Iteración basada en hallazgos
```

---

## 📖 User Stories y Jobs to be Done

```
User Story (formato ágil):
  Como [tipo de usuario]
  Quiero [acción/objetivo]
  Para [beneficio/valor]

Ejemplo:
  Como comprador frecuente
  Quiero guardar múltiples direcciones de envío
  Para no tener que escribirlas en cada compra

Acceptance Criteria (criterios de aceptación):
  DADO QUE tengo una cuenta activa
  CUANDO voy a mi perfil → Direcciones
  ENTONCES puedo agregar, editar y eliminar hasta 5 direcciones
  Y puedo marcar una como predeterminada
  Y la dirección predeterminada se selecciona automáticamente al hacer checkout

Jobs to be Done (más profundo que User Stories):
  Situación:    "Cuando estoy comprando frecuentemente en línea..."
  Motivación:   "...quiero que el proceso de checkout sea rápido..."
  Resultado:    "...para no perder tiempo y frustrarme con formularios repetitivos."
  
  El "job" no es "guardar direcciones" — es "checkout sin fricción".
  Esta distinción cambia qué soluciones consideras.
```

---

## 📖 Métricas de Producto

```
Acquisition (Adquisición):
  - CAC (Customer Acquisition Cost): cuánto cuesta adquirir un cliente
  - Conversion rate: visitante → registrado → cliente pagador

Activation (Activación):
  - Time to value: cuánto tarda el usuario en obtener valor por primera vez
  - Onboarding completion rate
  - Feature adoption rate (qué % de usuarios usa cada feature)

Retention (Retención):
  - DAU/MAU ratio (stickiness)
  - Churn rate (mensual y anual)
  - Cohort retention curves

Revenue (Ingresos):
  - MRR / ARR
  - ARPU (Average Revenue Per User)
  - LTV (Lifetime Value)
  - LTV:CAC ratio (debe ser > 3x)

Referral (Referencia):
  - NPS (Net Promoter Score): "¿Lo recomendarías?" 0-10
  - Viral coefficient (usuarios que trae cada usuario)

NORTH STAR METRIC: la UNA métrica que mejor captura el valor entregado
  Ejemplos:
  - Airbnb: noches reservadas
  - Spotify: tiempo escuchando música
  - Slack: mensajes enviados por semana
```

---

## 📖 Prioritización de Features

```
RICE Score (Reach × Impact × Confidence / Effort):
  Reach:      ¿A cuántos usuarios impacta en 1 mes? (número absoluto)
  Impact:     ¿Cuánto mueve la north star metric? (3=masivo, 2=alto, 1=medio, 0.5=bajo)
  Confidence: ¿Qué tan seguros estamos de los estimados? (100%, 80%, 50%)
  Effort:     ¿Cuántas person-weeks requiere?

  RICE = (Reach × Impact × Confidence) / Effort

Ejemplo:
  Feature A: 500 users × 2 × 0.8 / 3 weeks = 266
  Feature B: 100 users × 3 × 0.5 / 1 week  = 150
  → Priorizar Feature A

ICE Score (Impact × Confidence × Ease):
  Más simple, para equipos pequeños
  Cada dimensión: 1-10
  ICE = Impact × Confidence × Ease

MoSCoW:
  Must have:   sin esto, el producto no funciona
  Should have: importante pero no crítico para el lanzamiento
  Could have:  deseable si hay capacidad
  Won't have:  no en esta iteración (explícitamente)
```

---

## 📖 Accesibilidad como Requerimiento del Producto

```
No es opcional — es parte de la definición de "terminado":

WCAG 2.1 Level AA (mínimo legal en muchos países):
  ✅ Contraste de texto: 4.5:1 para texto normal, 3:1 para grande
  ✅ Navegación completa por teclado
  ✅ Labels en todos los controles de formulario
  ✅ Texto alternativo en imágenes informativas
  ✅ No depender solo del color para comunicar información
  ✅ Video con captions/subtítulos
  ✅ Sin contenido que parpadee más de 3 veces/segundo

Herramientas de verificación:
  - axe DevTools (extensión Chrome) → auditoria automática
  - Lighthouse Accessibility → score 0-100
  - NVDA/VoiceOver → testing manual con screen reader
  - Keyboard-only navigation → testing manual

Beneficios adicionales de la accesibilidad:
  - SEO mejorado (headings, alt text, estructura semántica)
  - Mejor UX para todos (no solo usuarios con discapacidades)
  - Requisito legal en muchos sectores (educación, gobierno, salud)
```

---

## 📚 Referencias / References
- [Sprint: How to Solve Big Problems — Jake Knapp](https://www.thesprintbook.com/)
- [Continuous Discovery Habits — Teresa Torres](https://www.producttalk.org/2021/05/continuous-discovery-habits/)
- [Jobs to be Done — Clayton Christensen](https://hbr.org/2016/09/know-your-customers-jobs-to-be-done)
- [Nielsen Norman Group — Research Articles](https://www.nngroup.com/articles/)
- [Product Design Course — Google](https://design.google/)
