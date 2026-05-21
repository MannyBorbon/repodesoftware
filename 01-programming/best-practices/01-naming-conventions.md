# Naming Conventions / Convenciones de Nomenclatura

## 📌 Reglas para IA / AI Rules
- Usa nombres que se explican solos — si necesitas un comentario para describir el nombre, el nombre es malo
- Sé consistente con el estilo del lenguaje/proyecto — no mezcles camelCase y snake_case en el mismo codebase
- Los nombres de booleanos siempre con prefijo `is`, `has`, `can`, `should`

---

## 📖 Convenciones por lenguaje

### JavaScript / TypeScript
```typescript
// Variables y funciones → camelCase
const userAge = 25;
const totalPrice = calculateTotal(items);
function getUserById(id: string): User {}

// Clases e interfaces → PascalCase
class UserService {}
interface PaymentProcessor {}
type OrderStatus = 'pending' | 'completed';

// Constantes globales → SCREAMING_SNAKE_CASE
const MAX_RETRY_ATTEMPTS = 3;
const API_BASE_URL = 'https://api.example.com';
const DEFAULT_TIMEOUT_MS = 5000;

// Archivos → kebab-case
// user-service.ts, payment-processor.ts, order-status.ts

// Privados (prefijo _) — solo si la convención del proyecto lo usa
class OrderService {
  #orderId: string; // ES2022 private field (preferido)
  private _legacy: string; // TypeScript private (evitar en código nuevo)
}

// Booleanos → is/has/can/should
const isAuthenticated = true;
const hasPermission = user.role === 'admin';
const canEdit = isAuthenticated && hasPermission;
const shouldRetry = attemptCount < MAX_RETRY_ATTEMPTS;
```

### Python
```python
# Variables y funciones → snake_case
user_age = 25
total_price = calculate_total(items)
def get_user_by_id(user_id: str) -> User: ...

# Clases → PascalCase
class UserService: ...
class PaymentProcessor: ...

# Constantes → SCREAMING_SNAKE_CASE (a nivel de módulo)
MAX_RETRY_ATTEMPTS = 3
API_BASE_URL = "https://api.example.com"

# Archivos/módulos → snake_case
# user_service.py, payment_processor.py

# "Privados" → prefijo _
class OrderService:
    def __init__(self):
        self._internal_state = {}  # convención de privado
        self.__name_mangled = {}   # name mangling (muy raro usarlo)

# Booleanos → is/has/can
is_authenticated = True
has_permission = user.role == "admin"
```

### Go
```go
// Variables y funciones privadas → camelCase
userName := "Alice"
func getUserById(id string) (*User, error) {}

// Variables y funciones públicas (exportadas) → PascalCase
type UserService struct{}
func GetUserById(id string) (*User, error) {}

// Constantes → PascalCase (exportadas) o camelCase (privadas)
const MaxRetryAttempts = 3
const apiBaseURL = "https://api.example.com"

// Interfaces → sufijo -er cuando describen comportamiento
type Reader interface { Read(p []byte) (n int, err error) }
type UserRepository interface { FindById(id string) (*User, error) }
```

---

## 📖 Reglas universales

### Longitud de nombres
```
Variables de scope corto (1-2 líneas):   i, j, n, err, ok, ctx → aceptable
Variables de scope medio (función):       userName, orderId → descriptivo
Variables de scope amplio (clase/módulo): userRepository, paymentGateway → muy descriptivo
```

### Verbos para funciones
```
Obtener datos:    get, fetch, find, retrieve, load, read
Modificar datos:  set, update, save, write, store, persist
Crear datos:      create, build, make, generate, new, init
Eliminar datos:   delete, remove, clear, destroy, purge
Verificar:        is, has, can, check, validate, verify
Transformar:      parse, format, convert, transform, serialize
Enviar:           send, publish, emit, dispatch, notify
```

### Nombres que EVITAR
```
❌ Genéricos sin contexto: data, info, temp, obj, result, value, item
❌ Abreviaciones no estándar: usrMgr, procData, calcRes
❌ Nombres de un solo carácter fuera de loops matemáticos
❌ Nombres que incluyen el tipo: userList, nameString, isBoolean
❌ Números en nombres: user1, handler2, config_new
```

### Nombres que USAR
```
✅ Describe QUÉ es, no CÓMO se implementa: emailSender (no SMTPHandler)
✅ Usa términos del dominio: invoice, customer, subscription (no document, entity, record)
✅ Consistencia: si usas "User", no mezcles con "Member" o "Person" para lo mismo
```

---

## 📖 Archivos y directorios

```
Web projects (React, Node, etc.):
  components/    → PascalCase.tsx         (UserCard.tsx, OrderTable.tsx)
  hooks/         → camelCase con 'use'    (useAuth.ts, useOrders.ts)
  services/      → kebab-case.ts          (user-service.ts, auth-service.ts)
  utils/         → kebab-case.ts          (format-date.ts, validate-email.ts)
  types/         → kebab-case.ts          (user.types.ts, order.types.ts)
  tests/         → *.test.ts / *.spec.ts  (user-service.test.ts)

Python projects:
  modules/       → snake_case.py          (user_service.py, auth_handler.py)
  tests/         → test_*.py              (test_user_service.py)
  
Database:
  tables/        → snake_case plural      (users, order_items, payment_methods)
  columns/       → snake_case             (user_id, created_at, is_active)
  indexes/       → idx_table_column       (idx_users_email, idx_orders_user_id)
```

---

## 📚 Referencias / References
- [Google Style Guides](https://google.github.io/styleguide/)
- [Airbnb JavaScript Style Guide](https://github.com/airbnb/javascript)
- [PEP 8 — Python Style Guide](https://peps.python.org/pep-0008/)
- [Effective Go — Naming](https://go.dev/doc/effective_go#names)
