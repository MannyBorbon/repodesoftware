# AI Engineering & MLOps

## 📌 Reglas para IA / AI Rules
- **Monitorea data drift** — los modelos degradan cuando los datos de producción divergen de los de entrenamiento
- **Versiona modelos y datos** — reproducibilidad total: mismo código + mismo modelo + mismos datos = mismo resultado
- **LLM en producción necesita rate limiting, retry y fallback** — las APIs de LLM fallan y tienen latencias variables
- **Evalúa continuamente** — el rendimiento de un LLM no es estático; los updates del proveedor cambian el comportamiento

---

## 📖 Observabilidad de LLMs en Producción

```python
# LangSmith / Langfuse para tracing de llamadas LLM
import langfuse
from langfuse.decorators import observe, langfuse_context

lf = langfuse.Langfuse(
    public_key=LANGFUSE_PUBLIC_KEY,
    secret_key=LANGFUSE_SECRET_KEY,
)

@observe(name="rag_query")  # Tracing automático de la función
async def answer_question(user_question: str, user_id: str) -> str:
    # El trace captura automáticamente:
    # - Input/output
    # - Tokens usados
    # - Latencia
    # - Costo estimado
    
    langfuse_context.update_current_observation(
        metadata={"user_id": user_id, "question_length": len(user_question)},
        tags=["rag", "production"]
    )
    
    # Recuperar contexto
    chunks = await vector_db.search(await embed(user_question), top_k=5)
    
    langfuse_context.update_current_observation(
        metadata={"chunks_retrieved": len(chunks)}
    )
    
    # Llamar al LLM
    response = await llm.complete(
        system_prompt=RAG_SYSTEM_PROMPT,
        user_message=f"Context: {format_chunks(chunks)}\n\nQuestion: {user_question}"
    )
    
    # Score de calidad (para evaluación asíncrona)
    langfuse_context.score_current_observation(
        name="response_length",
        value=len(response)
    )
    
    return response

# Ver en dashboard: latencia p50/p95, tokens/request, costo/día,
# distribución de scores, traces con error
```

---

## 📖 Manejo Robusto de APIs de LLM

```python
import asyncio
import time
from typing import Optional
import openai

class RobustLLMClient:
    """Cliente LLM con retry, fallback y circuit breaker."""
    
    def __init__(self):
        self.primary = openai.AsyncOpenAI()
        self.fallback = anthropic.AsyncAnthropic()
        self._failure_count = 0
        self._last_failure_time = 0
        self.CIRCUIT_THRESHOLD = 5
        self.CIRCUIT_TIMEOUT = 60
    
    def _is_circuit_open(self) -> bool:
        if self._failure_count >= self.CIRCUIT_THRESHOLD:
            if time.time() - self._last_failure_time < self.CIRCUIT_TIMEOUT:
                return True
            self._failure_count = 0  # Reset after timeout
        return False
    
    async def complete(
        self,
        messages: list,
        model: str = "gpt-4o",
        max_retries: int = 3,
        temperature: float = 0.7
    ) -> str:
        # Si el circuit está abierto, ir directamente al fallback
        if self._is_circuit_open():
            logger.warning("Primary LLM circuit open, using fallback")
            return await self._fallback_complete(messages)
        
        last_error = None
        for attempt in range(max_retries):
            try:
                response = await self.primary.chat.completions.create(
                    model=model,
                    messages=messages,
                    temperature=temperature,
                    timeout=30.0
                )
                self._failure_count = 0  # Reset on success
                return response.choices[0].message.content
                
            except openai.RateLimitError as e:
                # Espera exponencial para rate limits
                wait_time = (2 ** attempt) + (0.1 * attempt)
                logger.warning({"attempt": attempt, "wait": wait_time}, "Rate limited, retrying")
                await asyncio.sleep(wait_time)
                last_error = e
                
            except openai.APIError as e:
                self._failure_count += 1
                self._last_failure_time = time.time()
                logger.error({"attempt": attempt, "error": str(e)}, "LLM API error")
                last_error = e
                if attempt < max_retries - 1:
                    await asyncio.sleep(2 ** attempt)
        
        # Todos los retries fallaron → usar fallback
        logger.error({"last_error": str(last_error)}, "All retries failed, using fallback")
        return await self._fallback_complete(messages)
    
    async def _fallback_complete(self, messages: list) -> str:
        """Claude como fallback de GPT-4."""
        response = await self.fallback.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=2048,
            messages=messages
        )
        return response.content[0].text
```

---

## 📖 Fine-Tuning — Cuándo y Cómo

```
Cuándo hacer fine-tuning vs. prompt engineering:

Usar SOLO prompt engineering cuando:
  ✅ La tarea se puede describir con ejemplos en el prompt
  ✅ < 100 ejemplos de entrenamiento disponibles
  ✅ El modelo base ya entiende el dominio

Considerar fine-tuning cuando:
  ✅ > 1000 ejemplos de alta calidad disponibles
  ✅ El formato de output es muy específico y consistente
  ✅ El contexto es demasiado grande para el prompt (terminología muy específica)
  ✅ Costos de inference son altos (fine-tune gpt-4o-mini puede reemplazar gpt-4o)
  ✅ Latencia < 500ms es requisito (modelos más pequeños fine-tuned)

Fine-tuning con OpenAI:
```

```python
import openai
import json

# 1. Preparar dataset en formato JSONL
training_data = [
    {
        "messages": [
            {"role": "system", "content": "You extract order information from emails."},
            {"role": "user", "content": "Dear team, order #12345 for 50 units of SKU-001..."},
            {"role": "assistant", "content": '{"order_id": "12345", "quantity": 50, "sku": "SKU-001"}'}
        ]
    },
    # ... mínimo 10 ejemplos, recomendado 50-100+
]

with open("training.jsonl", "w") as f:
    for item in training_data:
        f.write(json.dumps(item) + "\n")

# 2. Subir dataset
client = openai.OpenAI()
file = client.files.create(file=open("training.jsonl", "rb"), purpose="fine-tune")

# 3. Crear fine-tuning job
job = client.fine_tuning.jobs.create(
    training_file=file.id,
    model="gpt-4o-mini-2024-07-18",
    hyperparameters={"n_epochs": 3}  # default es "auto"
)

# 4. Monitorear
while True:
    status = client.fine_tuning.jobs.retrieve(job.id)
    print(f"Status: {status.status}")
    if status.status in ["succeeded", "failed"]:
        break
    time.sleep(60)

# 5. Usar el modelo fine-tuned
response = client.chat.completions.create(
    model=status.fine_tuned_model,  # "ft:gpt-4o-mini:org:custom:id"
    messages=[{"role": "user", "content": "Extract order info: ..."}]
)
```

---

## 📖 Monitoreo de Data Drift

```python
# Detectar cuando los datos de producción divergen del training
from evidently import ColumnMapping
from evidently.report import Report
from evidently.metrics import DataDriftTable, DatasetDriftMetric

# Para datos tabulares (ML clásico)
def check_data_drift(reference_df: pd.DataFrame, current_df: pd.DataFrame) -> bool:
    report = Report(metrics=[
        DatasetDriftMetric(),
        DataDriftTable()
    ])
    report.run(
        reference_data=reference_df,
        current_data=current_df,
        column_mapping=ColumnMapping(target='label', prediction='predicted_label')
    )
    results = report.as_dict()
    drift_detected = results['metrics'][0]['result']['dataset_drift']
    
    if drift_detected:
        logger.warning({"drift_score": results['metrics'][0]['result']['share_of_drifted_columns']},
                      "Data drift detected — consider retraining")
    return drift_detected

# Para LLMs: monitorear embedding drift
async def check_embedding_drift(recent_queries: list[str], baseline_queries: list[str]) -> float:
    """Calcula la distancia promedio entre el centroide de queries recientes y el baseline."""
    recent_embeddings = [await embed(q) for q in recent_queries]
    baseline_embeddings = [await embed(q) for q in baseline_queries]
    
    recent_centroid = np.mean(recent_embeddings, axis=0)
    baseline_centroid = np.mean(baseline_embeddings, axis=0)
    
    drift = 1 - cosine_similarity(recent_centroid, baseline_centroid)
    
    if drift > 0.1:  # threshold a ajustar según el dominio
        logger.warning({"drift": drift}, "Embedding drift detected")
    
    return drift
```

---

## 📖 Evaluación de LLMs — LLM-as-Judge

```python
# Usar un LLM para evaluar la calidad de respuestas de otro LLM
# (más escalable que evaluación humana)

JUDGE_PROMPT = """
You are evaluating the quality of an AI assistant's response.

User question: {question}
AI response: {response}
Reference answer (ground truth): {reference}

Score the response from 1 to 5 on each dimension:
- Accuracy (1-5): Is the information correct?
- Completeness (1-5): Does it cover all aspects of the question?
- Clarity (1-5): Is it clear and well-structured?
- Faithfulness (1-5): Is every claim supported by the provided context?

Return JSON: {{"accuracy": N, "completeness": N, "clarity": N, "faithfulness": N, "overall": N, "reasoning": "..."}}
"""

async def evaluate_response(question: str, response: str, reference: str) -> dict:
    result = await judge_llm.complete(JUDGE_PROMPT.format(
        question=question,
        response=response,
        reference=reference
    ))
    return json.loads(result)

# Ejecutar evaluación en un dataset de test periódicamente
async def run_eval_suite(test_cases: list, rag_chain) -> dict:
    scores = []
    for case in test_cases:
        response = await rag_chain.query(case['question'])
        score = await evaluate_response(case['question'], response, case['expected_answer'])
        scores.append(score)
    
    avg_scores = {k: np.mean([s[k] for s in scores]) for k in ['accuracy', 'completeness', 'clarity']}
    logger.info(avg_scores, "Eval suite completed")
    return avg_scores
```

---

## 📚 Referencias / References
- [LangSmith — LLM Observability](https://smith.langchain.com/)
- [Langfuse — Open Source LLM Observability](https://langfuse.com/)
- [OpenAI Fine-Tuning Guide](https://platform.openai.com/docs/guides/fine-tuning)
- [Evidently AI — ML Monitoring](https://www.evidentlyai.com/)
- [RAGAS — RAG Evaluation](https://github.com/explodinggradients/ragas)
- [MLflow — Experiment Tracking](https://mlflow.org/)
