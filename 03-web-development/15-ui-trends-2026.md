# UI Trends 2026 — Herramientas y Patrones Dominantes

> Lo que está dominando el frontend en 2026. Código listo para usar.

---

## 1. SHADCN/UI — El Nuevo Estándar

### Instalación
```bash
npx shadcn@latest init
npx shadcn@latest add button card dialog form input table
```

### Variables semánticas — cambiar tema entero en CSS
```css
/* globals.css */
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  --muted: 210 40% 96.1%;
  --muted-foreground: 215.4 16.3% 46.9%;
  --border: 214.3 31.8% 91.4%;
  --radius: 0.5rem;
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --primary: 217.2 91.2% 59.8%;
  /* Solo cambiar estas variables = tema oscuro completo */
}
```

### Componentes de uso frecuente
```tsx
// Botón con variantes:
import { Button } from '@/components/ui/button'
<Button variant="default">Guardar</Button>
<Button variant="destructive">Eliminar</Button>
<Button variant="outline">Cancelar</Button>
<Button variant="ghost">Ver más</Button>
<Button size="sm" disabled>Procesando...</Button>

// Card:
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
<Card>
  <CardHeader>
    <CardTitle>Título</CardTitle>
    <CardDescription>Descripción</CardDescription>
  </CardHeader>
  <CardContent>Contenido</CardContent>
</Card>

// Dialog:
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
<Dialog>
  <DialogTrigger asChild>
    <Button>Abrir</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Confirmar</DialogTitle>
    </DialogHeader>
    <p>¿Estás seguro?</p>
  </DialogContent>
</Dialog>

// Form con React Hook Form + Zod:
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

const form = useForm({ resolver: zodResolver(schema) })
<Form {...form}>
  <form onSubmit={form.handleSubmit(onSubmit)}>
    <FormField
      control={form.control}
      name="email"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Email</FormLabel>
          <FormControl>
            <Input {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  </form>
</Form>
```

### Tema dinámico con next-themes
```bash
npm install next-themes
```
```tsx
// components/theme-toggle.tsx
'use client'
import { useTheme } from 'next-themes'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
    >
      <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
    </Button>
  )
}
```

---

## 2. FRAMER MOTION — Micro-interacciones en React

```bash
npm install framer-motion
```

### Patrones esenciales
```tsx
import { motion, AnimatePresence } from 'framer-motion'

// Entrada suave (el más usado):
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3, ease: 'easeOut' }}
>
  Contenido
</motion.div>

// AnimatePresence — animar elementos al montar/desmontar:
<AnimatePresence>
  {isOpen && (
    <motion.div
      key="modal"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      Modal content
    </motion.div>
  )}
</AnimatePresence>

// Lista con stagger (elementos que entran uno por uno):
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

<motion.ul variants={container} initial="hidden" animate="show">
  {items.map(i => (
    <motion.li key={i.id} variants={item}>{i.name}</motion.li>
  ))}
</motion.ul>

// Hover con spring:
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  transition={{ type: 'spring', stiffness: 400, damping: 17 }}
>
  Click me
</motion.button>

// Layout animation (reordenar lista fluidamente):
<motion.div layout layoutId={`card-${id}`}>
  Card content
</motion.div>

// Page transitions en Next.js:
// app/template.tsx (no layout.tsx — template se re-monta en cada navegación)
'use client'
import { motion } from 'framer-motion'
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  )
}
```

### useAnimate — imperativo cuando necesitas control total
```tsx
'use client'
import { useAnimate, stagger } from 'framer-motion'

export function AnimatedList() {
  const [scope, animate] = useAnimate()

  async function handleClick() {
    await animate('li', { opacity: [0, 1], y: [20, 0] }, { delay: stagger(0.05) })
  }

  return (
    <ul ref={scope}>
      <li>Item 1</li>
      <li>Item 2</li>
      <li>Item 3</li>
    </ul>
  )
}
```

---

## 3. BENTO GRID — Patrón de Layout 2026

```tsx
// components/bento-grid.tsx
import { cn } from '@/lib/utils'
import { ReactNode } from 'react'

interface BentoCardProps {
  className?: string
  children: ReactNode
}

function BentoCard({ className, children }: BentoCardProps) {
  return (
    <div className={cn(
      'rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900',
      className
    )}>
      {children}
    </div>
  )
}

// Uso — grid asimétrico con items de distintos tamaños:
export function BentoGrid() {
  return (
    <div className="grid grid-cols-4 gap-4 auto-rows-[200px]">
      {/* Hero block — ocupa 2 cols y 2 rows */}
      <BentoCard className="col-span-2 row-span-2 bg-gradient-to-br from-blue-500 to-purple-600 text-white border-0">
        <h2 className="text-3xl font-bold">Feature Principal</h2>
        <p className="mt-2 opacity-90">El bloque más importante de la vista</p>
      </BentoCard>

      {/* Small cards */}
      <BentoCard className="col-span-1">
        <p className="text-4xl font-bold text-blue-600">2.4K</p>
        <p className="text-sm text-gray-500 mt-1">Usuarios activos</p>
      </BentoCard>

      <BentoCard className="col-span-1">
        <p className="text-4xl font-bold text-green-600">98%</p>
        <p className="text-sm text-gray-500 mt-1">Uptime</p>
      </BentoCard>

      {/* Wide card — 2 cols */}
      <BentoCard className="col-span-2">
        <h3 className="font-semibold text-gray-900">Actividad reciente</h3>
        {/* Chart o lista */}
      </BentoCard>

      {/* Tall card — 2 rows */}
      <BentoCard className="col-span-1 row-span-2">
        <h3 className="font-semibold">Top usuarios</h3>
      </BentoCard>

      <BentoCard className="col-span-1">
        Métrica 4
      </BentoCard>
    </div>
  )
}
```

### Reglas de Oro para Bento
```
1. border-radius: 16px-24px (rounded-2xl o rounded-3xl en Tailwind)
2. gap consistente: siempre el mismo valor (gap-4 = 16px)
3. Un "hero block": col-span-2 row-span-2 que domina visualmente
4. Máximo 4 columnas en desktop, 2 en tablet, 1 en móvil
5. Glassmorphism opcional: bg-white/50 backdrop-blur-md
```

---

## 4. GSAP — Animaciones Cinematográficas

```bash
npm install gsap
```

### ScrollTrigger — la herramienta más potente
```tsx
'use client'
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function ScrollSection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Título aparece al hacer scroll:
      gsap.fromTo(titleRef.current,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: titleRef.current,
            start: 'top 80%',    // cuando el top del elemento llega al 80% del viewport
            end: 'top 20%',
            toggleActions: 'play none none reverse',
          },
        }
      )

      // Parallax en imagen de fondo:
      gsap.to('.parallax-bg', {
        yPercent: -30,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,  // sincronizado exactamente con el scroll
        },
      })
    }, sectionRef)

    return () => ctx.revert()  // cleanup importante
  }, [])

  return (
    <section ref={sectionRef} className="relative h-screen overflow-hidden">
      <div className="parallax-bg absolute inset-0 bg-gradient-to-b from-blue-900 to-black" />
      <h1 ref={titleRef} className="relative text-6xl font-bold text-white">
        Título Animado
      </h1>
    </section>
  )
}
```

### Timeline — secuencias complejas
```tsx
useEffect(() => {
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.hero',
      start: 'top center',
    },
  })

  tl.from('.hero-title', { opacity: 0, y: 50, duration: 0.8 })
    .from('.hero-subtitle', { opacity: 0, y: 30, duration: 0.6 }, '-=0.4')
    .from('.hero-cta', { opacity: 0, scale: 0.9, duration: 0.5 }, '-=0.3')
    .from('.hero-image', { opacity: 0, x: 100, duration: 0.8 }, '-=0.5')
}, [])
```

### SplitText — animar letra por letra
```tsx
import { SplitText } from 'gsap/SplitText'
gsap.registerPlugin(SplitText)

useEffect(() => {
  const split = new SplitText('.animated-title', { type: 'chars,words' })

  gsap.from(split.chars, {
    opacity: 0,
    y: 50,
    rotationX: -90,
    stagger: 0.02,
    duration: 0.6,
    ease: 'back.out(1.7)',
  })

  return () => split.revert()
}, [])
```

---

## 5. REFINE — CRUD sin repetición

```bash
npm create refine-app@latest my-admin -- --preset next-app-router
```

```tsx
// El patrón headless: Refine maneja la lógica, tú pones la UI
import { useTable, useForm, useSelect } from '@refinedev/core'

// Tabla con filtros, paginación y búsqueda automáticos:
export function ProductsList() {
  const { tableQuery, current, setCurrent, pageCount, filters, setFilters } = useTable({
    resource: 'products',
    pagination: { pageSize: 20 },
    filters: { initial: [{ field: 'active', operator: 'eq', value: true }] },
    sorters: { initial: [{ field: 'createdAt', order: 'desc' }] },
  })

  const { data, isLoading } = tableQuery

  return (
    <div>
      {data?.data.map(product => (
        <div key={product.id}>{product.name}</div>
      ))}
    </div>
  )
}

// Formulario con validación automática:
export function CreateProduct() {
  const { formProps, saveButtonProps } = useForm({ resource: 'products' })

  return (
    <form {...formProps}>
      <input name="name" />
      <button {...saveButtonProps}>Guardar</button>
    </form>
  )
}
```

---

## 6. VERCEL AI SDK — Interfaces de IA

```bash
npm install ai @ai-sdk/openai
```

```tsx
// app/api/chat/route.ts
import { openai } from '@ai-sdk/openai'
import { streamText } from 'ai'

export async function POST(req: Request) {
  const { messages } = await req.json()

  const result = await streamText({
    model: openai('gpt-4o'),
    messages,
    system: 'Eres un asistente útil.',
  })

  return result.toDataStreamResponse()
}

// Componente de chat con streaming:
'use client'
import { useChat } from 'ai/react'

export function Chat() {
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: '/api/chat',
  })

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto space-y-4 p-4">
        {messages.map(m => (
          <div key={m.id} className={cn(
            'max-w-2xl rounded-2xl px-4 py-3',
            m.role === 'user'
              ? 'ml-auto bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-900'
          )}>
            {/* Smooth streaming — el texto aparece fluidamente: */}
            <p className="whitespace-pre-wrap text-sm">{m.content}</p>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-1 px-4 py-3 bg-gray-100 rounded-2xl w-fit">
            <span className="h-2 w-2 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.3s]" />
            <span className="h-2 w-2 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.15s]" />
            <span className="h-2 w-2 rounded-full bg-gray-400 animate-bounce" />
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="border-t p-4 flex gap-3">
        <input
          value={input}
          onChange={handleInputChange}
          placeholder="Escribe un mensaje..."
          className="flex-1 rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
        >
          Enviar
        </button>
      </form>
    </div>
  )
}
```

### useObject — respuestas estructuradas con streaming
```tsx
import { experimental_useObject as useObject } from 'ai/react'
import { z } from 'zod'

const productSchema = z.object({
  name: z.string(),
  description: z.string(),
  price: z.number(),
  features: z.array(z.string()),
})

export function AIProductGenerator() {
  const { object, submit, isLoading } = useObject({
    api: '/api/generate-product',
    schema: productSchema,
  })

  return (
    <div>
      <button onClick={() => submit({ prompt: 'Genera un producto de software' })}>
        Generar
      </button>
      {object && (
        <div>
          <h2>{object.name}</h2>       {/* Aparece mientras hace streaming */}
          <p>{object.description}</p>
          <p>${object.price}</p>
          <ul>{object.features?.map((f, i) => <li key={i}>{f}</li>)}</ul>
        </div>
      )}
    </div>
  )
}
```

---

## 7. TABLA COMPARATIVA — Cuándo usar cada herramienta

| Herramienta | Cuándo usar | Cuándo NO usar |
|------------|-------------|----------------|
| **shadcn/ui** | Apps profesionales, SaaS, dashboards | Landing pages con diseño muy custom |
| **Framer Motion** | Micro-interacciones, menús, listas | Animaciones de scroll complejas |
| **GSAP** | Sitios marketing, scroll storytelling | Apps con mucho estado React (conflictos) |
| **Bento Grid** | Dashboards, portfolios, landing pages | Tablas de datos o formularios |
| **Refine** | Admin panels, CRUD masivo | Apps con UI muy personalizada |
| **Vercel AI SDK** | Chatbots, co-pilots, generación de contenido | Apps sin LLM |

---

## 8. SETUP COMPLETO RECOMENDADO 2026

```bash
# Proyecto nuevo con todo lo bueno:
npx create-next-app@latest my-app --typescript --tailwind --app --eslint
cd my-app

# UI base:
npx shadcn@latest init
npx shadcn@latest add button card dialog form input table badge

# Animaciones:
npm install framer-motion

# Estado y datos:
npm install @tanstack/react-query zustand

# Forms:
npm install react-hook-form @hookform/resolvers zod

# DB + Auth:
npm install prisma @prisma/client next-auth bcryptjs
npm install -D @types/bcryptjs

# UX utils:
npm install sonner next-themes lucide-react clsx tailwind-merge class-variance-authority

# Inicializar Prisma:
npx prisma init
```
