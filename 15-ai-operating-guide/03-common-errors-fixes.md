# Errores Comunes y sus Fixes Definitivos / Common Errors & Definitive Fixes

> Catálogo de errores frecuentes: causa raíz real, síntoma visible, y fix que resuelve para siempre.

---

## 🔴 JavaScript / TypeScript

### `Cannot read properties of undefined (reading 'X')`
```
SÍNTOMA:  TypeError: Cannot read properties of undefined (reading 'map')
CAUSA:    Intentas acceder a una propiedad de un valor que es undefined/null
          en este momento (puede ser porque la data no llegó aún, o nunca llega)

DIAGNÓSTICO:
  1. ¿Qué variable es undefined? (leer el stack trace, la línea exacta)
  2. ¿Por qué es undefined? (¿no llegó aún? ¿la API devolvió null? ¿typo en el nombre?)
  3. ¿Cuándo debería tener valor?

FIXES por causa:
```
```typescript
// Causa A: dato asíncrono que aún no llegó
// ❌ Acceso antes de cargar
const users = await fetchUsers();  // puede retornar null si falla
users.map(u => u.name);           // crash si users es null

// ✅ Fix: valor por defecto + guardas
const users = (await fetchUsers()) ?? [];
users.map(u => u.name);  // seguro

// Causa B: acceso a propiedad de objeto anidado
// ❌ Sin guardar el path
const city = user.address.city;  // crash si address es undefined

// ✅ Fix: optional chaining
const city = user?.address?.city ?? 'Unknown';

// Causa C: estado inicial en React
// ❌ Sin estado inicial
const [user, setUser] = useState();
return <div>{user.name}</div>;  // crash en render inicial

// ✅ Fix: estado inicial apropiado
const [user, setUser] = useState<User | null>(null);
return <div>{user?.name ?? 'Loading...'}</div>;
```

---

### `async/await: Promise returned instead of value`
```
SÍNTOMA:  La función retorna [object Promise] o undefined en lugar del valor esperado
CAUSA:    Falta await en una función async, o se olvidó async en la función que usa await
```
```typescript
// ❌ Falta async en la función contenedora
function getUser(id: string) {  // ← no es async
  return await db.findUser(id); // SyntaxError o retorna Promise sin resolver
}

// ❌ Falta await en la llamada
async function processOrder() {
  const user = getUser('123'); // ← falta await, user = Promise<User>
  console.log(user.name);      // undefined — user no está resuelto
}

// ✅ Fix completo
async function getUser(id: string): Promise<User> {
  return await db.findUser(id);
}

async function processOrder(): Promise<void> {
  const user = await getUser('123'); // ✅ resuelto
  console.log(user.name);
}
```

---

### `Maximum update depth exceeded` (React)
```
SÍNTOMA:  "Maximum update depth exceeded. This can happen when a component 
           calls setState inside useEffect without a dependency array or 
           with incorrect dependencies."
CAUSA:    Un useEffect tiene un setState que actualiza una dependencia
          que está en el array de deps, creando un loop infinito
```
```typescript
// ❌ Loop infinito: count cambia → effect se ejecuta → count cambia → ...
useEffect(() => {
  setCount(count + 1); // setCount actualiza count → effect se re-ejecuta
}, [count]);           // count está en deps

// ✅ Fix A: usar función de actualización (no necesita count en deps)
useEffect(() => {
  setCount(prev => prev + 1); // no necesita count como dep
}, []); // ejecuta solo una vez

// ✅ Fix B: separar el efecto con una condición de salida
useEffect(() => {
  if (count < 5) {  // condición de parada
    setCount(count + 1);
  }
}, [count]);

// ✅ Fix C: si el efecto depende de una función que se recrea cada render
// Memoizar la función
const fetchData = useCallback(async () => {
  const data = await api.get('/data');
  setData(data);
}, []); // deps vacías si la función no depende de estado/props

useEffect(() => {
  fetchData();
}, [fetchData]); // fetchData es estable gracias a useCallback
```

---

## 🔴 Python

### `AttributeError: 'NoneType' object has no attribute 'X'`
```
SÍNTOMA:  AttributeError: 'NoneType' object has no attribute 'user_id'
CAUSA:    Una función retornó None (query sin resultado, API falló, lógica incorrecta)
          y se accedió a una propiedad sin verificar
```
```python
# ❌ Sin verificar el resultado de la query
user = db.query(User).filter(User.id == user_id).first()
print(user.name)  # AttributeError si no existe el usuario

# ✅ Fix: verificar antes de usar
user = db.query(User).filter(User.id == user_id).first()
if user is None:
    raise NotFoundError(f"User {user_id} not found")
print(user.name)

# ✅ Fix alternativo: first_or_404 (Flask/SQLAlchemy)
user = db.query(User).filter(User.id == user_id).first_or_404(
    description=f"User {user_id} not found"
)

# ✅ Fix con walrus operator (Python 3.8+)
if user := db.query(User).filter(User.id == user_id).first():
    print(user.name)
else:
    raise NotFoundError(f"User {user_id} not found")
```

---

### `IndentationError / TabError`
```
SÍNTOMA:  IndentationError: expected an indented block
          TabError: inconsistent use of tabs and spaces in indentation
CAUSA:    Mezcla de tabs y espacios, o bloque vacío después de if/def/class
```
```python
# ❌ Bloque vacío (el comentario no cuenta como bloque)
if condition:
    # TODO: implementar

# ✅ Fix: usar pass como placeholder
if condition:
    pass  # TODO: implementar

# ❌ Mezcla de tabs y espacios
def my_function():
    x = 1      # 4 espacios
	y = 2      # 1 tab

# ✅ Fix: usar SOLO espacios (PEP 8: 4 espacios)
def my_function():
    x = 1
    y = 2

# Configurar el editor para convertir tabs a espacios automáticamente
# .editorconfig:
# indent_style = space
# indent_size = 4
```

---

## 🔴 SQL

### `N+1 Query Problem`
```
SÍNTOMA:  La página tarda 3 segundos; en los logs hay 200 queries casi idénticas
CAUSA:    Por cada ítem de una lista, se hace una query adicional
          Total queries = 1 (lista) + N (una por ítem) = N+1
```
```sql
-- ❌ N+1: Una query por cada user para obtener sus orders
SELECT * FROM users;
-- Luego para CADA user:
SELECT * FROM orders WHERE user_id = 1;
SELECT * FROM orders WHERE user_id = 2;
-- ... 200 queries más

-- ✅ Fix A: JOIN en SQL puro
SELECT u.*, o.id as order_id, o.total, o.status
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.active = true;

-- ✅ Fix B: eager loading en ORM (TypeORM)
const users = await userRepo.find({
  relations: ['orders'],  // ← carga las órdenes en la misma query (JOIN)
  where: { active: true }
});

-- ✅ Fix C: dataloader pattern para APIs (batch + cache)
const orderLoader = new DataLoader(async (userIds: string[]) => {
  const orders = await orderRepo.findByUserIds(userIds);
  return userIds.map(id => orders.filter(o => o.userId === id));
});
```

---

### `Deadlock detected`
```
SÍNTOMA:  ERROR: deadlock detected
          DETAIL: Process 1234 waits for ShareLock on transaction 5678
CAUSA:    Dos transacciones se esperan mutuamente (A bloquea recurso X, espera Y;
          B bloquea recurso Y, espera X)
```
```sql
-- CAUSA TÍPICA: dos transacciones actualizan las mismas filas en orden diferente
-- TX1: UPDATE accounts SET balance = balance - 100 WHERE id = 1;
--      UPDATE accounts SET balance = balance + 100 WHERE id = 2;  -- espera TX2
-- TX2: UPDATE accounts SET balance = balance - 50  WHERE id = 2;  -- espera TX1
--      UPDATE accounts SET balance = balance + 50  WHERE id = 1;

-- ✅ Fix: siempre acceder a los recursos en el MISMO ORDEN
-- Ordenar por id ascendente antes de hacer UPDATE
BEGIN;
  -- Bloquear siempre el ID menor primero
  WITH sorted AS (
    SELECT LEAST(1, 2) as first_id, GREATEST(1, 2) as second_id
  )
  SELECT pg_advisory_xact_lock(first_id), pg_advisory_xact_lock(second_id)
  FROM sorted;
  
  UPDATE accounts SET balance = balance - 100 WHERE id = 1;
  UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;

-- ✅ Fix alternativo: SELECT FOR UPDATE con SKIP LOCKED
BEGIN;
  SELECT * FROM accounts 
  WHERE id IN (1, 2) 
  ORDER BY id ASC  -- orden consistente
  FOR UPDATE;
  
  UPDATE accounts SET balance = balance - 100 WHERE id = 1;
  UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;
```

---

## 🔴 Docker / Containers

### `Port already in use`
```
SÍNTOMA:  Error: bind: address already in use
          listen tcp 0.0.0.0:3000: bind: address already in use
CAUSA:    Otro proceso (o un contenedor anterior) ya está usando ese puerto
```
```bash
# Diagnóstico: qué proceso está usando el puerto
lsof -i :3000          # macOS / Linux
netstat -ano | findstr :3000  # Windows

# Fix A: matar el proceso
kill -9 $(lsof -t -i:3000)   # macOS / Linux
taskkill /PID <PID> /F        # Windows

# Fix B: si es un contenedor de Docker
docker ps                              # ver contenedores en ejecución
docker stop <container_id>             # parar el contenedor

# Fix C: usar otro puerto en docker-compose
services:
  app:
    ports:
      - "3001:3000"  # mapear 3001 externo → 3000 interno
```

---

### `ENOENT: no such file or directory` en Docker
```
SÍNTOMA:  Error: ENOENT: no such file or directory, open '/app/config.json'
CAUSA:    El archivo existe en el host pero no se copió al contenedor,
          o el COPY en el Dockerfile tiene el path incorrecto
```
```dockerfile
# ❌ Path relativo incorrecto
COPY config.json /app/
# Si el Dockerfile está en /project/ y config.json en /project/src/
# → necesitas: COPY src/config.json /app/

# ✅ Diagnóstico: ejecutar shell en el contenedor
# docker run -it myimage sh
# ls /app/  ← ver qué archivos hay realmente

# ✅ Fix: verificar el path completo desde el build context
COPY ./src/config.json /app/config.json

# ✅ Para configs que varían por entorno: usar variables de entorno
# en lugar de archivos estáticos
ENV DATABASE_URL=""
# En la app: process.env.DATABASE_URL
```

---

## 🔴 HTTP / APIs

### `CORS Error`
```
SÍNTOMA:  Access to XMLHttpRequest at 'http://api.example.com' from origin 
          'http://localhost:3000' has been blocked by CORS policy
CAUSA:    El servidor no tiene los headers CORS configurados para el origen
          que hace la request
```
```typescript
// Fix en Express
import cors from 'cors';

app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? ['https://myapp.com', 'https://www.myapp.com']
    : ['http://localhost:3000', 'http://localhost:5173'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  credentials: true,            // si usas cookies / auth headers
  maxAge: 86400,                // preflight cache: 24 horas
}));

// ❌ NUNCA usar origin: '*' si usas credentials: true
// → Genera error: "The value of the 'Access-Control-Allow-Origin' header 
//    in the response must not be the wildcard '*'"

// Para debugging: verificar los headers de la respuesta
// curl -I -X OPTIONS http://api.example.com/api/v1/users \
//   -H "Origin: http://localhost:3000" \
//   -H "Access-Control-Request-Method: GET"
```

---

### `401 vs 403 — Cuándo usar cada uno`
```
401 Unauthorized:  El cliente NO está autenticado (no envió token, o el token expiró)
                   → "No sé quién eres"
                   → Header: WWW-Authenticate: Bearer

403 Forbidden:     El cliente ESTÁ autenticado, pero NO tiene permisos para este recurso
                   → "Sé quién eres, pero no puedes hacer esto"
                   → Sin header adicional requerido

❌ Error común: devolver 401 cuando en realidad es 403
   (el usuario está logueado pero no puede borrar el recurso de otro usuario)

❌ Error común: devolver 403 en lugar de 404 para recursos que no existen
   (información disclosure: si dices 403, el atacante sabe que el recurso existe)
   
✅ Correcto para recursos que no debe ver el usuario:
   → 404 Not Found (no revelar existencia del recurso)
```

---

## 🔴 Git

### `CONFLICT (content): Merge conflict in file.ts`
```bash
# Diagnóstico: ver qué archivos tienen conflictos
git status
git diff --name-only --diff-filter=U

# Los markers de conflicto en el archivo:
# <<<<<<< HEAD          ← tu versión actual
# tu código aquí
# =======
# código del otro branch
# >>>>>>> feature/xyz   ← versión del branch que mergeas

# Fix A: resolución manual
# 1. Abrir el archivo
# 2. Decidir qué código conservar (puede ser uno, el otro, o combinación)
# 3. Eliminar los markers (<<<<<<<, =======, >>>>>>>)
# 4. git add archivo-resuelto.ts
# 5. git commit

# Fix B: usar una herramienta visual
git mergetool  # abre vimdiff, VS Code, o el tool configurado

# Aceptar todo de una versión:
git checkout --ours   file.ts   # mantener versión del HEAD
git checkout --theirs file.ts   # mantener versión del branch que entra
```

---

## 🔴 Memory / Performance

### `JavaScript heap out of memory`
```
SÍNTOMA:  FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory
CAUSA A:  Memory leak (referencias que no se liberan)
CAUSA B:  Procesando un dataset demasiado grande todo en memoria
CAUSA C:  Node.js heap por defecto muy pequeño (1.5GB en 64-bit)
```
```bash
# Fix temporal: aumentar heap size
node --max-old-space-size=4096 server.js  # 4GB

# Fix real Causa B: procesar en streams/chunks
import { createReadStream } from 'fs';
import { createInterface } from 'readline';

// ❌ Cargar todo en memoria
const content = fs.readFileSync('huge-file.csv', 'utf-8'); // puede ser 10GB
const lines = content.split('\n');

// ✅ Procesar línea por línea (constante en memoria)
const rl = createInterface({ input: createReadStream('huge-file.csv') });
for await (const line of rl) {
  await processLine(line);
}

# Fix real Causa A: usar Chrome DevTools o clinic.js para encontrar el leak
# clinic doctor -- node server.js
# Buscar objetos que crecen indefinidamente en la pestaña Memory
```
