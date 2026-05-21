# LLM Fundamentals / Fundamentos de Modelos de Lenguaje

## 📌 Reglas para IA / AI Rules
- **Los LLMs predicen el siguiente token**, no "piensan" — diseña prompts que hagan la tarea explícita
- **Context window es limitado y costoso** — optimiza qué información incluyes en el contexto
- **Las alucinaciones son inevitables** — valida siempre outputs críticos con fuentes externas
- **La temperatura controla creatividad vs. determinismo** — usa 0 para tareas exactas, 0.7+ para generación creativa

---

## 📖 Cómo funcionan los LLMs

### Tokenización
```
Los LLMs no procesan caracteres ni palabras — procesan TOKENS.
Un token ≈ 0.75 palabras en inglés ≈ 0.5 palabras en español (los idiomas no-ingleses son menos eficientes)

Ejemplos de tokenización (GPT-4):
  "Hello"          → 1 token
  "Hello world"    → 2 tokens
  "authentication" → 1 token
  "autenticación"  → 3 tokens  ← más tokens = más costo
  "1234567890"     → 4 tokens
  " " (espacio)    → parte del token siguiente

Implicaciones prácticas:
  - Los prompts en inglés son ~30% más baratos que en español
  - Los números grandes consumen muchos tokens
  - El contexto máximo (context window) se mide en tokens
  - El precio de las APIs se cobra por tokens (input + output)

Tiktoken (OpenAI) para contar tokens:
  import tiktoken
  enc = tiktoken.encoding_for_model("gpt-4")
  tokens = enc.encode("Tu texto aquí")
  print(f"Tokens: {len(tokens)}")
```

### Embeddings
```
Los embeddings transforman texto en vectores numéricos que capturan significado semántico.

  "king" → [0.2, -0.4, 0.7, ...]  (1536 dimensiones en text-embedding-3-small)
  "queen" → [0.18, -0.38, 0.72, ...]  ← similar a king
  "car" → [-0.5, 0.1, -0.2, ...]   ← muy diferente

Propiedad famosa:
  vec("king") - vec("man") + vec("woman") ≈ vec("queen")

Casos de uso:
  - Búsqueda semántica (encontrar documentos por significado, no por palabras exactas)
  - Clustering de contenido similar
  - Clasificación de texto
  - Sistemas de recomendación
  - RAG (Retrieval-Augmented Generation)
```

### Self-Attention y Transformers
```
El mecanismo de atención permite al modelo relacionar cualquier token con cualquier otro token
en la misma secuencia, independientemente de la distancia.

"El banco donde me senté estaba cerca del banco que da préstamos"
  ↑ El modelo entiende que los dos "banco" tienen significados diferentes
    basándose en el contexto completo de la oración.

Esto es lo que hace a los LLMs mejores que los modelos anteriores (RNN, LSTM)
para entender texto largo con referencias lejanas.
```

---

## 📖 Parámetros Clave de las APIs

```python
import openai

response = openai.chat.completions.create(
    model="gpt-4o",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user",   "content": "Explain quantum computing in simple terms"}
    ],
    
    # Parámetros clave:
    temperature=0.7,      # 0.0 = determinístico, 2.0 = muy aleatorio
                          # Para código/datos: 0.0-0.2
                          # Para texto creativo: 0.7-1.0
    
    max_tokens=1000,      # Límite de tokens en la respuesta
                          # Cuidado: si el modelo llega al límite, corta la respuesta
    
    top_p=1.0,            # Nucleus sampling: considera los tokens cuya probabilidad
                          # acumulada es <= top_p. Alternativa a temperature.
    
    frequency_penalty=0,  # Penaliza repetición de tokens ya usados (-2.0 a 2.0)
    presence_penalty=0,   # Penaliza hablar de los mismos temas (-2.0 a 2.0)
    
    seed=42,              # Para reproducibilidad (no garantiza outputs idénticos)
    
    response_format={"type": "json_object"},  # Fuerza output JSON (GPT-4+)
    
    stream=True,          # Streaming para UX mejor (muestra tokens a medida que se generan)
)
```

---

## 📖 Context Window — Gestión Eficiente

```
Modelos y sus context windows (2024):
  GPT-4o:              128,000 tokens  (~96,000 palabras en inglés)
  GPT-4o-mini:         128,000 tokens
  Claude 3.5 Sonnet:   200,000 tokens
  Claude 3 Opus:       200,000 tokens
  Gemini 1.5 Pro:    1,000,000 tokens
  Llama 3.1 405B:      128,000 tokens

Regla de oro: cuanto más largo el contexto, más lenta y costosa la inferencia.
El modelo paga atención a TODO el contexto en cada token generado.

Estrategias para context windows grandes:
  1. Truncar contexto: solo incluir la información más relevante
  2. Summarization: resumir el historial de conversación anterior
  3. RAG: recuperar solo los chunks relevantes de una base de conocimiento grande
  4. Sliding window: mantener solo los últimos N mensajes del historial
```

```typescript
// Gestión de historial de conversación con límite de tokens
import { encoding_for_model } from 'tiktoken';

const enc = encoding_for_model('gpt-4o');

function truncateHistory(
  messages: Message[],
  maxTokens: number = 100_000
): Message[] {
  let totalTokens = 0;
  const truncated: Message[] = [];
  
  // Siempre incluir el system message
  const systemMsg = messages.find(m => m.role === 'system');
  if (systemMsg) {
    totalTokens += enc.encode(systemMsg.content).length;
    truncated.push(systemMsg);
  }
  
  // Agregar mensajes del más reciente al más antiguo
  const chatMessages = messages.filter(m => m.role !== 'system').reverse();
  for (const msg of chatMessages) {
    const msgTokens = enc.encode(msg.content).length + 4; // overhead por mensaje
    if (totalTokens + msgTokens > maxTokens) break;
    totalTokens += msgTokens;
    truncated.unshift(msg);
  }
  
  return truncated;
}
```

---

## 📖 Modelos — Cuándo usar cada uno

```
GPT-4o (OpenAI):
  ✅ Tareas complejas de razonamiento
  ✅ Generación de código avanzado
  ✅ Análisis de imágenes (multimodal)
  ❌ Precio alto ($2.50/1M input tokens)

GPT-4o-mini (OpenAI):
  ✅ Tareas simples y moderadas
  ✅ Alto volumen de requests
  ✅ Precio bajo ($0.15/1M input tokens)
  ❌ Menos capaz en razonamiento complejo

Claude 3.5 Sonnet (Anthropic):
  ✅ Escritura y análisis de texto
  ✅ Seguimiento de instrucciones precisas
  ✅ Context window de 200k tokens
  ✅ Excelente en código

Claude 3 Haiku (Anthropic):
  ✅ Velocidad máxima, precio mínimo
  ✅ Tareas de clasificación y extracción simple

Gemini 1.5 Pro (Google):
  ✅ Context window de 1M tokens (documentos enteros)
  ✅ Multimodal (texto, imagen, audio, video)
  ✅ Grounding con Google Search

Llama 3.1 (Meta, Open Source):
  ✅ Self-hosted (datos no salen de tu infraestructura)
  ✅ Sin costo por token
  ✅ Fine-tuning posible
  ❌ Requiere infraestructura GPU propia
```

---

## 📖 Alucinaciones — Mitigación

```
Tipos de alucinaciones:
  Factual: afirmar hechos incorrectos como verdaderos
    "La Torre Eiffel fue construida en 1875" (fue en 1887-1889)
  
  Referencial: citar papers, libros o URLs que no existen
  
  Code hallucination: usar APIs/funciones que no existen
    "Usa dict.merge(other) para combinar diccionarios en Python" (no existe)
  
  Conflation: mezclar información de diferentes fuentes incorrectamente

Estrategias de mitigación:
  1. RAG: grounded answers en documentos verificados
  2. Tool use: dar acceso al modelo a herramientas de búsqueda real
  3. Self-consistency: generar N respuestas y elegir la más frecuente
  4. Chain of Thought: pedir razonamiento paso a paso reduce errores
  5. Verificación externa: validar claims con fuentes autorizadas
  6. Pedir citas: "Cita la fuente exacta de donde sacas esto"
```

---

## 📚 Referencias / References
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [Anthropic Claude Documentation](https://docs.anthropic.com/)
- [Attention Is All You Need (paper original de Transformers)](https://arxiv.org/abs/1706.03762)
- [The Illustrated Transformer — Jay Alammar](https://jalammar.github.io/illustrated-transformer/)
- [Tiktoken — Token counter](https://github.com/openai/tiktoken)
