# Mobile Patterns / Patrones Móviles

## 📌 Reglas para IA / AI Rules
- **Offline-first es la arquitectura correcta para mobile** — diseña primero sin red, luego agrega sincronización
- **Las notificaciones push requieren permisos explícitos** — pide el permiso en el momento correcto, con contexto
- **Deep links deben funcionar aunque la app no esté instalada** — usa Universal Links / App Links con fallback web
- **Secure Storage para datos sensibles** — Keychain (iOS) y Keystore (Android); nunca AsyncStorage para tokens

---

## 📖 Offline-First Architecture

```typescript
// React Native — Estrategia Offline-First con TanStack Query + SQLite

// 1. La app funciona completamente sin red
// 2. Los cambios locales se sincronizan cuando hay conexión
// 3. Los conflictos se resuelven con estrategia predefinida

import NetInfo from '@react-native-community/netinfo';
import { useMutation, useQuery } from '@tanstack/react-query';
import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('app.db');

// ✅ Schema local (SQLite) espeja la API remota
db.execSync(`
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    status TEXT NOT NULL,
    total REAL NOT NULL,
    items TEXT NOT NULL,  -- JSON serialized
    synced_at TEXT,       -- NULL = pendiente de sincronizar
    updated_at TEXT NOT NULL
  );
  
  CREATE TABLE IF NOT EXISTS sync_queue (
    id TEXT PRIMARY KEY,
    entity_type TEXT NOT NULL,  -- 'order', 'review', etc.
    entity_id TEXT NOT NULL,
    operation TEXT NOT NULL,    -- 'create', 'update', 'delete'
    payload TEXT NOT NULL,      -- JSON
    created_at TEXT NOT NULL,
    retry_count INTEGER DEFAULT 0
  );
`);

// Hook que sirve datos locales y sincroniza en background
function useOrders() {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      // Siempre leer desde SQLite primero (offline-first)
      const localOrders = db.getAllSync<Order>('SELECT * FROM orders ORDER BY updated_at DESC');

      // Sincronizar en background (no bloquea el render)
      syncInBackground(queryClient);

      return localOrders;
    },
    networkMode: 'always', // Siempre ejecutar aunque no haya red
  });
}

// Crear orden con optimistic local storage
function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderData: CreateOrderData) => {
      const localId = generateId();
      const now = new Date().toISOString();

      // 1. Guardar localmente SIEMPRE (sea cual sea la conectividad)
      db.runSync(
        'INSERT INTO orders VALUES (?, ?, ?, ?, ?, NULL, ?)',
        [localId, orderData.userId, 'pending', orderData.total,
         JSON.stringify(orderData.items), now]
      );

      // 2. Encolar para sincronización
      db.runSync(
        'INSERT INTO sync_queue VALUES (?, ?, ?, ?, ?, ?, 0)',
        [generateId(), 'order', localId, 'create', JSON.stringify({ ...orderData, localId }), now]
      );

      return { localId };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      syncQueue(); // Intentar sincronizar inmediatamente
    },
  });
}

// Sincronizador de cola
async function syncQueue(): Promise<void> {
  const isConnected = (await NetInfo.fetch()).isConnected;
  if (!isConnected) return;

  const pending = db.getAllSync<SyncQueueItem>(
    'SELECT * FROM sync_queue WHERE retry_count < 3 ORDER BY created_at'
  );

  for (const item of pending) {
    try {
      const payload = JSON.parse(item.payload);

      if (item.operation === 'create' && item.entity_type === 'order') {
        const remoteOrder = await apiClient.createOrder(payload);
        
        // Actualizar con el ID del servidor y marcar como sincronizado
        db.runSync(
          'UPDATE orders SET id = ?, synced_at = ? WHERE id = ?',
          [remoteOrder.id, new Date().toISOString(), payload.localId]
        );
        db.runSync('DELETE FROM sync_queue WHERE id = ?', [item.id]);
      }
    } catch (error) {
      db.runSync(
        'UPDATE sync_queue SET retry_count = retry_count + 1 WHERE id = ?',
        [item.id]
      );
    }
  }
}
```

---

## 📖 Push Notifications

```typescript
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

// Configurar el handler de notificaciones (en el root de la app)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// ✅ Pedir permiso en el momento correcto (no al primer inicio)
async function requestNotificationPermission(): Promise<string | null> {
  if (!Device.isDevice) return null; // Simulador no soporta push

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  
  if (existingStatus === 'denied') {
    // Usuario ya denegó — mostrar instrucciones para ir a Settings
    Alert.alert(
      'Notifications Disabled',
      'To receive order updates, enable notifications in Settings > MyApp > Notifications',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() }
      ]
    );
    return null;
  }

  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return null;

  // Obtener el token de push
  const token = await Notifications.getExpoPushTokenAsync({
    projectId: Constants.expoConfig?.extra?.eas?.projectId,
  });

  return token.data;
}

// Registrar el token en el backend
async function registerPushToken(userId: string): Promise<void> {
  const token = await requestNotificationPermission();
  if (!token) return;

  await apiClient.registerPushToken({
    userId,
    token,
    platform: Platform.OS,
    deviceId: Device.deviceName ?? 'unknown'
  });
}

// Manejar notificaciones recibidas (app en foreground)
useEffect(() => {
  const subscription = Notifications.addNotificationReceivedListener(notification => {
    const data = notification.request.content.data;
    logger.info({ notificationId: notification.request.identifier }, 'Notification received');
    
    // Actualizar caché de TanStack Query si llegan datos actualizados
    if (data.type === 'ORDER_STATUS_UPDATED') {
      queryClient.invalidateQueries({ queryKey: ['orders', data.orderId] });
    }
  });

  // Manejar tap en notificación (app en background o cerrada)
  const responseSubscription = Notifications.addNotificationResponseReceivedListener(response => {
    const data = response.notification.request.content.data;
    if (data.type === 'ORDER_STATUS_UPDATED') {
      router.push(`/orders/${data.orderId}`);
    }
  });

  return () => {
    subscription.remove();
    responseSubscription.remove();
  };
}, []);
```

---

## 📖 Secure Storage

```typescript
import * as SecureStore from 'expo-secure-store';
import * as Keychain from 'react-native-keychain';

// ✅ Tokens de autenticación → Secure Storage (iOS Keychain / Android Keystore)
// ❌ NUNCA AsyncStorage para tokens (no cifrado)

class TokenStorage {
  private static readonly ACCESS_TOKEN_KEY = 'access_token';
  private static readonly REFRESH_TOKEN_KEY = 'refresh_token';

  static async saveTokens(accessToken: string, refreshToken: string): Promise<void> {
    await Promise.all([
      SecureStore.setItemAsync(this.ACCESS_TOKEN_KEY, accessToken, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
      }),
      SecureStore.setItemAsync(this.REFRESH_TOKEN_KEY, refreshToken, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
      }),
    ]);
  }

  static async getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(this.ACCESS_TOKEN_KEY);
  }

  static async getRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync(this.REFRESH_TOKEN_KEY);
  }

  static async clearTokens(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(this.ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(this.REFRESH_TOKEN_KEY),
    ]);
  }
}

// Biometric authentication para datos muy sensibles
async function authenticateWithBiometrics(): Promise<boolean> {
  const credentials = await Keychain.getGenericPassword({
    authenticationPrompt: {
      title: 'Authentication Required',
      subtitle: 'Authenticate to access your payment methods',
      cancel: 'Cancel',
    },
    accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_ANY_OR_DEVICE_PASSCODE,
  });
  return credentials !== false;
}
```

---

## 📖 App State y Background Tasks

```typescript
import { AppState, AppStateStatus } from 'react-native';
import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';

// Reaccionar a cambios de estado de la app
useEffect(() => {
  const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
    if (nextState === 'active') {
      // App volvió al foreground
      queryClient.invalidateQueries(); // Refrescar datos
      syncQueue();                      // Sincronizar cambios pendientes
    }
  });

  return () => subscription.remove();
}, []);

// Background Fetch para sincronización periódica
const BACKGROUND_FETCH_TASK = 'background-sync';

TaskManager.defineTask(BACKGROUND_FETCH_TASK, async () => {
  try {
    await syncQueue();
    return BackgroundFetch.BackgroundFetchResult.NewData;
  } catch {
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

async function registerBackgroundSync(): Promise<void> {
  await BackgroundFetch.registerTaskAsync(BACKGROUND_FETCH_TASK, {
    minimumInterval: 15 * 60,  // 15 minutos (iOS puede espaciarlo más)
    stopOnTerminate: false,
    startOnBoot: true,
  });
}
```

---

## 📚 Referencias / References
- [Expo Documentation — Notifications](https://docs.expo.dev/push-notifications/overview/)
- [Expo SecureStore](https://docs.expo.dev/sdk/securestore/)
- [NetInfo — Network Status](https://github.com/react-native-netinfo/react-native-netinfo)
- [WatermelonDB — Offline-first DB](https://nozbe.github.io/WatermelonDB/)
- [Offline-First Apps — Nader Dabit](https://www.fullstackbook.com/)
