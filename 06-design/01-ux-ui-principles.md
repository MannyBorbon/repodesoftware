# UX/UI Principles / Principios de Diseño UX/UI

## 📌 Reglas para IA / AI Rules
- **Jerarquía visual clara**: el elemento más importante debe ser el más prominente
- **Consistencia**: mismo componente, mismo comportamiento, siempre
- **Feedback inmediato**: toda acción del usuario debe tener respuesta visual en < 100ms
- **Estados completos**: diseña idle, hover, active, focus, disabled, loading, error, empty para cada componente

---

## 📖 Los 10 Principios de Usabilidad de Nielsen

```
1. Visibilidad del estado del sistema
   → El usuario siempre debe saber qué está pasando (loading, success, error)

2. Correspondencia sistema-mundo real
   → Usa lenguaje y conceptos del usuario, no jerga técnica

3. Control y libertad del usuario
   → Permite deshacer/rehacer. Salidas de emergencia claras.

4. Consistencia y estándares
   → Convenciones de plataforma. Los usuarios no deben adivinar.

5. Prevención de errores
   → Mejor prevenir que mostrar mensajes de error

6. Reconocimiento antes que recuerdo
   → Minimiza la carga de memoria del usuario. Muestra opciones visibles.

7. Flexibilidad y eficiencia de uso
   → Shortcuts para usuarios avanzados. El diseño escala con la experiencia.

8. Diseño estético y minimalista
   → Solo información relevante. Cada elemento extra compite por atención.

9. Ayudar a reconocer, diagnosticar y recuperarse de errores
   → Mensajes de error en lenguaje llano, describe el problema y sugiere solución.

10. Ayuda y documentación
    → Aunque mejor si no se necesita, debe ser fácil de buscar y usar.
```

---

## 📖 Espaciado y Sistema de Grid

```css
/* ✅ Sistema de espaciado consistente basado en múltiplos de 4px (o 8px) */
:root {
  --space-1:  4px;   /* 0.25rem */
  --space-2:  8px;   /* 0.5rem  */
  --space-3:  12px;  /* 0.75rem */
  --space-4:  16px;  /* 1rem    — base unit */
  --space-5:  20px;  /* 1.25rem */
  --space-6:  24px;  /* 1.5rem  */
  --space-8:  32px;  /* 2rem    */
  --space-10: 40px;  /* 2.5rem  */
  --space-12: 48px;  /* 3rem    */
  --space-16: 64px;  /* 4rem    */
  --space-20: 80px;  /* 5rem    */
  --space-24: 96px;  /* 6rem    */
}

/* ✅ Grid de 12 columnas */
.container {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: var(--space-4);
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 var(--space-4);
}

@media (min-width: 768px) {
  .container { padding: 0 var(--space-8); }
}
```

---

## 📖 Tipografía

```css
/* ✅ Escala tipográfica modular (ratio 1.25 — Major Third) */
:root {
  --text-xs:   0.64rem;   /* 10.24px */
  --text-sm:   0.8rem;    /* 12.8px  */
  --text-base: 1rem;      /* 16px — base */
  --text-lg:   1.25rem;   /* 20px   */
  --text-xl:   1.563rem;  /* 25px   */
  --text-2xl:  1.953rem;  /* 31px   */
  --text-3xl:  2.441rem;  /* 39px   */
  --text-4xl:  3.052rem;  /* 49px   */

  /* Line heights */
  --leading-tight:  1.25;
  --leading-normal: 1.5;
  --leading-relaxed: 1.75;

  /* Font weights */
  --font-normal:    400;
  --font-medium:    500;
  --font-semibold:  600;
  --font-bold:      700;
}

/* Reglas de legibilidad:
   - Texto de cuerpo: 16px mínimo, line-height 1.5-1.75
   - Líneas: 45-75 caracteres de ancho (45-75ch)
   - Contraste: ratio mínimo 4.5:1 para texto normal (WCAG AA)
*/
body {
  font-size: var(--text-base);
  line-height: var(--leading-normal);
  max-width: 65ch; /* para contenido de texto largo */
}
```

---

## 📖 Color System

```css
:root {
  /* Paleta semántica — nombres por función, no por color */
  --color-primary:        hsl(221, 83%, 53%);
  --color-primary-hover:  hsl(221, 83%, 43%);
  --color-primary-light:  hsl(221, 83%, 95%);

  --color-success:        hsl(142, 71%, 45%);
  --color-success-bg:     hsl(142, 71%, 95%);
  --color-warning:        hsl(38, 92%, 50%);
  --color-warning-bg:     hsl(38, 92%, 95%);
  --color-error:          hsl(0, 84%, 60%);
  --color-error-bg:       hsl(0, 84%, 97%);

  --color-text-primary:   hsl(222, 47%, 11%);
  --color-text-secondary: hsl(215, 16%, 47%);
  --color-text-disabled:  hsl(215, 16%, 70%);

  --color-border:         hsl(214, 32%, 91%);
  --color-bg:             hsl(0, 0%, 100%);
  --color-bg-subtle:      hsl(210, 40%, 98%);
}

/* Verificar contraste:
   Primary sobre white:   21:1 ✅
   Text-secondary sobre white: 5.2:1 ✅ (WCAG AA)
   Text-disabled: solo para texto decorativo no interactivo
*/
```

---

## 📖 Estados de Componentes

```tsx
// ✅ Diseña TODOS los estados de un componente
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'destructive' | 'ghost';
  size: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  isDisabled?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}

// Estados a diseñar:
// idle, hover, active (pressed), focus, loading, disabled
// Para inputs: además empty, filled, error, success

function Button({ isLoading, isDisabled, children, onClick, ...props }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={isDisabled || isLoading}
      aria-busy={isLoading}
      className={cn(
        'button',
        props.variant,
        props.size,
        isLoading && 'loading',
        isDisabled && 'disabled'
      )}
    >
      {isLoading ? <Spinner aria-hidden="true" /> : null}
      <span className={isLoading ? 'sr-only' : undefined}>{children}</span>
      {isLoading ? <span aria-live="polite">Loading...</span> : null}
    </button>
  );
}
```

---

## 📖 Patrones de UX Comunes

```
Forms (Formularios):
  ✅ Labels visibles siempre (no solo placeholder)
  ✅ Validación en tiempo real (onBlur, no onChange)
  ✅ Agrupa campos relacionados
  ✅ Botón de submit claramente identificado
  ✅ Error messages junto al campo que lo causó
  ✅ Confirmación positiva (checkmark verde cuando está correcto)

Navigation:
  ✅ Indica dónde está el usuario (breadcrumb, active state)
  ✅ Máximo 2 niveles de profundidad en menús
  ✅ Links de navegación con descripción suficiente (no "click aquí")
  ✅ Back button behavior predecible

Feedback & Loading:
  ✅ Skeleton screens para loading (mejor que spinners genéricos)
  ✅ Optimistic UI para operaciones rápidas
  ✅ Toast notifications para acciones completadas
  ✅ Progress bar para operaciones largas (> 3 segundos)
  ✅ Estado vacío ("empty state") con acción clara

Error States:
  ✅ Mensaje claro de qué salió mal
  ✅ Qué puede hacer el usuario para resolverlo
  ✅ Botón de "reintentar" cuando aplique
  ✅ Contacto de soporte como último recurso
```

---

## 📚 Referencias / References
- [Nielsen Norman Group](https://www.nngroup.com/)
- [Laws of UX](https://lawsofux.com/)
- [Material Design Guidelines](https://m3.material.io/)
- [Human Interface Guidelines (Apple)](https://developer.apple.com/design/human-interface-guidelines/)
- [Inclusive Components — Heydon Pickering](https://inclusive-components.design/)
