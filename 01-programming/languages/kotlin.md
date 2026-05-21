# Kotlin — Best Practices

## 📌 Reglas para IA / AI Rules
- **Null safety es el principal valor de Kotlin** — usa `?` explícitamente, evita `!!` salvo cuando sabes con certeza que no es null
- **Data classes para DTOs y Value Objects** — `equals`, `hashCode`, `copy`, `toString` gratis
- **Coroutines sobre threads** — más ligeras y componibles; `Flow` para streams reactivos
- **`when` sobre `if-else` para múltiples ramas** — exhaustivo y más legible

---

## 📖 Null Safety

```kotlin
// ✅ Nullable types con operadores seguros
fun getUsername(user: User?): String {
    return user?.name ?: "Anonymous"  // Elvis operator: valor por defecto si null
}

// ✅ Safe call chain
val city = user?.address?.city?.uppercase()  // null si cualquier eslabón es null

// ✅ let para ejecutar bloque solo si no es null
user?.let { u ->
    sendEmail(u.email)
    updateLastLogin(u.id)
}

// ✅ run/apply/also/let — scope functions
val user = User(id = generateId()).apply {
    name = "Alice"
    email = "alice@example.com"
    createdAt = Instant.now()
}

// ❌ Non-null assertion sin garantía
val length = str!!.length  // Lanza KotlinNullPointerException si str es null

// ✅ Cuando es seguro (con justificación)
val injected: UserService by inject()  // DI garantiza que no es null después del init
```

---

## 📖 Data Classes y Sealed Classes

```kotlin
// Data class — igualdad por valor, copy, destructuring
data class Money(
    val amount: BigDecimal,
    val currency: String
) {
    init {
        require(amount >= BigDecimal.ZERO) { "Amount cannot be negative" }
        require(currency.length == 3) { "Currency must be 3-letter ISO code" }
    }
    
    operator fun plus(other: Money): Money {
        require(currency == other.currency) { "Cannot add different currencies" }
        return copy(amount = amount + other.amount)
    }
}

// Uso:
val price = Money(BigDecimal("29.99"), "USD")
val tax = Money(BigDecimal("3.00"), "USD")
val total = price + tax
val discounted = price.copy(amount = price.amount * BigDecimal("0.9"))

// Sealed class — ADT (Algebraic Data Type) para resultados
sealed class Result<out T> {
    data class Success<T>(val data: T) : Result<T>()
    data class Error(val code: String, val message: String) : Result<Nothing>()
    object Loading : Result<Nothing>()
}

// when es exhaustivo con sealed classes
fun handleResult(result: Result<User>) = when (result) {
    is Result.Success -> showUser(result.data)
    is Result.Error   -> showError(result.message)
    is Result.Loading -> showSpinner()
    // No necesita else → el compilador verifica exhaustividad
}

// sealed interface (más flexible que sealed class)
sealed interface OrderEvent {
    data class Placed(val orderId: String, val userId: String, val total: Money) : OrderEvent
    data class Confirmed(val orderId: String) : OrderEvent
    data class Cancelled(val orderId: String, val reason: String) : OrderEvent
}
```

---

## 📖 Coroutines — Concurrencia Asíncrona

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// suspend functions — pueden suspenderse sin bloquear el thread
suspend fun fetchUser(id: String): User {
    delay(100)  // Non-blocking delay
    return userRepository.findById(id) ?: throw NotFoundException("User $id")
}

// Coroutine scope — estructura el ciclo de vida de las coroutines
class UserService(
    private val userRepo: UserRepository,
    private val scope: CoroutineScope = CoroutineScope(Dispatchers.IO + SupervisorJob())
) {
    // async/await para concurrencia estructurada
    suspend fun getDashboard(userId: String): Dashboard {
        // Lanzar en paralelo
        val userDeferred = scope.async { userRepo.findById(userId) }
        val ordersDeferred = scope.async { orderRepo.findByUserId(userId) }
        val statsDeferred = scope.async { statsRepo.getUserStats(userId) }
        
        // Esperar todos — si alguno falla, cancela los demás (structured concurrency)
        val user = userDeferred.await() ?: throw NotFoundException("User $userId")
        val orders = ordersDeferred.await()
        val stats = statsDeferred.await()
        
        return Dashboard(user, orders, stats)
    }
    
    // Flow para streams reactivos
    fun getUserOrdersStream(userId: String): Flow<Order> = flow {
        userRepo.findById(userId) ?: throw NotFoundException("User $userId")
        
        orderRepo.findByUserIdFlow(userId).collect { order ->
            emit(order)
        }
    }
    .flowOn(Dispatchers.IO)          // Cambiar dispatcher para la upstream
    .catch { e -> logger.error("Error in orders stream", e) }
    .onEach { order -> logger.debug("Order: ${order.id}") }
}

// Dispatchers
// Dispatchers.IO: I/O blocking operations (network, database)
// Dispatchers.Default: CPU-bound work (sorting, parsing)
// Dispatchers.Main: UI updates (Android)

// withContext para cambiar dispatcher dentro de una coroutine
suspend fun processData(data: List<String>): List<Result> = withContext(Dispatchers.Default) {
    data.map { item -> processItem(item) }  // CPU-bound: usa Default dispatcher
}
```

---

## 📖 Extension Functions y DSLs

```kotlin
// Extension functions — añadir métodos a clases existentes sin heredar
fun String.isValidEmail(): Boolean {
    return android.util.Patterns.EMAIL_ADDRESS.matcher(this).matches()
}

fun BigDecimal.toMoney(currency: String) = Money(this, currency)

// Uso natural:
if (input.isValidEmail()) { /* ... */ }
val price = BigDecimal("29.99").toMoney("USD")

// DSL con lambdas con receiver (type-safe builders)
class QueryBuilder {
    private val conditions = mutableListOf<String>()
    private var orderBy: String? = null
    private var limitValue: Int? = null
    
    fun where(condition: String): QueryBuilder = apply { conditions.add(condition) }
    fun orderBy(field: String): QueryBuilder = apply { orderBy = field }
    fun limit(n: Int): QueryBuilder = apply { limitValue = n }
    
    fun build(): String = buildString {
        append("SELECT * FROM users")
        if (conditions.isNotEmpty()) append(" WHERE ${conditions.joinToString(" AND ")}")
        orderBy?.let { append(" ORDER BY $it") }
        limitValue?.let { append(" LIMIT $it") }
    }
}

fun query(block: QueryBuilder.() -> Unit): String =
    QueryBuilder().apply(block).build()

// Uso (DSL style):
val sql = query {
    where("age > 18")
    where("active = true")
    orderBy("created_at DESC")
    limit(100)
}
```

---

## 📖 Spring Boot + Kotlin

```kotlin
// Ktor o Spring Boot — server-side Kotlin

// Spring Boot con Kotlin idiomático
@RestController
@RequestMapping("/api/v1/orders")
class OrderController(
    private val orderService: OrderService
) {
    @PostMapping
    suspend fun createOrder(
        @RequestBody @Valid request: CreateOrderRequest,
        @AuthenticationPrincipal principal: UserPrincipal
    ): ResponseEntity<OrderResponse> {
        val order = orderService.createOrder(principal.userId, request)
        return ResponseEntity.status(HttpStatus.CREATED).body(order.toResponse())
    }
    
    @GetMapping("/{id}")
    suspend fun getOrder(
        @PathVariable id: UUID,
        @AuthenticationPrincipal principal: UserPrincipal
    ): OrderResponse {
        return orderService.getOrder(id, principal.userId).toResponse()
    }
}

// Repository con Spring Data
interface OrderRepository : CoroutineCrudRepository<Order, UUID> {
    suspend fun findByUserId(userId: UUID): List<Order>
    
    @Query("SELECT * FROM orders WHERE user_id = :userId AND status = 'pending'")
    fun findPendingByUserIdFlow(userId: UUID): Flow<Order>
}
```

---

## 📚 Referencias / References
- [Kotlin Documentation](https://kotlinlang.org/docs/)
- [Kotlin Coroutines Guide](https://kotlinlang.org/docs/coroutines-guide.html)
- [Effective Kotlin — Marcin Moskała](https://kt.academy/book/effectivekotlin)
- [Spring Boot with Kotlin](https://spring.io/guides/tutorials/spring-boot-kotlin/)
