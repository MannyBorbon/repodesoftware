# Dart — Best Practices

## 📌 Reglas para IA / AI Rules
- **Dart es null-safe por defecto desde 2.12** — todos los tipos son non-nullable a menos que declares `Type?`
- **`const` para widgets que no cambian** — reduce rebuilds en Flutter; es una optimización crítica
- **Usa `late` solo cuando la inicialización se garantiza antes del primer acceso** — si no, es un crash esperando ocurrir
- **Prefiere `final` sobre `var`** — la inmutabilidad hace el código más predecible

---

## 📖 Fundamentos del Lenguaje

```dart
// Null safety
String name = "Alice";       // Non-nullable — nunca puede ser null
String? nickname = null;     // Nullable — puede ser null

// Null-aware operators
String display = nickname ?? "No nickname";          // Null coalescing
int? length = nickname?.length;                      // Null-aware member access
nickname ??= "Anonymous";                            // Null-aware assignment

// final vs const
final DateTime createdAt = DateTime.now();           // Computed at runtime, immutable
const double PI = 3.14159;                           // Compile-time constant
const List<String> tags = ['dart', 'flutter'];      // Compile-time list (deep immutable)

// Type inference
var user = User(id: '1', name: 'Alice');            // Tipo inferido: User
final message = 'Hello, ${user.name}!';             // String interpolation

// Cascade operator
final button = TextButton(
    onPressed: () {},
    child: Text('Click me'),
  )
  ..style = ButtonStyle(...)
  ..tooltip = 'Click to continue';

// Pattern matching (Dart 3+)
switch (shape) {
  case Circle(radius: var r) when r > 0:
    print('Circle with area ${pi * r * r}');
  case Rectangle(width: var w, height: var h):
    print('Rectangle: $w × $h');
  default:
    print('Unknown shape');
}
```

---

## 📖 Classes y Mixins

```dart
// Clase inmutable con factory constructor
class Money {
  final int amountCents;    // Siempre en centavos (evitar float arithmetic)
  final String currency;
  
  const Money._({required this.amountCents, required this.currency});
  
  factory Money.fromDecimal(double amount, String currency) {
    if (amount < 0) throw ArgumentError('Amount cannot be negative: $amount');
    if (currency.length != 3) throw ArgumentError('Invalid currency: $currency');
    return Money._(amountCents: (amount * 100).round(), currency: currency);
  }
  
  factory Money.fromJson(Map<String, dynamic> json) => Money._(
    amountCents: json['amountCents'] as int,
    currency: json['currency'] as String,
  );
  
  Map<String, dynamic> toJson() => {'amountCents': amountCents, 'currency': currency};
  
  Money operator +(Money other) {
    assert(currency == other.currency, 'Cannot add different currencies');
    return Money._(amountCents: amountCents + other.amountCents, currency: currency);
  }
  
  double get asDecimal => amountCents / 100;
  
  @override
  bool operator ==(Object other) =>
    other is Money && amountCents == other.amountCents && currency == other.currency;
  
  @override
  int get hashCode => Object.hash(amountCents, currency);
  
  @override
  String toString() => '${asDecimal.toStringAsFixed(2)} $currency';
}

// Mixin — reutilizar comportamiento sin herencia
mixin Timestamped {
  abstract DateTime createdAt;
  DateTime? updatedAt;
  
  void touch() => updatedAt = DateTime.now();
}

mixin Auditable {
  abstract String? createdBy;
  abstract String? updatedBy;
}

class Order with Timestamped, Auditable {
  final String id;
  @override DateTime createdAt;
  @override String? createdBy;
  @override String? updatedBy;
  
  Order({required this.id, required this.createdAt, this.createdBy});
}

// Extension methods
extension StringX on String {
  bool get isValidEmail =>
    RegExp(r'^[a-zA-Z0-9.]+@[a-zA-Z0-9]+\.[a-zA-Z]+$').hasMatch(this);
  
  String get capitalized =>
    isEmpty ? this : '${this[0].toUpperCase()}${substring(1)}';
}

// Uso:
'user@example.com'.isValidEmail  // true
'hello world'.capitalized         // 'Hello world'
```

---

## 📖 Async/Await y Streams

```dart
// Future — valor único asíncrono
Future<User> fetchUser(String id) async {
  final response = await http.get(Uri.parse('$baseUrl/users/$id'));
  
  if (response.statusCode == 404) throw NotFoundException('User $id not found');
  if (response.statusCode != 200) throw ApiException(response.statusCode);
  
  return User.fromJson(jsonDecode(response.body));
}

// Future.wait — paralelismo
Future<Dashboard> loadDashboard(String userId) async {
  final results = await Future.wait([
    fetchUser(userId),
    fetchOrders(userId),
    fetchStats(userId),
  ]);
  
  return Dashboard(
    user: results[0] as User,
    orders: results[1] as List<Order>,
    stats: results[2] as UserStats,
  );
}

// Stream — múltiples valores asíncronos
Stream<Order> watchOrders(String userId) async* {
  // async* para yield múltiples valores
  final connection = await database.connect();
  
  try {
    await for (final change in connection.watchTable('orders')) {
      if (change.userId == userId) {
        yield Order.fromMap(change.data);
      }
    }
  } finally {
    await connection.close();
  }
}

// Consumir un stream
final subscription = watchOrders(userId).listen(
  (order) => print('New order: ${order.id}'),
  onError: (error) => print('Error: $error'),
  onDone: () => print('Stream closed'),
  cancelOnError: false,
);

// Cancelar cuando no se necesita más
await subscription.cancel();

// StreamController para crear streams propios
final controller = StreamController<Event>.broadcast();

void publishEvent(Event event) => controller.add(event);
Stream<Event> get events => controller.stream;
```

---

## 📖 Error Handling

```dart
// Sealed class para resultados (type-safe errors sin excepciones)
sealed class Result<T> {
  const Result();
}

class Success<T> extends Result<T> {
  final T data;
  const Success(this.data);
}

class Failure<T> extends Result<T> {
  final String code;
  final String message;
  const Failure({required this.code, required this.message});
}

// Uso con pattern matching exhaustivo (Dart 3+)
Future<Result<User>> createUser(CreateUserDto dto) async {
  try {
    if (!dto.email.isValidEmail) {
      return Failure(code: 'INVALID_EMAIL', message: 'Email is not valid');
    }
    final user = await userRepository.create(dto);
    return Success(user);
  } on DuplicateKeyException {
    return Failure(code: 'EMAIL_EXISTS', message: 'Email already registered');
  } catch (e) {
    return Failure(code: 'INTERNAL_ERROR', message: 'An unexpected error occurred');
  }
}

// Consumir
final result = await createUser(dto);
switch (result) {
  case Success(:final data):
    print('Created user: ${data.id}');
  case Failure(:final code, :final message):
    print('Error [$code]: $message');
}
```

---

## 📚 Referencias / References
- [Dart Documentation](https://dart.dev/guides)
- [Dart Language Tour](https://dart.dev/language)
- [Effective Dart](https://dart.dev/effective-dart)
- [Flutter & Dart Packages](https://pub.dev/)
