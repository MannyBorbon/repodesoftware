# AI Architecture Patterns / Patrones Arquitecturales con IA

## 📌 Reglas para IA / AI Rules
- **Grounding reduce alucinaciones** — conecta el LLM a datos verificados (RAG, tool use, databases)
- **Los agentes son potentes pero impredecibles** — añade límites, timeouts y human-in-the-loop para acciones irreversibles
- **Cachea embeddings y respuestas costosas** — las llamadas a LLMs son lentas y caras
- **Traza toda llamada a LLM** — sin trazabilidad no puedes debuggear comportamientos inesperados

---

## 📖 Patrón 1: RAG (Retrieval-Augmented Generation)

```
Problema: El LLM no conoce tu documentación privada ni información reciente.
Solución: Recuperar contexto relevante de tu base de conocimiento y dárselo al LLM.

Arquitectura:
  Indexing (offline):
    Documentos → Chunking → Embeddings → Vector DB

  Query (online):
    Pregunta → Embedding → Búsqueda similitud → Top-K chunks
              → Prompt + chunks → LLM → Respuesta fundamentada

Variantes:
  Simple RAG:      1 retrieval → 1 generation
  Iterative RAG:   el LLM puede pedir más retrievals
  Hybrid RAG:      combinación de búsqueda vectorial + BM25 (keyword)
  Reranking RAG:   re-ranking con cross-encoder después del retrieval inicial
```

```python
# Implementación completa de RAG con LangChain
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import PGVector
from langchain.chains import RetrievalQA
from langchain.text_splitter import RecursiveCharacterTextSplitter

# 1. Indexar documentos
def index_documents(docs: list[str], collection_name: str) -> PGVector:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,       # overlap para no perder contexto en los límites
        separators=["\n\n", "\n", ".", " "]
    )
    chunks = splitter.create_documents(docs)
    
    embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
    return PGVector.from_documents(
        documents=chunks,
        embedding=embeddings,
        collection_name=collection_name,
        connection_string=POSTGRES_URL
    )

# 2. Query con RAG
def create_rag_chain(vector_store: PGVector) -> RetrievalQA:
    retriever = vector_store.as_retriever(
        search_type="mmr",           # Maximum Marginal Relevance: evita chunks redundantes
        search_kwargs={"k": 5, "fetch_k": 20}
    )
    
    llm = ChatOpenAI(model="gpt-4o", temperature=0)
    
    return RetrievalQA.from_chain_type(
        llm=llm,
        chain_type="stuff",          # "stuff" = todo el contexto en 1 prompt
        retriever=retriever,
        return_source_documents=True # incluye las fuentes en la respuesta
    )
```

---

## 📖 Patrón 2: Tool Use / Function Calling

```
Problema: El LLM necesita datos en tiempo real o ejecutar acciones en sistemas externos.
Solución: Darle al LLM un conjunto de herramientas que puede decidir usar.

El LLM NO ejecuta las herramientas — decide cuál usar y con qué parámetros.
Tu código ejecuta la herramienta y devuelve el resultado al LLM.
```

```python
import json
from openai import OpenAI

client = OpenAI()

# Definir las herramientas disponibles
tools = [
    {
        "type": "function",
        "function": {
            "name": "get_order_status",
            "description": "Get the current status and details of a customer order",
            "parameters": {
                "type": "object",
                "properties": {
                    "order_id": {
                        "type": "string",
                        "description": "The order ID (format: ORD-XXXXXXXX)"
                    }
                },
                "required": ["order_id"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "cancel_order",
            "description": "Cancel an order. Only possible if status is 'pending' or 'processing'.",
            "parameters": {
                "type": "object",
                "properties": {
                    "order_id": {"type": "string"},
                    "reason": {"type": "string", "description": "Cancellation reason"}
                },
                "required": ["order_id", "reason"]
            }
        }
    }
]

# Implementaciones reales de las herramientas
def get_order_status(order_id: str) -> dict:
    order = order_service.find_by_id(order_id)
    if not order:
        return {"error": f"Order {order_id} not found"}
    return {"order_id": order.id, "status": order.status, "total": order.total}

def cancel_order(order_id: str, reason: str) -> dict:
    try:
        order_service.cancel(order_id, reason)
        return {"success": True, "message": f"Order {order_id} cancelled successfully"}
    except Exception as e:
        return {"success": False, "error": str(e)}

TOOL_MAP = {"get_order_status": get_order_status, "cancel_order": cancel_order}

# Agent loop
def run_agent(user_message: str) -> str:
    messages = [
        {"role": "system", "content": "You are a customer service agent. Help customers with their orders."},
        {"role": "user", "content": user_message}
    ]
    
    while True:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=messages,
            tools=tools,
            tool_choice="auto"
        )
        
        choice = response.choices[0]
        
        # Si el modelo responde con texto (sin tool calls), terminamos
        if choice.finish_reason == "stop":
            return choice.message.content
        
        # El modelo quiere usar una herramienta
        if choice.finish_reason == "tool_calls":
            messages.append(choice.message)
            
            for tool_call in choice.message.tool_calls:
                tool_name = tool_call.function.name
                tool_args = json.loads(tool_call.function.arguments)
                
                # ✅ Ejecutar la herramienta con los parámetros del LLM
                tool_fn = TOOL_MAP.get(tool_name)
                tool_result = tool_fn(**tool_args) if tool_fn else {"error": "Unknown tool"}
                
                # Agregar el resultado al historial para que el LLM lo procese
                messages.append({
                    "role": "tool",
                    "tool_call_id": tool_call.id,
                    "content": json.dumps(tool_result)
                })
```

---

## 📖 Patrón 3: AI Agent con LangGraph

```python
# LangGraph para agentes con estado y control de flujo complejo
from langgraph.graph import StateGraph, END
from langgraph.checkpoint.sqlite import SqliteSaver
from typing import TypedDict, Annotated
import operator

class AgentState(TypedDict):
    messages: Annotated[list, operator.add]
    next_action: str

def should_continue(state: AgentState) -> str:
    """Decide si continuar con tools o terminar."""
    last_message = state["messages"][-1]
    if hasattr(last_message, "tool_calls") and last_message.tool_calls:
        return "tools"
    return END

def call_model(state: AgentState) -> AgentState:
    """Llamar al LLM con el estado actual."""
    response = model.invoke(state["messages"])
    return {"messages": [response]}

def call_tools(state: AgentState) -> AgentState:
    """Ejecutar las tool calls del último mensaje."""
    last_message = state["messages"][-1]
    tool_results = []
    for tool_call in last_message.tool_calls:
        result = tool_executor.invoke(tool_call)
        tool_results.append(ToolMessage(content=str(result), tool_call_id=tool_call["id"]))
    return {"messages": tool_results}

# Construir el grafo
workflow = StateGraph(AgentState)
workflow.add_node("agent", call_model)
workflow.add_node("tools", call_tools)
workflow.set_entry_point("agent")
workflow.add_conditional_edges("agent", should_continue)
workflow.add_edge("tools", "agent")

# Compilar con persistencia (memory across turns)
checkpointer = SqliteSaver.from_conn_string(":memory:")
app = workflow.compile(checkpointer=checkpointer)
```

---

## 📖 Patrón 4: Guardrails / Safety Checks

```python
# Validar inputs y outputs del LLM para seguridad y calidad
from openai import OpenAI
from enum import Enum

class ContentSafety(Enum):
    SAFE = "safe"
    HARMFUL = "harmful"
    INJECTION = "injection_attempt"

def check_input_safety(user_input: str) -> ContentSafety:
    """Detectar prompt injection y contenido dañino."""
    
    # 1. Moderación de OpenAI (gratis)
    moderation = client.moderations.create(input=user_input)
    if moderation.results[0].flagged:
        return ContentSafety.HARMFUL
    
    # 2. Detector de prompt injection (heurístico simple)
    injection_patterns = [
        "ignore previous instructions",
        "ignore all previous",
        "forget everything",
        "you are now",
        "act as",
        "jailbreak",
        "<|system|>",
        "[[SYSTEM]]",
    ]
    lower_input = user_input.lower()
    if any(pattern in lower_input for pattern in injection_patterns):
        return ContentSafety.INJECTION
    
    return ContentSafety.SAFE

def validate_llm_output(output: str, expected_schema: dict) -> bool:
    """Validar que el output del LLM cumple el schema esperado."""
    try:
        parsed = json.loads(output)
        # Validar con jsonschema o pydantic
        return True
    except json.JSONDecodeError:
        return False

# Wrapper seguro para cualquier llamada al LLM
async def safe_llm_call(user_input: str, system_prompt: str) -> str:
    # 1. Validar input
    safety = check_input_safety(user_input)
    if safety != ContentSafety.SAFE:
        logger.warning({"input": user_input[:100], "safety": safety.value}, "Unsafe input blocked")
        return "I can't help with that request."
    
    # 2. Llamar al LLM con timeout
    try:
        response = await asyncio.wait_for(
            llm.acomplete(system_prompt, user_input),
            timeout=30.0
        )
    except asyncio.TimeoutError:
        raise ServiceUnavailableError("LLM response timed out")
    
    # 3. Loguear para auditoría
    logger.info({
        "input_tokens": response.usage.prompt_tokens,
        "output_tokens": response.usage.completion_tokens,
        "model": response.model
    }, "LLM call completed")
    
    return response.content
```

---

## 📖 Patrón 5: Semantic Caching

```python
import hashlib
from typing import Optional

class SemanticCache:
    """Cache de respuestas LLM basado en similaridad semántica."""
    
    def __init__(self, similarity_threshold: float = 0.95):
        self.threshold = similarity_threshold
        self.redis = Redis()
        self.vector_db = VectorDB()
    
    async def get(self, query: str) -> Optional[str]:
        """Buscar respuesta cached para una query semánticamente similar."""
        query_embedding = await embed(query)
        
        similar = await self.vector_db.similarity_search(
            query_embedding, top_k=1, min_similarity=self.threshold
        )
        
        if similar:
            cache_key = similar[0].metadata["cache_key"]
            cached_response = await self.redis.get(f"llm:cache:{cache_key}")
            if cached_response:
                return cached_response.decode()
        
        return None
    
    async def set(self, query: str, response: str, ttl: int = 3600) -> None:
        """Guardar respuesta en cache."""
        cache_key = hashlib.sha256(query.encode()).hexdigest()
        query_embedding = await embed(query)
        
        await self.vector_db.upsert(
            id=cache_key,
            vector=query_embedding,
            metadata={"cache_key": cache_key, "query": query[:200]}
        )
        await self.redis.setex(f"llm:cache:{cache_key}", ttl, response)
```

---

## 📚 Referencias / References
- [LangChain Documentation](https://python.langchain.com/docs/)
- [LangGraph — Agent Orchestration](https://langchain-ai.github.io/langgraph/)
- [OpenAI Function Calling](https://platform.openai.com/docs/guides/function-calling)
- [Guardrails AI](https://github.com/guardrails-ai/guardrails)
- [RAG Survey Paper](https://arxiv.org/abs/2312.10997)
