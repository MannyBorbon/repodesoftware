# Java

## 📌 Reglas para IA / AI Rules
- Usa `Optional<T>` en lugar de retornar `null` — elimina NullPointerException
- Usa `try-with-resources` para cerrar AutoCloseable (streams, conexiones)
- Prefiere interfaces a clases concretas en las declaraciones de variables
- Usa `var` (Java 10+) para reducir verbosidad cuando el tipo es obvio

---

## 📖 Fundamentos Modernos (Java 11+)

### Optional — elimina NPE
```java
import java.util.Optional;

// ❌ Retornar null — causa NullPointerException
public User findById(String id) {
    return database.get(id); // puede ser null
}

// ✅ Optional — explicita la posibilidad de ausencia
public Optional<User> findById(String id) {
    return Optional.ofNullable(database.get(id));
}

// Uso correcto de Optional
Optional<User> userOpt = userRepository.findById(userId);

// ✅ Operaciones en cadena
String displayName = userOpt
    .map(User::getDisplayName)
    .filter(name -> !name.isBlank())
    .orElse("Anonymous");

// ✅ Lanzar excepción si no existe
User user = userRepository.findById(userId)
    .orElseThrow(() -> new UserNotFoundException(userId));

// ❌ No uses Optional.get() sin isPresent() — aún puede lanzar excepción
```

### Records (Java 16+) — Clases de datos inmutables
```java
// ✅ Record — immutable data carrier
public record UserDTO(String id, String name, String email) {
    // Validación en el compact constructor
    public UserDTO {
        if (id == null || id.isBlank()) throw new IllegalArgumentException("id cannot be blank");
        if (!email.contains("@")) throw new IllegalArgumentException("Invalid email: " + email);
        email = email.toLowerCase();
    }
}

// Uso
UserDTO user = new UserDTO("123", "Alice", "Alice@Example.com");
System.out.println(user.email()); // "alice@example.com"
```

### Streams API
```java
import java.util.stream.Collectors;
import java.util.List;
import java.util.Map;

List<User> users = userRepository.findAll();

// map + filter + collect
List<String> adminEmails = users.stream()
    .filter(u -> u.getRole().equals("admin"))
    .filter(User::isActive)
    .map(User::getEmail)
    .sorted()
    .collect(Collectors.toList());

// groupingBy
Map<String, List<User>> usersByRole = users.stream()
    .collect(Collectors.groupingBy(User::getRole));

// reduce
double totalRevenue = orders.stream()
    .filter(o -> o.getStatus().equals("COMPLETED"))
    .mapToDouble(Order::getTotal)
    .sum();

// findFirst con Optional
Optional<User> firstAdmin = users.stream()
    .filter(u -> u.getRole().equals("admin"))
    .findFirst();
```

---

## 📖 Try-with-Resources
```java
// ✅ Recursos se cierran automáticamente
public List<User> readUsersFromFile(String path) throws IOException {
    try (BufferedReader reader = new BufferedReader(new FileReader(path))) {
        return reader.lines()
            .map(this::parseUserLine)
            .collect(Collectors.toList());
    }
}

// ✅ Múltiples recursos
public void copyFile(String source, String dest) throws IOException {
    try (
        InputStream in = new FileInputStream(source);
        OutputStream out = new FileOutputStream(dest)
    ) {
        in.transferTo(out);
    }
}
```

---

## 📖 Concurrencia Moderna

```java
import java.util.concurrent.*;

// ✅ CompletableFuture para async
public CompletableFuture<UserProfile> getUserProfile(String userId) {
    return CompletableFuture
        .supplyAsync(() -> userRepository.findById(userId))
        .thenApply(user -> profileMapper.toProfile(user))
        .exceptionally(ex -> {
            logger.error("Failed to get profile for {}", userId, ex);
            return UserProfile.anonymous();
        });
}

// ✅ Ejecutar en paralelo y combinar
CompletableFuture<User> userFuture = getUserAsync(userId);
CompletableFuture<List<Order>> ordersFuture = getOrdersAsync(userId);

CompletableFuture<DashboardData> dashboard = userFuture
    .thenCombine(ordersFuture, (user, orders) ->
        new DashboardData(user, orders)
    );
```

---

## 📖 Patrones de Inyección de Dependencias

```java
// ✅ Inyección por constructor (mejor para testing)
@Service
public class OrderService {
    private final OrderRepository orderRepository;
    private final PaymentService paymentService;
    private final EmailService emailService;

    // Spring detecta automáticamente si hay un solo constructor
    public OrderService(
        OrderRepository orderRepository,
        PaymentService paymentService,
        EmailService emailService
    ) {
        this.orderRepository = orderRepository;
        this.paymentService = paymentService;
        this.emailService = emailService;
    }
    
    public Order createOrder(CreateOrderRequest request) {
        // lógica de negocio aquí
    }
}
```

---

## ❌ Anti-Patrones Java

- 🔴 **Retornar `null`** → usa `Optional<T>`
- 🔴 **`catch (Exception e) {}`** → excepción silenciada, bug oculto
- 🔴 **No cerrar recursos** → usa try-with-resources
- 🔴 **`String` para concatenación en loops** → usa `StringBuilder`
- 🟠 **`instanceof` en cadena** → señal de polimorfismo faltante
- 🟠 **`static` mutable compartida** → race condition en concurrencia
- 🟡 **`Vector` y `Hashtable`** → usar `ArrayList` y `HashMap` (o `ConcurrentHashMap`)

---

## 📚 Referencias / References
- [Effective Java — Joshua Bloch](https://www.oreilly.com/library/view/effective-java-3rd/9780134686097/)
- [Java Documentation (Oracle)](https://docs.oracle.com/en/java/)
- [Baeldung — Java Tutorials](https://www.baeldung.com/)
- [Spring Framework Documentation](https://spring.io/projects/spring-framework)
