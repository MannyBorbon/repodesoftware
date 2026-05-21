# Template: Pantallas base — React Native + Expo Router

> Patrones de UI para login, lista, detalle y perfil. Stack: **Expo SDK 51+**, **Expo Router**, **TypeScript**.
> Estado servidor: TanStack Query; estilo: **NativeWind** (Tailwind) o `StyleSheet` según proyecto.

---

## Estructura de carpetas (Expo Router)

```
app/
├── _layout.tsx
├── (auth)/
│   ├── _layout.tsx
│   ├── login.tsx
│   └── register.tsx
├── (tabs)/
│   ├── _layout.tsx
│   ├── index.tsx        # home
│   ├── catalog.tsx
│   └── profile.tsx
└── product/[id].tsx
```

---

## Layout raíz con fuentes / QueryClient

```tsx
// app/_layout.tsx
import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }} />
    </QueryClientProvider>
  );
}
```

---

## Login (formulario accesible)

- Labels visibles o `accessibilityLabel` en cada `TextInput`.
- `keyboardType="email-address"`, `autoCapitalize="none"`, `textContentType="emailAddress"`.
- Errores de API en texto legible bajo el campo (no solo `Alert`).

```tsx
// app/(auth)/login.tsx — esquema
import { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit() {
    setError(null);
    setLoading(true);
    try {
      // await api.login({ email, password })
    } catch {
      setError('No pudimos iniciar sesión. Revisa tus datos.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ flex: 1, padding: 24, justifyContent: 'center' }}>
      <Text accessibilityRole="header">Entrar</Text>
      <TextInput
        placeholder="correo@ejemplo.com"
        value={email}
        onChangeText={setEmail}
        accessibilityLabel="Correo"
      />
      <TextInput
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        accessibilityLabel="Contraseña"
      />
      {error ? <Text accessibilityLiveRegion="polite">{error}</Text> : null}
      <Pressable onPress={onSubmit} disabled={loading} accessibilityRole="button">
        {loading ? <ActivityIndicator /> : <Text>Continuar</Text>}
      </Pressable>
    </View>
  );
}
```

Alinea detalles con **alexandria/chapters/fe-010-focus-visible-forms.md** (orden de foco y anuncios).

---

## Lista con pull-to-refresh

```tsx
// app/(tabs)/catalog.tsx — patrón FlatList + refreshControl + onEndReached paginado
import { FlatList, RefreshControl } from 'react-native';
// useInfiniteQuery desde @tanstack/react-query
```

---

## Detalle con ruta dinámica

```tsx
// app/product/[id].tsx
import { useLocalSearchParams } from 'expo-router';

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // useQuery(['product', id], fetchProduct)
  return null;
}
```

---

## Perfil y logout

- Botón **Cerrar sesión** que borra token seguro (Keychain / SecureStore) y resetea caché de React Query.
- No guardar refresh token en `AsyncStorage` sin cifrar si el modelo de amenaza lo exige.

---

## API compartida con web

- Misma API que **03-crud-api.md** o **02-crud-completo.md**; base URL desde `EXPO_PUBLIC_API_URL`.

---

## Referencias en el repo

- **../13-mobile/README.md** — índice móvil del conocimiento.
- **../13-mobile/03-mobile-patterns.md** — patrones adicionales.
- **01-auth-system.md** — JWT y refresh en backend.
