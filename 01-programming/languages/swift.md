# Swift — Best Practices

## 📌 Reglas para IA / AI Rules
- **Optionals explícitos, nunca force-unwrap (`!`) sin guard** — usa `guard let` o `if let` para unwrapping seguro
- **Value types (struct) sobre reference types (class) por defecto** — las structs son thread-safe y tienen semántica de copia
- **Swift Concurrency (async/await) sobre callbacks** — el sistema de actores previene data races en tiempo de compilación
- **Protocol-oriented programming** — preferir composición de protocols sobre herencia de clases

---

## 📖 Optionals y Error Handling

```swift
// Optional — puede tener valor o nil
var username: String? = nil
var email: String? = "user@example.com"

// ✅ if let — unwrapping seguro
if let email = email {
    sendConfirmation(to: email)
}

// ✅ guard let — early return (preferred en funciones)
func processUser(_ userId: String) throws -> User {
    guard let user = userRepository.find(id: userId) else {
        throw AppError.notFound("User \(userId) not found")
    }
    guard user.isActive else {
        throw AppError.forbidden("User \(userId) is not active")
    }
    return user
}

// ✅ nil coalescing operator
let displayName = username ?? "Anonymous"

// ✅ Optional chaining
let city = user?.address?.city?.uppercased()  // nil si cualquier eslabón es nil

// ❌ Force unwrap sin justificación
let name = username!  // Crash si username es nil

// Error handling con throws/try
enum AppError: Error, LocalizedError {
    case notFound(String)
    case forbidden(String)
    case validationError([String])
    
    var errorDescription: String? {
        switch self {
        case .notFound(let msg):         return "Not Found: \(msg)"
        case .forbidden(let msg):        return "Forbidden: \(msg)"
        case .validationError(let errs): return "Validation errors: \(errs.joined(separator: ", "))"
        }
    }
}

// try/catch
do {
    let user = try processUser(userId)
    displayProfile(user)
} catch AppError.notFound(let msg) {
    showError(msg)
} catch AppError.forbidden(let msg) {
    showForbiddenError(msg)
} catch {
    logger.error("Unexpected error: \(error)")
}

// Result type para APIs asíncronas
func fetchUser(id: String, completion: @escaping (Result<User, AppError>) -> Void) {
    URLSession.shared.dataTask(with: userURL(id)) { data, response, error in
        if let error = error {
            completion(.failure(.networkError(error.localizedDescription)))
            return
        }
        guard let data = data, let user = try? JSONDecoder().decode(User.self, from: data) else {
            completion(.failure(.decodingError))
            return
        }
        completion(.success(user))
    }.resume()
}
```

---

## 📖 Structs, Classes y Protocols

```swift
// Struct (value type) — para entidades de datos
struct Money: Equatable, Hashable, Codable {
    let amount: Decimal
    let currency: String
    
    init(amount: Decimal, currency: String) throws {
        guard amount >= 0 else { throw MoneyError.negativeAmount }
        guard currency.count == 3 else { throw MoneyError.invalidCurrency }
        self.amount = amount
        self.currency = currency
    }
    
    static func + (lhs: Money, rhs: Money) throws -> Money {
        guard lhs.currency == rhs.currency else { throw MoneyError.currencyMismatch }
        return try Money(amount: lhs.amount + rhs.amount, currency: lhs.currency)
    }
}

// Protocol — define comportamiento, no implementación
protocol Repository {
    associatedtype Entity: Identifiable
    func findById(_ id: Entity.ID) async throws -> Entity?
    func save(_ entity: Entity) async throws
    func delete(_ id: Entity.ID) async throws
}

protocol Validatable {
    func validate() throws
}

// Extension de protocol (implementación por defecto)
extension Validatable where Self: Encodable {
    func validateAndEncode() throws -> Data {
        try validate()
        return try JSONEncoder().encode(self)
    }
}

// Class (reference type) — para objects con identidad y ciclo de vida
final class UserRepository: Repository {
    typealias Entity = User
    
    private let database: DatabaseConnection
    
    init(database: DatabaseConnection) {
        self.database = database
    }
    
    func findById(_ id: UUID) async throws -> User? {
        try await database.queryOne("SELECT * FROM users WHERE id = $1", id)
    }
    
    func save(_ user: User) async throws {
        try await database.execute(
            "INSERT INTO users (id, name, email) VALUES ($1, $2, $3)",
            user.id, user.name, user.email
        )
    }
    
    func delete(_ id: UUID) async throws {
        try await database.execute("DELETE FROM users WHERE id = $1", id)
    }
}
```

---

## 📖 Swift Concurrency (async/await + Actors)

```swift
import Foundation

// async/await — código asíncrono lineal
func loadDashboard(userId: UUID) async throws -> Dashboard {
    // Parallel tasks con async let
    async let user = userRepository.findById(userId)
    async let orders = orderRepository.findByUserId(userId)
    async let stats = statsRepository.getUserStats(userId)
    
    // Await all results — si alguno falla, cancela los demás
    let (resolvedUser, resolvedOrders, resolvedStats) = try await (user, orders, stats)
    
    guard let resolvedUser else { throw AppError.notFound("User \(userId)") }
    return Dashboard(user: resolvedUser, orders: resolvedOrders, stats: resolvedStats)
}

// Task — ejecutar trabajo asíncrono
func processInBackground() {
    Task {
        do {
            let result = try await heavyOperation()
            await MainActor.run { updateUI(result) }
        } catch {
            await MainActor.run { showError(error) }
        }
    }
}

// Actor — mutable state thread-safe (sin locks manuales)
actor BankAccount {
    private var balance: Decimal
    
    init(initialBalance: Decimal) {
        self.balance = initialBalance
    }
    
    func deposit(amount: Decimal) throws {
        guard amount > 0 else { throw BankError.invalidAmount }
        balance += amount
    }
    
    func withdraw(amount: Decimal) throws {
        guard amount > 0 else { throw BankError.invalidAmount }
        guard balance >= amount else { throw BankError.insufficientFunds }
        balance -= amount
    }
    
    func getBalance() -> Decimal { balance }
}

// Uso del actor — cada acceso es automáticamente serializado
let account = BankAccount(initialBalance: 1000)
try await account.deposit(amount: 500)
let balance = await account.getBalance()  // await necesario para acceder al actor

// @MainActor — código que debe correr en el main thread (para UI)
@MainActor
class ViewModel: ObservableObject {
    @Published var users: [User] = []
    @Published var isLoading = false
    
    func loadUsers() {
        Task {
            isLoading = true
            defer { isLoading = false }
            
            do {
                users = try await userService.getAllUsers()
            } catch {
                // Manejo de error
            }
        }
    }
}
```

---

## 📖 SwiftUI — Declarative UI

```swift
import SwiftUI

struct ProductListView: View {
    @StateObject private var viewModel = ProductListViewModel()
    @State private var searchText = ""
    
    var filteredProducts: [Product] {
        searchText.isEmpty ? viewModel.products
            : viewModel.products.filter { $0.name.localizedCaseInsensitiveContains(searchText) }
    }
    
    var body: some View {
        NavigationStack {
            Group {
                switch viewModel.state {
                case .loading:
                    ProgressView("Loading products...")
                    
                case .loaded:
                    List(filteredProducts) { product in
                        NavigationLink(value: product) {
                            ProductRowView(product: product)
                        }
                    }
                    .searchable(text: $searchText, prompt: "Search products")
                    .refreshable { await viewModel.refresh() }
                    
                case .error(let message):
                    ContentUnavailableView(
                        label: { Label("Failed to load", systemImage: "exclamationmark.triangle") },
                        description: { Text(message) },
                        actions: { Button("Retry") { Task { await viewModel.load() } } }
                    )
                }
            }
            .navigationTitle("Products")
            .navigationDestination(for: Product.self) { product in
                ProductDetailView(product: product)
            }
        }
        .task { await viewModel.load() }
    }
}

struct ProductRowView: View {
    let product: Product
    
    var body: some View {
        HStack(spacing: 12) {
            AsyncImage(url: URL(string: product.imageUrl)) { image in
                image.resizable().aspectRatio(contentMode: .fill)
            } placeholder: {
                Color.gray.opacity(0.2)
            }
            .frame(width: 60, height: 60)
            .clipShape(RoundedRectangle(cornerRadius: 8))
            
            VStack(alignment: .leading, spacing: 4) {
                Text(product.name).font(.headline)
                Text(product.price.formatted(.currency(code: product.currency)))
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
        }
    }
}
```

---

## 📚 Referencias / References
- [Swift Documentation](https://www.swift.org/documentation/)
- [Swift Evolution](https://github.com/apple/swift-evolution)
- [Swift Concurrency](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency/)
- [Hacking with Swift](https://www.hackingwithswift.com/)
- [Swift by Sundell](https://www.swiftbysundell.com/)
