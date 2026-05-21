# Web Performance / Performance Web

## 📌 Reglas para IA / AI Rules
- **Mide antes de optimizar** — usa Lighthouse / WebPageTest antes de hacer cambios
- **LCP < 2.5s, FID < 100ms, CLS < 0.1** — Core Web Vitals son métricas de negocio
- **El bundle más rápido es el que no se descarga** — tree-shaking, code splitting, lazy loading
- **Carga lo crítico primero** — above-the-fold content sin JavaScript blocking

---

## 📖 Core Web Vitals

| Métrica | Significado | Meta (Good) | Herramienta |
|---------|-------------|-------------|-------------|
| **LCP** (Largest Contentful Paint) | Velocidad de carga del contenido principal | < 2.5s | Lighthouse |
| **FID** (First Input Delay) → **INP** | Responsividad a interacciones | < 100ms | CrUX |
| **CLS** (Cumulative Layout Shift) | Estabilidad visual | < 0.1 | Lighthouse |
| **TTFB** (Time to First Byte) | Velocidad del servidor | < 800ms | WebPageTest |
| **FCP** (First Contentful Paint) | Primer pixel visible | < 1.8s | Lighthouse |

---

## 📖 Optimización de JavaScript

### Code Splitting (Next.js / React)
```typescript
// ✅ Dynamic import — solo carga el componente cuando se necesita
import dynamic from 'next/dynamic';

const HeavyChartComponent = dynamic(
  () => import('./HeavyChartComponent'),
  {
    loading: () => <ChartSkeleton />,
    ssr: false // no renderizar en servidor si no es necesario
  }
);

// ✅ Lazy loading con React.lazy
const UserDashboard = lazy(() => import('./UserDashboard'));

function App() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <UserDashboard />
    </Suspense>
  );
}
```

### Bundle Analysis
```bash
# Analizar qué ocupa espacio en el bundle
npx @next/bundle-analyzer   # Next.js
npx webpack-bundle-analyzer # Webpack

# Evitar importar librerías completas
# ❌ Importa TODA la librería
import _ from 'lodash';
const result = _.sortBy(items, 'name');

# ✅ Importa solo la función necesaria
import sortBy from 'lodash/sortBy';
const result = sortBy(items, 'name');

# ✅ Mejor aún: usa alternativas nativas
const result = [...items].sort((a, b) => a.name.localeCompare(b.name));
```

---

## 📖 Optimización de Imágenes

```html
<!-- ✅ Imágenes responsivas con srcset -->
<img
  src="image-800w.jpg"
  srcset="
    image-400w.jpg  400w,
    image-800w.jpg  800w,
    image-1200w.jpg 1200w
  "
  sizes="
    (max-width: 600px) 400px,
    (max-width: 1000px) 800px,
    1200px
  "
  alt="Descriptive alt text"
  width="800"
  height="600"
  loading="lazy"
  decoding="async"
/>

<!-- ✅ WebP con fallback -->
<picture>
  <source type="image/avif" srcset="image.avif" />
  <source type="image/webp" srcset="image.webp" />
  <img src="image.jpg" alt="..." width="800" height="600" />
</picture>

<!-- ✅ Imagen crítica (above the fold) — NO lazy load, fetchpriority high -->
<img
  src="hero.webp"
  alt="Hero image"
  fetchpriority="high"
  loading="eager"
  width="1200"
  height="600"
/>
```

### Next.js Image Optimization
```tsx
import Image from 'next/image';

// ✅ Next.js maneja formato, tamaño, lazy loading y CLS automáticamente
<Image
  src="/hero.jpg"
  alt="Hero image"
  width={1200}
  height={600}
  priority={true}     // LCP image — no lazy load
  quality={85}
  placeholder="blur"
  blurDataURL="data:image/jpeg;base64,..."
/>
```

---

## 📖 Caché HTTP / HTTP Caching

```
Cache-Control headers:

Assets estáticos (con hash en filename: main.abc123.js):
  Cache-Control: public, max-age=31536000, immutable
  → Se cachean por 1 año, nunca revalidados

HTML pages:
  Cache-Control: no-cache
  → Se revalida en cada request (pero puede servirse desde caché si ETag coincide)

APIs que no cambian frecuentemente:
  Cache-Control: public, max-age=60, stale-while-revalidate=300
  → Sirve desde caché 60s, revalida en background los siguientes 300s

Datos privados del usuario:
  Cache-Control: private, no-store
  → Nunca cachear en CDN/proxies intermedios
```

```typescript
// Express — headers de caché para assets estáticos
app.use('/static', express.static('public', {
  maxAge: '1y',     // 1 año para assets con hash
  immutable: true,
  etag: false,
  lastModified: false
}));

// API con stale-while-revalidate
app.get('/api/v1/products', (req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.json(products);
});
```

---

## 📖 Critical Rendering Path

```html
<!-- ✅ CSS crítico inline, resto diferido -->
<head>
  <style>
    /* Solo CSS necesario para above-the-fold */
    body { margin: 0; font-family: system-ui; }
    .header { background: #2563eb; color: white; padding: 1rem; }
    .hero { min-height: 60vh; display: flex; align-items: center; }
  </style>
  
  <!-- CSS no-crítico cargado de forma no bloqueante -->
  <link rel="preload" href="/styles/main.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link rel="stylesheet" href="/styles/main.css"></noscript>
  
  <!-- Preconectar a orígenes externos críticos -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://api.myapp.com">
  
  <!-- DNS prefetch para recursos que se cargarán después -->
  <link rel="dns-prefetch" href="https://analytics.myapp.com">
</head>

<!-- ✅ Scripts al final o con defer/async -->
<script defer src="/js/analytics.js"></script>      <!-- defer: ejecuta después del HTML -->
<script async src="/js/chat-widget.js"></script>    <!-- async: ejecuta cuando descarga -->
<!-- ❌ Nunca scripts blocking en <head> sin defer/async -->
```

---

## 📖 Database Query Performance

```typescript
// ✅ Selecciona solo los campos necesarios (no SELECT *)
const users = await prisma.user.findMany({
  select: { id: true, name: true, email: true },  // no trae avatar, passwordHash, etc.
  where: { isActive: true },
  take: 20
});

// ✅ Connection pooling configurado correctamente
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  }
});
// En producción, PgBouncer o la configuración de pool de Prisma

// ✅ Evitar queries síncronas en series cuando pueden ir en paralelo
// ❌ Serie — espera 300ms + 200ms = 500ms
const user   = await userService.getById(userId);
const orders = await orderService.getByUserId(userId);

// ✅ Paralelo — espera solo max(300ms, 200ms) = 300ms
const [user, orders] = await Promise.all([
  userService.getById(userId),
  orderService.getByUserId(userId)
]);
```

---

## 📚 Referencias / References
- [web.dev Performance](https://web.dev/performance/)
- [Core Web Vitals](https://web.dev/vitals/)
- [Lighthouse](https://developer.chrome.com/docs/lighthouse/)
- [WebPageTest](https://www.webpagetest.org/)
- [HTTP Caching — MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching)
