# Python

## 📌 Reglas para IA / AI Rules
- Usa siempre **type hints** (Python 3.5+) en funciones públicas
- Usa **context managers** (`with`) para recursos: archivos, conexiones, locks
- Prefiere **list/dict comprehensions** sobre loops para transformaciones simples
- Usa **dataclasses** o **Pydantic** para modelos de datos estructurados

---

## 📖 Type Hints y Typing
```python
from typing import Optional, Union, List, Dict, Tuple, Callable, TypeVar
from collections.abc import Sequence, Mapping

# ✅ Type hints completos
def get_user_by_email(email: str) -> Optional[dict]:
    ...

def process_items(
    items: List[str],
    transform: Callable[[str], str],
    config: Dict[str, Union[str, int]]
) -> List[str]:
    return [transform(item) for item in items]

# Python 3.10+ — union con |
def parse_value(value: str | int | None) -> str:
    if value is None:
        return ''
    return str(value)

# TypeVar para funciones genéricas
T = TypeVar('T')
def first(items: Sequence[T]) -> Optional[T]:
    return items[0] if items else None
```

---

## 📖 Dataclasses y Pydantic

```python
# dataclass — modelo de datos simple con validación básica
from dataclasses import dataclass, field
from datetime import datetime

@dataclass
class User:
    id: str
    name: str
    email: str
    role: str = 'user'
    created_at: datetime = field(default_factory=datetime.utcnow)
    tags: List[str] = field(default_factory=list)
    
    def __post_init__(self):
        if not self.email or '@' not in self.email:
            raise ValueError(f'Invalid email: {self.email}')
        self.email = self.email.lower()

# Pydantic — validación automática con tipos
from pydantic import BaseModel, EmailStr, validator, Field

class UserCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    age: int = Field(..., ge=0, le=150)
    role: str = Field(default='user')
    
    @validator('name')
    def name_must_not_be_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError('Name cannot be empty or whitespace only')
        return v.strip()
    
    class Config:
        str_strip_whitespace = True
```

---

## 📖 Context Managers

```python
# ✅ Siempre usa with para recursos
with open('file.txt', 'r', encoding='utf-8') as f:
    content = f.read()

# ✅ Múltiples recursos en un solo with
with open('input.txt') as infile, open('output.txt', 'w') as outfile:
    outfile.write(infile.read().upper())

# ✅ Context manager personalizado con contextlib
from contextlib import contextmanager
import psycopg2

@contextmanager
def get_db_connection(dsn: str):
    conn = psycopg2.connect(dsn)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

with get_db_connection(DSN) as conn:
    with conn.cursor() as cursor:
        cursor.execute("SELECT * FROM users")
```

---

## 📖 Comprehensions y Generators

```python
# List comprehension
squares = [x**2 for x in range(10)]
even_squares = [x**2 for x in range(10) if x % 2 == 0]

# Dict comprehension
user_by_id = {user.id: user for user in users}

# Set comprehension
unique_domains = {email.split('@')[1] for email in emails}

# Generator expression — lazy, eficiente en memoria
total = sum(x**2 for x in range(1_000_000))  # no crea lista en memoria

# Generator function — procesa millones de filas sin cargar todo en RAM
def read_csv_rows(filepath: str):
    with open(filepath, encoding='utf-8') as f:
        header = next(f).strip().split(',')
        for line in f:
            yield dict(zip(header, line.strip().split(',')))

for row in read_csv_rows('large_file.csv'):
    process(row)
```

---

## 📖 Error Handling

```python
# ✅ Excepciones específicas del dominio
class UserNotFoundError(ValueError):
    def __init__(self, user_id: str):
        super().__init__(f"User '{user_id}' not found")
        self.user_id = user_id

class DatabaseConnectionError(RuntimeError):
    def __init__(self, host: str, port: int, reason: str):
        super().__init__(f"Cannot connect to {host}:{port} — {reason}")

# ✅ Manejo específico por tipo
def get_user(user_id: str) -> User:
    try:
        return db.query(User).filter_by(id=user_id).one()
    except NoResultFound:
        raise UserNotFoundError(user_id)
    except OperationalError as e:
        raise DatabaseConnectionError(DB_HOST, DB_PORT, str(e)) from e

# ✅ Logging con contexto
import logging

logger = logging.getLogger(__name__)

def process_payment(payment_id: str) -> None:
    logger.info("Processing payment", extra={"payment_id": payment_id})
    try:
        result = payment_service.charge(payment_id)
        logger.info("Payment successful", extra={"payment_id": payment_id, "result": result})
    except InsufficientFundsError:
        logger.warning("Payment declined: insufficient funds", extra={"payment_id": payment_id})
        raise
    except Exception as e:
        logger.error("Unexpected payment error", extra={"payment_id": payment_id}, exc_info=True)
        raise
```

---

## 📖 Patrones de Python Idiomático

```python
# ✅ Unpacking
first, *rest = items
a, b = b, a  # swap sin variable temporal

# ✅ enumerate sobre range(len())
for index, item in enumerate(items, start=1):
    print(f"{index}. {item}")

# ✅ zip para iterar múltiples iterables
for name, score in zip(names, scores):
    print(f"{name}: {score}")

# ✅ defaultdict para contar
from collections import defaultdict, Counter

word_count = Counter(words)
most_common = word_count.most_common(10)

group_by_role = defaultdict(list)
for user in users:
    group_by_role[user.role].append(user)

# ✅ walrus operator (Python 3.8+)
while chunk := file.read(8192):
    process(chunk)
```

---

## ❌ Anti-Patrones Python

- 🔴 **Mutable default arguments**: `def f(items=[])` → usa `def f(items=None): items = items or []`
- 🔴 **Bare except**: `except:` atrapa `SystemExit`, `KeyboardInterrupt` — usa `except Exception:`
- 🔴 **Comparar con `== None`** → siempre `is None` o `is not None`
- 🔴 **`import *`** → imports no rastreables, colisiones de nombres
- 🟠 **Sin type hints en funciones públicas** — reduce mantenibilidad
- 🟠 **Acceso a dict sin `.get()`**: `d['key']` puede KeyError → usa `d.get('key', default)`
- 🟡 **`print()` para debugging en producción** → usa `logging`

---

## 📚 Referencias / References
- [Python Official Docs](https://docs.python.org/3/)
- [PEP 8 — Style Guide](https://peps.python.org/pep-0008/)
- [Real Python Tutorials](https://realpython.com/)
- [Fluent Python — Luciano Ramalho](https://www.oreilly.com/library/view/fluent-python-2nd/9781492056348/)
- [Pydantic Documentation](https://docs.pydantic.dev/)
