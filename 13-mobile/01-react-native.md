# React Native — Best Practices

## 📌 Reglas para IA / AI Rules
- **Usa Expo si no necesitas módulos nativos custom** — mucho menos configuración, OTA updates
- **FlatList sobre ScrollView para listas largas** — ScrollView renderiza todo; FlatList virtualiza
- **Evita funciones inline en JSX** — crean nuevas referencias en cada render, rompen la memoización
- **Usa `useMemo`/`useCallback` con criterio** — solo cuando el cálculo es costoso o se pasa como prop a componentes memoizados

---

## 📖 Estructura de Proyecto (Expo + TypeScript)

```
my-app/
├── app/                    ← Expo Router (file-based routing)
│   ├── (tabs)/
│   │   ├── index.tsx       ← Home tab
│   │   ├── explore.tsx
│   │   └── _layout.tsx
│   ├── product/[id].tsx    ← Dynamic route
│   └── _layout.tsx
├── components/
│   ├── ui/                 ← Design system components
│   └── features/           ← Feature-specific components
├── hooks/                  ← Custom hooks
├── stores/                 ← Zustand stores
├── services/               ← API clients
├── utils/
└── constants/
    └── theme.ts            ← Design tokens
```

---

## 📖 Performance — FlatList y Virtualización

```typescript
import { FlatList, ListRenderItemInfo } from 'react-native';

interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
}

// ❌ ScrollView para listas largas (renderiza todo en memoria)
function BadProductList({ products }: { products: Product[] }) {
  return (
    <ScrollView>
      {products.map(p => <ProductCard key={p.id} product={p} />)}
    </ScrollView>
  );
}

// ✅ FlatList: renderiza solo los items visibles + un buffer
function ProductList({ products }: { products: Product[] }) {
  // Memoizar renderItem evita recrear la función en cada render
  const renderItem = useCallback(({ item }: ListRenderItemInfo<Product>) => (
    <ProductCard product={item} />
  ), []);

  const keyExtractor = useCallback((item: Product) => item.id, []);

  return (
    <FlatList
      data={products}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      
      // Performance tuning
      removeClippedSubviews={true}    // Elimina items fuera de la ventana
      maxToRenderPerBatch={10}         // Items a renderizar por batch
      windowSize={5}                   // Número de viewports a mantener en memoria
      initialNumToRender={10}          // Items a renderizar inicialmente
      
      // Optimización de imágenes en lista
      getItemLayout={(data, index) => ({
        length: ITEM_HEIGHT,            // Altura fija evita calcular layout
        offset: ITEM_HEIGHT * index,
        index,
      })}
      
      // Loading state
      ListEmptyComponent={<EmptyState message="No products found" />}
      ListHeaderComponent={<ListHeader count={products.length} />}
      ListFooterComponent={isLoading ? <ActivityIndicator /> : null}
      
      // Pull to refresh
      onRefresh={refetch}
      refreshing={isRefetching}
      
      // Infinite scroll
      onEndReached={fetchNextPage}
      onEndReachedThreshold={0.5}  // Trigger a 50% del final
    />
  );
}

// ProductCard memoizado — solo re-renderiza si el product cambia
const ProductCard = memo(({ product }: { product: Product }) => {
  return (
    <View style={styles.card}>
      <Image
        source={{ uri: product.imageUrl }}
        style={styles.image}
        // Especificar dimensiones evita layout shifts
        width={80}
        height={80}
      />
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.price}>${product.price}</Text>
    </View>
  );
});
```

---

## 📖 State Management con Zustand

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface CartStore {
  items: CartItem[];
  addItem: (product: Product, quantity: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  get total(): number;
  get itemCount(): number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity) => set(state => {
        const existing = state.items.find(i => i.productId === product.id);
        if (existing) {
          return {
            items: state.items.map(i =>
              i.productId === product.id
                ? { ...i, quantity: i.quantity + quantity }
                : i
            )
          };
        }
        return {
          items: [...state.items, { productId: product.id, name: product.name, price: product.price, quantity }]
        };
      }),

      removeItem: (productId) => set(state => ({
        items: state.items.filter(i => i.productId !== productId)
      })),

      updateQuantity: (productId, quantity) => set(state => ({
        items: quantity <= 0
          ? state.items.filter(i => i.productId !== productId)
          : state.items.map(i => i.productId === productId ? { ...i, quantity } : i)
      })),

      clearCart: () => set({ items: [] }),

      get total() {
        return get().items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      },

      get itemCount() {
        return get().items.reduce((sum, i) => sum + i.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => AsyncStorage), // Persiste en AsyncStorage
    }
  )
);
```

---

## 📖 Networking con TanStack Query

```typescript
import { QueryClient, QueryClientProvider, useQuery, useMutation } from '@tanstack/react-query';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';

// Cache persistente (survives app restart)
const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,     // 5 minutos: datos frescos sin re-fetch
      gcTime: 24 * 60 * 60 * 1000,  // 24 horas en caché persistente
      retry: 3,
      networkMode: 'offlineFirst',   // Sirve del caché si no hay red
    },
  },
});

// Root setup
function App() {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: asyncStoragePersister }}
    >
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </PersistQueryClientProvider>
  );
}

// Hook para productos con offline support
function useProducts(categoryId?: string) {
  return useQuery({
    queryKey: ['products', { categoryId }],
    queryFn: () => apiClient.getProducts({ categoryId }),
    placeholderData: previousData => previousData, // Muestra datos previos mientras carga
  });
}

// Mutación optimista para agregar al carrito
function useAddToCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (item: CartItem) => apiClient.addToCart(item),
    onMutate: async (newItem) => {
      await queryClient.cancelQueries({ queryKey: ['cart'] });
      const previousCart = queryClient.getQueryData(['cart']);
      
      // Update optimista inmediato
      queryClient.setQueryData(['cart'], (old: Cart) => ({
        ...old,
        items: [...old.items, newItem]
      }));
      
      return { previousCart };
    },
    onError: (err, newItem, context) => {
      // Revertir en caso de error
      queryClient.setQueryData(['cart'], context?.previousCart);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}
```

---

## 📖 Deep Linking con Expo Router

```typescript
// app.json (Expo config)
// "scheme": "myapp"
// "intentFilters" en Android + Associated Domains en iOS

// Estructura de URLs:
// myapp://product/123          ← deep link
// https://myapp.com/product/123 ← universal link

// app/product/[id].tsx — ruta dinámica
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: product } = useProduct(id);

  return (
    <View>
      <Pressable onPress={() => router.back()}>
        <Text>Back</Text>
      </Pressable>
      {product && <ProductDetail product={product} />}
    </View>
  );
}

// Navegar programáticamente
router.push('/product/123');
router.push({ pathname: '/product/[id]', params: { id: '123' } });
router.replace('/checkout'); // sin botón back
```

---

## 📚 Referencias / References
- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [Expo Documentation](https://docs.expo.dev/)
- [TanStack Query for React Native](https://tanstack.com/query/latest/docs/framework/react/react-native)
- [Zustand — State Management](https://zustand-demo.pmnd.rs/)
- [React Native Performance](https://reactnative.dev/docs/performance)
