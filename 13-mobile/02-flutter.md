# Flutter — Best Practices

## 📌 Reglas para IA / AI Rules
- **`const` en todos los widgets que no cambian** — evita re-builds innecesarios del árbol de widgets
- **Separa UI de lógica** — usa BLoC, Riverpod o Provider; nunca lógica de negocio en los widgets
- **`StatelessWidget` por defecto** — solo usa `StatefulWidget` cuando el estado realmente pertenece al widget
- **Evita `setState` en árboles profundos** — reconstruye solo lo necesario usando providers selectivos

---

## 📖 Arquitectura — Clean Architecture con Riverpod

```dart
// lib/
// ├── core/
// │   ├── error/          ← failure.dart, exceptions.dart
// │   ├── network/        ← dio_client.dart, network_info.dart
// │   └── usecases/       ← usecase.dart (interfaz base)
// ├── features/
// │   └── products/
// │       ├── data/
// │       │   ├── datasources/  ← product_remote_datasource.dart
// │       │   ├── models/       ← product_model.dart (JSON ↔ Entity)
// │       │   └── repositories/ ← product_repository_impl.dart
// │       ├── domain/
// │       │   ├── entities/     ← product.dart
// │       │   ├── repositories/ ← product_repository.dart (interfaz)
// │       │   └── usecases/     ← get_products.dart
// │       └── presentation/
// │           ├── providers/    ← product_providers.dart
// │           ├── pages/        ← products_page.dart
// │           └── widgets/      ← product_card.dart
```

---

## 📖 Widgets — Patrones y Performance

```dart
// ✅ StatelessWidget con const constructor — no se reconstruye si el padre lo hace
class ProductCard extends StatelessWidget {
  const ProductCard({
    super.key,
    required this.product,
    this.onTap,
  });

  final Product product;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(16),  // ← const elimina allocaciones
          child: Row(
            children: [
              // CachedNetworkImage: caching automático de imágenes
              CachedNetworkImage(
                imageUrl: product.imageUrl,
                width: 80,
                height: 80,
                fit: BoxFit.cover,
                placeholder: (context, url) => const Skeleton(width: 80, height: 80),
                errorWidget: (context, url, error) => const Icon(Icons.error),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      product.name,
                      style: Theme.of(context).textTheme.titleMedium,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '\$${product.price.toStringAsFixed(2)}',
                      style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                        color: Theme.of(context).colorScheme.primary,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// ✅ Lista virtualizada con ListView.builder
class ProductList extends StatelessWidget {
  const ProductList({super.key, required this.products});
  final List<Product> products;

  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      itemCount: products.length,
      // itemExtent fijo = más eficiente (no necesita calcular altura de cada item)
      itemExtent: 120,
      itemBuilder: (context, index) {
        return ProductCard(
          key: ValueKey(products[index].id),  // Key estable = menos reconstrucciones
          product: products[index],
        );
      },
    );
  }
}
```

---

## 📖 State Management con Riverpod

```dart
// pubspec.yaml: flutter_riverpod, riverpod_annotation, riverpod_generator
// dart pub run build_runner watch

import 'package:riverpod_annotation/riverpod_annotation.dart';

part 'product_providers.g.dart';

// Repository provider (singleton)
@riverpod
ProductRepository productRepository(ProductRepositoryRef ref) {
  return ProductRepositoryImpl(
    remoteDataSource: ref.watch(productRemoteDataSourceProvider),
  );
}

// Estado de lista de productos (con caching automático)
@riverpod
Future<List<Product>> products(ProductsRef ref, {String? categoryId}) async {
  // keepAlive: el provider no se descarta cuando no tiene listeners
  ref.keepAlive();
  
  return ref.watch(productRepositoryProvider).getProducts(categoryId: categoryId);
}

// Estado del carrito (persistente)
@Riverpod(keepAlive: true)  // Vive durante toda la app
class Cart extends _$Cart {
  @override
  CartState build() => const CartState(items: []);

  void addItem(Product product, int quantity) {
    final existing = state.items.firstWhere(
      (i) => i.productId == product.id,
      orElse: () => CartItem(productId: product.id, name: product.name, price: product.price, quantity: 0),
    );

    if (existing.quantity > 0) {
      state = state.copyWith(
        items: state.items.map((i) =>
          i.productId == product.id ? i.copyWith(quantity: i.quantity + quantity) : i
        ).toList(),
      );
    } else {
      state = state.copyWith(
        items: [...state.items, existing.copyWith(quantity: quantity)],
      );
    }
  }

  void removeItem(String productId) {
    state = state.copyWith(
      items: state.items.where((i) => i.productId != productId).toList(),
    );
  }
}

// Derived state
@riverpod
double cartTotal(CartTotalRef ref) {
  final items = ref.watch(cartProvider).items;
  return items.fold(0, (sum, item) => sum + item.price * item.quantity);
}

// Uso en un widget
class ProductsPage extends ConsumerWidget {
  const ProductsPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    // Observar el provider — se reconstruye cuando cambia
    final asyncProducts = ref.watch(productsProvider());
    final cartCount = ref.watch(cartProvider.select((cart) => cart.items.length));

    return Scaffold(
      appBar: AppBar(
        title: const Text('Products'),
        actions: [
          Badge(
            count: cartCount,
            child: IconButton(
              icon: const Icon(Icons.shopping_cart),
              onPressed: () => context.push('/cart'),
            ),
          ),
        ],
      ),
      body: asyncProducts.when(
        data: (products) => ProductList(products: products),
        loading: () => const ProductListSkeleton(),
        error: (error, stack) => ErrorView(
          message: error.toString(),
          onRetry: () => ref.invalidate(productsProvider()),
        ),
      ),
    );
  }
}
```

---

## 📖 Navegación con GoRouter

```dart
// lib/core/router/app_router.dart
import 'package:go_router/go_router.dart';

final routerProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authStateProvider);
  
  return GoRouter(
    debugLogDiagnostics: kDebugMode,
    
    // Redirect basado en auth state
    redirect: (context, state) {
      final isLoggedIn = authState.isAuthenticated;
      final isAuthRoute = state.matchedLocation.startsWith('/auth');
      
      if (!isLoggedIn && !isAuthRoute) return '/auth/login';
      if (isLoggedIn && isAuthRoute) return '/';
      return null;
    },
    
    routes: [
      GoRoute(path: '/', builder: (ctx, state) => const HomeScreen()),
      
      ShellRoute(
        // Tab navigator compartido
        builder: (ctx, state, child) => TabShell(child: child),
        routes: [
          GoRoute(path: '/products', builder: (ctx, state) => const ProductsScreen()),
          GoRoute(
            path: '/products/:id',
            builder: (ctx, state) => ProductDetailScreen(
              productId: state.pathParameters['id']!,
            ),
          ),
          GoRoute(path: '/cart', builder: (ctx, state) => const CartScreen()),
          GoRoute(path: '/profile', builder: (ctx, state) => const ProfileScreen()),
        ],
      ),
      
      GoRoute(path: '/auth/login', builder: (ctx, state) => const LoginScreen()),
      GoRoute(path: '/checkout', builder: (ctx, state) => const CheckoutScreen()),
    ],
    
    errorBuilder: (ctx, state) => ErrorScreen(error: state.error),
  );
});
```

---

## 📖 Testing en Flutter

```dart
// Widget test
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

void main() {
  group('ProductCard', () {
    testWidgets('displays product name and price', (tester) async {
      const product = Product(
        id: 'p1',
        name: 'Widget Pro',
        price: 29.99,
        imageUrl: 'https://example.com/img.jpg',
      );

      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: ProductCard(product: product),
          ),
        ),
      );

      expect(find.text('Widget Pro'), findsOneWidget);
      expect(find.text('\$29.99'), findsOneWidget);
    });

    testWidgets('calls onTap when pressed', (tester) async {
      bool tapped = false;
      const product = Product(id: 'p1', name: 'Test', price: 10.0, imageUrl: '');

      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: ProductCard(product: product, onTap: () => tapped = true),
          ),
        ),
      );

      await tester.tap(find.byType(ProductCard));
      expect(tapped, isTrue);
    });
  });

  // Unit test para providers
  test('Cart adds items correctly', () {
    final container = ProviderContainer();
    addTearDown(container.dispose);

    final cart = container.read(cartProvider.notifier);
    final product = Product(id: 'p1', name: 'Widget', price: 10.0, imageUrl: '');

    cart.addItem(product, 2);
    
    final state = container.read(cartProvider);
    expect(state.items.length, 1);
    expect(state.items.first.quantity, 2);
    expect(container.read(cartTotalProvider), 20.0);
  });
}
```

---

## 📚 Referencias / References
- [Flutter Documentation](https://docs.flutter.dev/)
- [Riverpod Documentation](https://riverpod.dev/)
- [GoRouter](https://pub.dev/packages/go_router)
- [Flutter Architecture Recommendations](https://docs.flutter.dev/app-architecture)
- [Very Good Ventures — Flutter Best Practices](https://verygood.ventures/blog/very-good-flutter-architecture)
