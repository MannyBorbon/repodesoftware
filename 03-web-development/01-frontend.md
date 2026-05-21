# Frontend Web Development

## 📌 Reglas para IA / AI Rules
- **Semantic HTML primero** — usa `<button>` para botones, `<nav>` para navegación, `<main>` para contenido principal
- **Accesibilidad no es opcional** — ARIA labels, contraste WCAG AA, navegación por teclado
- **Mobile-first CSS** — escribe estilos base para móvil, luego media queries para pantallas más grandes
- **Nunca bloquees el hilo principal** del navegador con tareas de más de 50ms

---

## 📖 HTML Semántico

```html
<!-- ❌ Sin semántica -->
<div class="header">
  <div class="nav">
    <div class="nav-item" onclick="go('/')">Home</div>
  </div>
</div>
<div class="content">
  <div class="card" onclick="openModal()">Ver más</div>
</div>

<!-- ✅ HTML semántico -->
<header>
  <nav aria-label="Main navigation">
    <ul>
      <li><a href="/">Home</a></li>
      <li><a href="/products" aria-current="page">Products</a></li>
    </ul>
  </nav>
</header>
<main>
  <article>
    <h1>Product Title</h1>
    <p>Description...</p>
    <button type="button" aria-haspopup="dialog">Ver más</button>
  </article>
</main>
<footer>
  <p><small>&copy; 2024 Company Name</small></p>
</footer>
```

---

## 📖 CSS — Patrones Modernos

### Mobile-First
```css
/* ✅ Base = móvil, luego escala hacia arriba */
.container {
  padding: 1rem;
  flex-direction: column;
}

@media (min-width: 768px) {   /* tablet */
  .container { flex-direction: row; }
}

@media (min-width: 1024px) {  /* desktop */
  .container { padding: 2rem; max-width: 1200px; margin: 0 auto; }
}

/* ❌ Desktop-first (requiere más overrides) */
.container {
  padding: 2rem;
  max-width: 1200px;
}
@media (max-width: 768px) {
  .container { padding: 1rem; max-width: 100%; } /* override */
}
```

### Custom Properties (Variables CSS)
```css
:root {
  /* Design tokens */
  --color-primary: #2563eb;
  --color-primary-hover: #1d4ed8;
  --color-error: #dc2626;
  --color-success: #16a34a;

  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;

  --font-size-sm: 0.875rem;
  --font-size-base: 1rem;
  --font-size-lg: 1.125rem;

  --border-radius: 0.375rem;
  --shadow-sm: 0 1px 2px rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px rgb(0 0 0 / 0.1);
}

/* Cambiar tema oscuro automáticamente */
@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #0f172a;
    --color-text: #f1f5f9;
  }
}
```

---

## 📖 Accesibilidad (WCAG 2.1 AA)

### Contraste de color
```
Texto normal (< 18px): ratio mínimo 4.5:1
Texto grande (≥ 18px o ≥ 14px bold): ratio mínimo 3:1

Herramienta: https://webaim.org/resources/contrastchecker/
```

### ARIA cuando el HTML nativo no alcanza
```html
<!-- ✅ Custom components necesitan ARIA -->
<div
  role="button"
  tabindex="0"
  aria-pressed="false"
  aria-label="Toggle dark mode"
  onkeydown="if(event.key==='Enter'||event.key===' ')toggle()"
  onclick="toggle()"
>
  🌙
</div>

<!-- ✅ Modals -->
<div
  role="dialog"
  aria-modal="true"
  aria-labelledby="modal-title"
  aria-describedby="modal-desc"
>
  <h2 id="modal-title">Confirm Order</h2>
  <p id="modal-desc">Are you sure you want to place this order?</p>
  <button autofocus>Confirm</button>
  <button>Cancel</button>
</div>

<!-- ✅ Forms accesibles -->
<label for="email">Email address <span aria-hidden="true">*</span></label>
<input
  type="email"
  id="email"
  name="email"
  required
  aria-describedby="email-error"
  aria-invalid="true"
/>
<span id="email-error" role="alert">Please enter a valid email address</span>
```

### Focus management
```typescript
// ✅ Gestiona el foco cuando abres modales/drawers
function openModal(): void {
  modal.showModal();
  // Mueve el foco al primer elemento interactivo del modal
  const firstFocusable = modal.querySelector<HTMLElement>(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  firstFocusable?.focus();
}

function closeModal(): void {
  modal.close();
  triggerButton.focus(); // devuelve foco al elemento que abrió el modal
}
```

---

## 📖 JavaScript en el Navegador

### Event Delegation
```javascript
// ❌ Listener en cada elemento (costoso en listas grandes)
items.forEach(item => {
  item.addEventListener('click', handleClick);
});

// ✅ Un solo listener en el contenedor
list.addEventListener('click', (event) => {
  const item = event.target.closest('[data-item-id]');
  if (!item) return;
  handleClick(item.dataset.itemId);
});
```

### Intersection Observer (lazy loading)
```javascript
// ✅ Lazy load de imágenes sin librería externa
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const img = entry.target;
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
      observer.unobserve(img);
    }
  });
}, { rootMargin: '200px' }); // carga 200px antes de que sea visible

document.querySelectorAll('img[data-src]').forEach(img => observer.observe(img));
```

### Web Workers (tareas pesadas off-main-thread)
```javascript
// ✅ Cálculos costosos en background thread
const worker = new Worker('./processing-worker.js');

worker.postMessage({ type: 'PROCESS_DATA', data: largeDataset });

worker.onmessage = ({ data }) => {
  if (data.type === 'RESULT') {
    updateUI(data.result);
  }
};

// processing-worker.js
self.onmessage = ({ data }) => {
  if (data.type === 'PROCESS_DATA') {
    const result = heavyComputation(data.data); // no bloquea la UI
    self.postMessage({ type: 'RESULT', result });
  }
};
```

---

## 📖 React — Patrones y Reglas

```typescript
// ✅ Componentes pequeños y con responsabilidad única
function UserCard({ user }: { user: User }) {
  return (
    <article className="user-card">
      <UserAvatar src={user.avatarUrl} name={user.name} />
      <UserInfo name={user.name} email={user.email} />
      <UserActions userId={user.id} />
    </article>
  );
}

// ✅ Custom hooks para lógica reutilizable
function useUser(userId: string) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false; // evita actualizaciones en componentes desmontados
    setLoading(true);
    userService.getById(userId)
      .then(u => { if (!cancelled) setUser(u); })
      .catch(e => { if (!cancelled) setError(e); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [userId]);

  return { user, loading, error };
}

// ✅ Memoization solo cuando hay problema de performance MEDIDO
const ExpensiveList = memo(function ExpensiveList({ items }: { items: Item[] }) {
  return <ul>{items.map(item => <li key={item.id}>{item.name}</li>)}</ul>;
});

// ❌ memo en componentes ligeros es overhead sin beneficio
```

---

## 📚 Referencias / References
- [MDN Web Docs](https://developer.mozilla.org/)
- [Web.dev — Google](https://web.dev/)
- [A11Y Project](https://www.a11yproject.com/)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [CSS Tricks](https://css-tricks.com/)
