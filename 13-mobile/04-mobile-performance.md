# Mobile Performance / Rendimiento Móvil

## 📌 Reglas para IA / AI Rules
- **60 FPS es el objetivo mínimo** — por debajo de 60 el usuario percibe lag; por debajo de 30 la app se siente rota
- **El JS thread y el UI thread son separados en React Native** — las animaciones deben correr en el UI thread (Reanimated)
- **Mide en dispositivos reales** — el simulador de iOS y el emulador de Android son más rápidos que el hardware real
- **Bundle size afecta el tiempo de startup** — cada KB de JS extra ralentiza el cold start

---

## 📖 Métricas de Performance Móvil

```
FRAME RATE (FPS):
  60 FPS: 16.67ms por frame — objetivo mínimo para scroll fluido
  120 FPS: 8.33ms — high-refresh rate (iPhone Pro, Pixel)
  < 30 FPS: percibido como congelado

  Herramientas:
    Android: adb shell dumpsys gfxinfo com.myapp
    iOS: Instruments > Core Animation
    React Native: Flipper + Perf Monitor

STARTUP TIME:
  Time to Interactive (TTI): < 2 segundos (objetivo)
  Desglose:
    - App launch: SO carga el proceso
    - JS bundle load: deserializar y ejecutar el bundle
    - Component mount: primer render de la pantalla principal
    - Data fetch: primera carga de datos

MEMORY:
  Android: "Low Memory Killer" mata apps al 80% RAM
  iOS: sistema similar, más agresivo con apps en background
  
  Señales de problema:
    - App crashes sin error evidente → out of memory
    - App más lenta con el tiempo → memory leak
    - Consumo de RAM crece en cada navegación → references no limpiadas

BATTERY:
  CPU: la fuente principal de consumo de batería
  GPS: muy costoso; usar con discreción
  Bluetooth/WiFi scanning: costoso; solo cuando necesario
  Background tasks: limitados por el OS; usar sparingly
```

---

## 📖 Animaciones de Alto Rendimiento (React Native Reanimated)

```typescript
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  withSequence,
  Easing,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

// ✅ Reanimated 3: animaciones en el UI thread (sin pasar por JS)
// ❌ Animated API nativo: a veces corre en JS thread → janky

// Botón con press animation que corre 100% en UI thread
function AnimatedButton({ onPress, children }: { onPress: () => void; children: React.ReactNode }) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const gesture = Gesture.Tap()
    .onBegin(() => {
      'worklet'; // ← Este código corre en el UI thread, no en JS
      scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
      opacity.value = withTiming(0.8, { duration: 100 });
    })
    .onFinalize(() => {
      'worklet';
      scale.value = withSpring(1, { damping: 15, stiffness: 300 });
      opacity.value = withTiming(1, { duration: 100 });
      runOnJS(onPress)(); // Volver al JS thread para llamar onPress
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={animatedStyle}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

// Scroll-based animations (parallax, sticky header)
function ParallaxHeader({ scrollY }: { scrollY: Animated.SharedValue<number> }) {
  const HEADER_HEIGHT = 200;
  const SCROLL_DISTANCE = 100;

  const headerStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollY.value,
      [0, SCROLL_DISTANCE],
      [0, -50],
      Extrapolation.CLAMP
    );
    
    const opacity = interpolate(
      scrollY.value,
      [0, SCROLL_DISTANCE],
      [1, 0],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ translateY }],
      opacity,
    };
  });

  return (
    <Animated.View style={[styles.header, headerStyle, { height: HEADER_HEIGHT }]}>
      {/* Header content */}
    </Animated.View>
  );
}

// FlashList: alternativa más rápida a FlatList
import { FlashList } from '@shopify/flash-list';

function OptimizedProductList({ products }: { products: Product[] }) {
  return (
    <FlashList
      data={products}
      renderItem={({ item }) => <ProductCard product={item} />}
      estimatedItemSize={120}  // ← Requerido por FlashList, permite skip del layout pass
      keyExtractor={item => item.id}
    />
  );
}
```

---

## 📖 Optimización de Bundle Size

```bash
# Analizar el bundle de React Native
npx react-native bundle --platform android --dev false \
  --entry-file index.js --bundle-output /tmp/bundle.js

# Herramienta visual: Metro Bundle Visualizer
npx react-native-bundle-visualizer

# Resultado: muestra qué módulos ocupan más espacio
# Buscar: módulos grandes no usados, duplicados de librerías

# Herramientas de reducción:
# 1. Importaciones específicas (tree shaking)
import { format } from 'date-fns';            # ✅ Solo importa format
import * as dateFns from 'date-fns';           # ❌ Importa toda la librería

# 2. Lazy loading de pantallas
const HeavyScreen = lazy(() => import('./HeavyScreen'));

# 3. Hermes JS engine (habilitado por defecto en React Native 0.70+)
# Reduce startup time ~50% con bytecode precompiled

# Flutter: analizar app size
flutter build apk --analyze-size
# Output: tree de módulos por tamaño

# App Bundle vs APK
flutter build appbundle  # ← para Play Store (30% más pequeño)
flutter build apk        # ← para sideloading
```

---

## 📖 Profiling y Debugging de Performance

```typescript
// React Native Perf Monitor (durante desarrollo)
// En el app: Shake device → "Show Perf Monitor"
// Muestra: FPS, JS thread load, UI thread load

// Flipper plugins para performance
// 1. React DevTools: inspeccionar árbol de componentes, re-renders
// 2. Network Inspector: ver todas las requests HTTP
// 3. Hermes Debugger: CPU profiling del JS thread

// Medir tiempo de render de componentes
import { Profiler } from 'react';

function onRenderCallback(
  id: string,
  phase: 'mount' | 'update',
  actualDuration: number,
  baseDuration: number,
  startTime: number,
  commitTime: number
) {
  if (actualDuration > 16) { // > 1 frame
    console.warn(`Slow render: ${id} took ${actualDuration.toFixed(2)}ms (phase: ${phase})`);
  }
}

// Envolver componentes lentos
<Profiler id="ProductList" onRender={onRenderCallback}>
  <ProductList products={products} />
</Profiler>

// Detectar re-renders innecesarios en desarrollo
import { useWhyDidYouUpdate } from 'ahooks';

function ProductCard({ product }: { product: Product }) {
  if (__DEV__) {
    useWhyDidYouUpdate('ProductCard', { product });
    // Log: "ProductCard re-rendered due to: product.price changed from 29.99 to 29.99"
    // Revela: re-renders con los mismos valores (falta memoización del objeto)
  }
  // ...
}
```

---

## 📖 Optimización de Imágenes

```typescript
// React Native: Optimización de imágenes
import { Image } from 'expo-image'; // Mejor que el Image nativo

// expo-image: blurhash placeholder, caché agresivo, formatos modernos
<Image
  source={{ uri: product.imageUrl }}
  style={{ width: 200, height: 200 }}
  placeholder={product.blurhash}       // Placeholder borroso mientras carga
  contentFit="cover"
  transition={200}                      // Fade in suave
  cachePolicy="memory-disk"             // Caché en memoria + disco
  recyclingKey={product.id}             // Permite reciclar el componente en listas
/>

// Generar blurhash en el servidor
// npm install sharp blurhash
import sharp from 'sharp';
import { encode } from 'blurhash';

async function generateBlurhash(imagePath: string): Promise<string> {
  const { data, info } = await sharp(imagePath)
    .raw()
    .ensureAlpha()
    .resize(32, 32, { fit: 'inside' })
    .toBuffer({ resolveWithObject: true });
  
  return encode(new Uint8ClampedArray(data), info.width, info.height, 4, 4);
}

// Responsive images en Android / iOS
// Agregar múltiples resoluciones en /android/res/drawable-* o /ios/
// Nombrar: image.png, image@2x.png, image@3x.png
```

---

## 📚 Referencias / References
- [React Native Performance](https://reactnative.dev/docs/performance)
- [React Native Reanimated 3](https://docs.swmansion.com/react-native-reanimated/)
- [FlashList by Shopify](https://shopify.github.io/flash-list/)
- [Expo Image](https://docs.expo.dev/versions/latest/sdk/image/)
- [Flutter Performance Best Practices](https://docs.flutter.dev/perf/best-practices)
