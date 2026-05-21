# PHP — Modern Best Practices (PHP 8.x)

## 📌 Reglas para IA / AI Rules
- **PHP moderno no es PHP 5** — usa typed properties, match expressions, named arguments, fibers (8.0+)
- **Strict types siempre** — `declare(strict_types=1)` en cada archivo para type coercion estricta
- **Composer para todo** — PSR-4 autoloading, dependency management, sin `require` manual
- **Nunca concatenes SQL** — usa PDO prepared statements o un query builder/ORM siempre

---

## 📖 Fundamentos Modernos (PHP 8.x)

```php
<?php
declare(strict_types=1);

// Named arguments (8.0+)
function createUser(string $name, string $email, bool $isAdmin = false): User {
    return new User($name, $email, $isAdmin);
}
$user = createUser(name: 'Alice', email: 'alice@example.com', isAdmin: true);

// Match expression (8.0+) — exhaustivo, no fall-through, retorna valor
$status = match($httpCode) {
    200, 201 => 'success',
    400       => 'bad_request',
    401       => 'unauthorized',
    403       => 'forbidden',
    404       => 'not_found',
    default   => 'error',
};

// Nullsafe operator (8.0+)
$city = $user?->getAddress()?->getCity()?->getName();

// Union types (8.0+)
function parseInput(string|int|array $input): string {
    return match(true) {
        is_string($input) => $input,
        is_int($input)    => (string)$input,
        is_array($input)  => implode(', ', $input),
    };
}

// Fibers (8.1+) — coroutines para concurrencia cooperativa
$fiber = new Fiber(function(): void {
    $value = Fiber::suspend('first');
    echo "Received: $value\n";
});

$result = $fiber->start();    // "first"
$fiber->resume('hello');      // "Received: hello"

// Readonly properties (8.1+)
class Money {
    public function __construct(
        public readonly int $amountCents,
        public readonly string $currency,
    ) {
        if ($amountCents < 0) throw new \InvalidArgumentException('Amount cannot be negative');
        if (strlen($currency) !== 3) throw new \InvalidArgumentException('Invalid currency');
    }
    
    public function add(Money $other): self {
        if ($this->currency !== $other->currency) {
            throw new \InvalidArgumentException('Cannot add different currencies');
        }
        return new self($this->amountCents + $other->amountCents, $this->currency);
    }
    
    public function toDecimal(): float {
        return $this->amountCents / 100;
    }
}

// Enums (8.1+)
enum OrderStatus: string {
    case Pending   = 'pending';
    case Confirmed = 'confirmed';
    case Shipped   = 'shipped';
    case Cancelled = 'cancelled';
    
    public function canTransitionTo(self $next): bool {
        return match($this) {
            self::Pending   => in_array($next, [self::Confirmed, self::Cancelled]),
            self::Confirmed => in_array($next, [self::Shipped, self::Cancelled]),
            self::Shipped   => false,
            self::Cancelled => false,
        };
    }
    
    public function label(): string {
        return match($this) {
            self::Pending   => 'Awaiting confirmation',
            self::Confirmed => 'Order confirmed',
            self::Shipped   => 'On the way',
            self::Cancelled => 'Cancelled',
        };
    }
}
```

---

## 📖 Clases, Interfaces y Traits

```php
<?php
declare(strict_types=1);

// Interface — contrato
interface OrderRepositoryInterface {
    public function findById(string $id): ?Order;
    public function findByUserId(string $userId): array;
    public function save(Order $order): void;
    public function delete(string $id): void;
}

// Trait — reutilización de comportamiento (mejor que herencia múltiple)
trait HasTimestamps {
    private \DateTimeImmutable $createdAt;
    private ?\DateTimeImmutable $updatedAt = null;
    
    public function getCreatedAt(): \DateTimeImmutable {
        return $this->createdAt;
    }
    
    public function touch(): void {
        $this->updatedAt = new \DateTimeImmutable();
    }
}

trait SoftDeletable {
    private ?\DateTimeImmutable $deletedAt = null;
    
    public function softDelete(): void {
        $this->deletedAt = new \DateTimeImmutable();
    }
    
    public function isDeleted(): bool {
        return $this->deletedAt !== null;
    }
}

// Entidad con traits
class Order {
    use HasTimestamps, SoftDeletable;
    
    private array $items = [];
    private OrderStatus $status;
    
    public function __construct(
        private readonly string $id,
        private readonly string $userId,
    ) {
        $this->status = OrderStatus::Pending;
        $this->createdAt = new \DateTimeImmutable();
    }
    
    public function addItem(string $productId, int $quantity, Money $price): void {
        if ($this->status !== OrderStatus::Pending) {
            throw new \DomainException('Can only add items to pending orders');
        }
        $this->items[] = new OrderItem($productId, $quantity, $price);
    }
    
    public function confirm(): void {
        if (empty($this->items)) {
            throw new \DomainException('Cannot confirm empty order');
        }
        if (!$this->status->canTransitionTo(OrderStatus::Confirmed)) {
            throw new \DomainException("Cannot confirm order in status {$this->status->value}");
        }
        $this->status = OrderStatus::Confirmed;
        $this->touch();
    }
    
    public function getTotal(): Money {
        return array_reduce(
            $this->items,
            fn(Money $carry, OrderItem $item) => $carry->add($item->getTotal()),
            new Money(0, 'USD')
        );
    }
}
```

---

## 📖 Database — PDO y Query Builders

```php
<?php
declare(strict_types=1);

// PDO — queries seguras con parámetros preparados
class UserRepository implements UserRepositoryInterface {
    public function __construct(private \PDO $pdo) {}
    
    public function findById(string $id): ?User {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM users WHERE id = :id AND deleted_at IS NULL'
        );
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch(\PDO::FETCH_ASSOC);
        return $row ? User::fromArray($row) : null;
    }
    
    public function findByEmail(string $email): ?User {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM users WHERE LOWER(email) = LOWER(:email) AND deleted_at IS NULL'
        );
        $stmt->execute(['email' => $email]);
        $row = $stmt->fetch(\PDO::FETCH_ASSOC);
        return $row ? User::fromArray($row) : null;
    }
    
    public function save(User $user): void {
        $this->pdo->beginTransaction();
        try {
            $stmt = $this->pdo->prepare(
                'INSERT INTO users (id, name, email, created_at)
                 VALUES (:id, :name, :email, :created_at)
                 ON CONFLICT (id) DO UPDATE
                 SET name = :name, email = :email, updated_at = NOW()'
            );
            $stmt->execute([
                'id'         => $user->getId(),
                'name'       => $user->getName(),
                'email'      => $user->getEmail(),
                'created_at' => $user->getCreatedAt()->format('Y-m-d H:i:s'),
            ]);
            $this->pdo->commit();
        } catch (\Throwable $e) {
            $this->pdo->rollBack();
            throw $e;
        }
    }
    
    // ❌ NUNCA esto — SQL injection vulnerability
    // public function findByEmail(string $email): ?User {
    //     $result = $this->pdo->query("SELECT * FROM users WHERE email = '$email'");
    //     return $result->fetch() ?: null;
    // }
}
```

---

## 📖 Laravel — Patterns Modernos

```php
<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\CreateOrderRequest;
use App\Http\Resources\OrderResource;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;

class OrderController extends Controller {
    public function __construct(
        private readonly OrderService $orderService
    ) {}
    
    public function store(CreateOrderRequest $request): JsonResponse {
        $order = $this->orderService->create(
            userId: $request->user()->id,
            items: $request->validated('items'),
        );
        
        return response()->json(
            new OrderResource($order),
            201
        );
    }
}

// Form Request — validación separada del controller
class CreateOrderRequest extends \Illuminate\Foundation\Http\FormRequest {
    public function authorize(): bool {
        return $this->user() !== null;
    }
    
    public function rules(): array {
        return [
            'items'             => ['required', 'array', 'min:1', 'max:50'],
            'items.*.productId' => ['required', 'uuid', 'exists:products,id'],
            'items.*.quantity'  => ['required', 'integer', 'min:1', 'max:100'],
        ];
    }
}

// Service — lógica de negocio
class OrderService {
    public function __construct(
        private readonly OrderRepository $orders,
        private readonly ProductRepository $products,
        private readonly \Illuminate\Events\Dispatcher $events,
    ) {}
    
    public function create(string $userId, array $items): Order {
        return \DB::transaction(function() use ($userId, $items) {
            $order = $this->orders->create(['user_id' => $userId, 'status' => 'pending']);
            
            foreach ($items as $item) {
                $product = $this->products->findOrFail($item['productId']);
                $order->items()->create([
                    'product_id' => $product->id,
                    'quantity'   => $item['quantity'],
                    'unit_price' => $product->price,
                ]);
            }
            
            $this->events->dispatch(new OrderCreated($order));
            return $order->refresh();
        });
    }
}
```

---

## 📚 Referencias / References
- [PHP Documentation](https://www.php.net/manual/)
- [PHP The Right Way](https://phptherightway.com/)
- [Laravel Documentation](https://laravel.com/docs/)
- [PHP Internals Book](https://www.phpinternalsbook.com/)
