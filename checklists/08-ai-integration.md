# Checklist: AI Integration / Integración de IA

> Usar cuando se integra cualquier LLM, API de IA, o componente de ML en una aplicación.

---

## ✅ Diseño y Arquitectura

- [ ] El propósito de la IA está claramente definido (qué problema resuelve, qué no resuelve)
- [ ] Existe un fallback si la IA falla (mensaje de error útil, opción manual, degradación graceful)
- [ ] Los outputs de la IA pasan por validación antes de usarse en lógica crítica
- [ ] Las alucinaciones son aceptables en este contexto o hay validación para mitigarlas
- [ ] El costo estimado por usuario/request está calculado y es sostenible
- [ ] El modelo seleccionado es el apropiado (no usar GPT-4o donde GPT-4o-mini es suficiente)

---

## ✅ Seguridad

- [ ] Las API keys están en variables de entorno / Secrets Manager (nunca en código)
- [ ] Los inputs del usuario se validan ANTES de enviarse al LLM (tamaño máximo, caracteres)
- [ ] Existe protección contra prompt injection (separar instrucciones de contenido del usuario)
- [ ] Los outputs del LLM se sanitizan antes de renderizar en HTML (XSS via IA)
- [ ] Si el LLM tiene acceso a herramientas, estas tienen permisos mínimos
- [ ] Las acciones irreversibles requieren confirmación humana antes de ejecutarse
- [ ] Los datos sensibles (PII, contraseñas, tokens) no se envían al LLM

---

## ✅ Privacidad y Datos

- [ ] Los usuarios saben que sus datos se envían a un servicio de IA de terceros
- [ ] La política de privacidad incluye el uso de IA y qué datos se procesan
- [ ] Los datos enviados al LLM están en la política de retención del proveedor (OpenAI, Anthropic)
- [ ] Los datos PII se anonimizan o tokenizan antes de enviar al LLM si es posible
- [ ] Se ha evaluado si el contrato con el proveedor cumple con GDPR/CCPA

---

## ✅ Calidad y Evaluación

- [ ] Hay un dataset de evaluación (eval set) con casos de prueba representativos
- [ ] Los prompts están bajo control de versiones
- [ ] Existe un proceso para detectar regresiones cuando se cambia el modelo o el prompt
- [ ] Los outputs de baja calidad tienen un mecanismo de feedback (thumbs down, flag)
- [ ] Hay logging de inputs y outputs para análisis y mejora continua
- [ ] Los casos de fallo conocidos (edge cases) están documentados

---

## ✅ Observabilidad y Costos

- [ ] Todas las llamadas al LLM están trazadas (LangSmith, Langfuse, o similar)
- [ ] Los tokens usados (input + output) se loguean por request
- [ ] Hay alertas de costo si el gasto supera un umbral mensual
- [ ] El costo real por usuario activo está siendo monitoreado
- [ ] La latencia P95 del LLM está dentro de los SLOs de la aplicación
- [ ] Los errores del LLM API (rate limits, timeouts, 5xx) tienen alertas

---

## ✅ UX para IA

- [ ] El usuario sabe que está interactuando con IA (disclosure explícito)
- [ ] Hay un indicador de loading claro (streaming o spinner durante la generación)
- [ ] Los outputs largos usan streaming (no esperar todo el response antes de mostrar)
- [ ] Los errores del LLM tienen mensajes útiles para el usuario (no "Error 500")
- [ ] Si el LLM no puede responder, la UI lo comunica claramente y sugiere alternativas
- [ ] El usuario puede regenerar o editar las respuestas de la IA

---

## ✅ Rate Limiting y Resiliencia

- [ ] Las llamadas al LLM tienen timeout configurado (nunca esperar infinitamente)
- [ ] Hay retry con exponential backoff para rate limits (429) y errores temporales (503)
- [ ] Existe un circuit breaker si el proveedor de IA está caído
- [ ] Hay un fallback a un modelo más barato/rápido si el primario está sobrecargado
- [ ] El semantic cache está configurado para respuestas repetitivas (reduce costos y latencia)

---

## ✅ RAG Específico (si aplica)

- [ ] El chunking strategy es apropiado para el tipo de documentos
- [ ] Los embeddings se regeneran cuando los documentos source cambian
- [ ] La búsqueda semántica tiene un threshold de similaridad mínimo
- [ ] Las respuestas incluyen las fuentes de donde se extrajo la información
- [ ] Se mide el recall@k periódicamente para detectar degradación del retrieval
- [ ] Los documentos PII en la base de conocimiento están identificados y controlados
