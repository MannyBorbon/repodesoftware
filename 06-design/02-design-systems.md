# Design Systems / Sistemas de Diseño

## 📌 Reglas para IA / AI Rules
- **Design tokens primero** — define los valores base antes de crear componentes
- **Un componente = un propósito** — `Button` hace botones, no también tabs
- **Documenta el cuándo NO usar** un componente, no solo el cuándo sí usarlo
- **Los componentes son contratos** — cambiar su API es un breaking change

---

## 📖 Design Tokens — La base del sistema

```typescript
// tokens.ts — La fuente de verdad del sistema visual
export const tokens = {
  color: {
    brand: {
      primary:   '#2563EB',
      secondary: '#7C3AED',
    },
    semantic: {
      success: '#16A34A',
      warning: '#D97706',
      error:   '#DC2626',
      info:    '#0284C7',
    },
    neutral: {
      50:  '#F8FAFC',
      100: '#F1F5F9',
      200: '#E2E8F0',
      300: '#CBD5E1',
      400: '#94A3B8',
      500: '#64748B',
      600: '#475569',
      700: '#334155',
      800: '#1E293B',
      900: '#0F172A',
    }
  },

  spacing: {
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    6: '24px',
    8: '32px',
    12: '48px',
    16: '64px',
  },

  fontSize: {
    xs:   '0.75rem',   // 12px
    sm:   '0.875rem',  // 14px
    base: '1rem',      // 16px
    lg:   '1.125rem',  // 18px
    xl:   '1.25rem',   // 20px
    '2xl': '1.5rem',   // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem',  // 36px
  },

  borderRadius: {
    sm:   '4px',
    md:   '6px',
    lg:   '8px',
    xl:   '12px',
    full: '9999px',
  },

  shadow: {
    sm:  '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md:  '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg:  '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl:  '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  },

  zIndex: {
    base:    0,
    raised:  10,
    overlay: 20,
    modal:   30,
    toast:   40,
    tooltip: 50,
  }
} as const;

// Generar CSS custom properties automáticamente desde los tokens
// → compatible con Tailwind, CSS-in-JS, styled-components
```

---

## 📖 Estructura de Componentes

```
design-system/
├── tokens/
│   ├── colors.ts
│   ├── spacing.ts
│   ├── typography.ts
│   └── index.ts
├── components/
│   ├── primitives/         ← átomos (Button, Input, Badge)
│   │   ├── Button/
│   │   │   ├── Button.tsx
│   │   │   ├── Button.test.tsx
│   │   │   ├── Button.stories.tsx
│   │   │   └── index.ts
│   │   ├── Input/
│   │   ├── Select/
│   │   └── Badge/
│   ├── compounds/          ← moléculas (FormField, SearchBar, Card)
│   │   ├── FormField/
│   │   ├── SearchBar/
│   │   └── DataTable/
│   └── layouts/            ← organismos (Header, Sidebar, PageLayout)
│       ├── Header/
│       └── PageLayout/
├── hooks/
│   ├── useDisclosure.ts    ← abre/cierra modales, drawers
│   ├── useMediaQuery.ts
│   └── useDebounce.ts
└── utils/
    ├── cn.ts               ← clsx + tailwind-merge
    └── a11y.ts
```

---

## 📖 Componente Button — Ejemplo Completo

```tsx
import { forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const buttonVariants = cva(
  // Base styles — aplicados siempre
  'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary:     'bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-600',
        secondary:   'bg-gray-100 text-gray-900 hover:bg-gray-200 focus-visible:ring-gray-400',
        destructive: 'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600',
        ghost:       'hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-gray-400',
        link:        'text-blue-600 underline-offset-4 hover:underline focus-visible:ring-blue-600',
      },
      size: {
        sm:      'h-8 px-3 text-sm',
        default: 'h-10 px-4',
        lg:      'h-12 px-6 text-lg',
        icon:    'h-10 w-10',
      }
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default'
    }
  }
);

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(({
  className,
  variant,
  size,
  isLoading,
  leftIcon,
  rightIcon,
  children,
  disabled,
  ...props
}, ref) => {
  return (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : leftIcon ? (
        <span className="mr-2" aria-hidden="true">{leftIcon}</span>
      ) : null}
      {children}
      {rightIcon && !isLoading ? (
        <span className="ml-2" aria-hidden="true">{rightIcon}</span>
      ) : null}
    </button>
  );
});

Button.displayName = 'Button';
export { Button, buttonVariants };
```

---

## 📖 Storybook — Documentación Viva

```tsx
// Button.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Primitives/Button',
  component: Button,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Primary UI component for user interaction. Use `variant` for semantic meaning and `size` for hierarchy.'
      }
    }
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      description: 'Visual style variant. Use `primary` for main CTAs, `secondary` for alternative actions, `destructive` for irreversible actions.'
    }
  }
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: { children: 'Create Order', variant: 'primary' }
};

export const Loading: Story = {
  args: { children: 'Saving...', isLoading: true }
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
    </div>
  )
};
```

---

## 📚 Referencias / References
- [Atomic Design — Brad Frost](https://atomicdesign.bradfrost.com/)
- [Design Tokens W3C Community Group](https://www.designtokens.org/)
- [Storybook Documentation](https://storybook.js.org/)
- [shadcn/ui — Exemplary Design System](https://ui.shadcn.com/)
- [Radix UI — Accessible Primitives](https://www.radix-ui.com/)
