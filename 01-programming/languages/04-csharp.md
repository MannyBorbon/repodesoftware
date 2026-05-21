# C# / .NET

## 📌 Reglas para IA / AI Rules
- Usa `async/await` correctamente — siempre propaga la asincronía hasta arriba
- Usa `IDisposable` y el patrón `using` para recursos manejados
- Prefiere `record` para DTOs y value objects — son inmutables por defecto
- Usa `nullable reference types` (`#nullable enable`) para atrapar NPEs en compilación

---

## 📖 Tipos Modernos (C# 9+)

### Records — Datos inmutables
```csharp
// ✅ Record — immutable, con equals/hashcode/toString automáticos
public record UserDto(string Id, string Name, string Email)
{
    // Validación en el constructor principal
    public UserDto
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(Id);
        ArgumentException.ThrowIfNullOrWhiteSpace(Name);
        if (!Email.Contains('@')) throw new ArgumentException($"Invalid email: {Email}");
        Email = Email.ToLowerInvariant();
    }
}

// With-expressions para "mutación inmutable"
var updated = originalUser with { Name = "New Name" };
```

### Nullable Reference Types
```csharp
#nullable enable

// El compilador fuerza verificación de null
public string GetUserName(string userId)
{
    User? user = repository.FindById(userId); // puede ser null
    
    // ✅ Verificar antes de acceder
    if (user is null)
        throw new UserNotFoundException(userId);
    
    return user.Name; // seguro aquí
}

// Null-conditional operator
string? city = user?.Address?.City?.Name;

// Null-coalescing
string displayName = user?.Name ?? "Anonymous";

// Null-coalescing assignment
user.Tags ??= new List<string>();
```

---

## 📖 Async/Await — Patrones Correctos

```csharp
// ✅ Async hasta el final — no mezcles sync y async
public async Task<Order> CreateOrderAsync(CreateOrderRequest request, CancellationToken ct = default)
{
    await ValidateRequestAsync(request, ct);
    
    var order = new Order(request);
    await orderRepository.SaveAsync(order, ct);
    await eventBus.PublishAsync(new OrderCreatedEvent(order.Id), ct);
    
    return order;
}

// ✅ ConfigureAwait(false) en librerías (evita deadlock en contextos sync)
public async Task<User> GetUserAsync(string id)
{
    var data = await httpClient.GetStringAsync($"/users/{id}").ConfigureAwait(false);
    return JsonSerializer.Deserialize<User>(data)!;
}

// ✅ Parallel tasks
var (user, orders) = await (
    userService.GetUserAsync(userId, ct),
    orderService.GetOrdersAsync(userId, ct)
).WhenAll();

// ✅ CancellationToken — siempre aceptar y pasar
public async Task LongRunningJobAsync(CancellationToken ct)
{
    while (!ct.IsCancellationRequested)
    {
        await DoWorkAsync(ct);
        await Task.Delay(TimeSpan.FromSeconds(5), ct);
    }
}
```

---

## 📖 LINQ — Language Integrated Query

```csharp
var users = await userRepository.GetAllAsync();

// Filtrar y transformar
var adminEmails = users
    .Where(u => u.Role == "admin" && u.IsActive)
    .Select(u => u.Email)
    .OrderBy(e => e)
    .ToList();

// Agrupar
var byRole = users
    .GroupBy(u => u.Role)
    .ToDictionary(g => g.Key, g => g.ToList());

// Aggregate (reduce)
decimal totalRevenue = orders
    .Where(o => o.Status == OrderStatus.Completed)
    .Sum(o => o.Total);

// First con excepción descriptiva
var admin = users.FirstOrDefault(u => u.Role == "admin")
    ?? throw new InvalidOperationException("No admin user found");
```

---

## 📖 Dependency Injection (.NET Core)

```csharp
// Program.cs — registro de servicios
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddSingleton<IEmailService, SmtpEmailService>();

// ✅ Inyección por constructor
public class OrderController : ControllerBase
{
    private readonly IOrderService _orderService;
    private readonly ILogger<OrderController> _logger;

    public OrderController(IOrderService orderService, ILogger<OrderController> logger)
    {
        _orderService = orderService;
        _logger = logger;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateOrderRequest request, CancellationToken ct)
    {
        try
        {
            var order = await _orderService.CreateOrderAsync(request, ct);
            return CreatedAtAction(nameof(GetById), new { id = order.Id }, order);
        }
        catch (ValidationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }
}
```

---

## ❌ Anti-Patrones C\#

- 🔴 **`.Result` o `.Wait()` en Tasks dentro de código async** — deadlock garantizado en ASP.NET
- 🔴 **`async void`** (excepto event handlers) — excepciones no capturables
- 🔴 **Capturar `Exception` y no relanzar ni loguear**
- 🟠 **No usar `CancellationToken`** en operaciones de larga duración
- 🟠 **`var` para tipos no obvios** — reduce legibilidad
- 🟡 **`string` + concatenación en loops** → usa `StringBuilder` o interpolación

---

## 📚 Referencias / References
- [Microsoft C# Documentation](https://learn.microsoft.com/en-us/dotnet/csharp/)
- [C# in Depth — Jon Skeet](https://www.manning.com/books/c-sharp-in-depth-fourth-edition)
- [ASP.NET Core Documentation](https://learn.microsoft.com/en-us/aspnet/core/)
