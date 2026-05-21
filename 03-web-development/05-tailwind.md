# Tailwind CSS — Referencia Completa

> Stack: Tailwind CSS 3.x + shadcn/ui + Next.js 14
> Regla IA: SIEMPRE usar clases de Tailwind, nunca CSS inline ni archivos .css separados salvo `globals.css`

---

## 📐 Sistema de Espaciado

Tailwind usa una escala de 4px base. Memorizar esta escala evita valores arbitrarios.

```
p-0   = 0px        m-0   = 0px
p-1   = 4px        m-1   = 4px
p-2   = 8px        m-2   = 8px
p-3   = 12px       m-3   = 12px
p-4   = 16px       m-4   = 16px
p-5   = 20px       m-5   = 20px
p-6   = 24px       m-6   = 24px
p-7   = 28px       m-7   = 28px
p-8   = 32px       m-8   = 32px
p-9   = 36px       m-9   = 36px
p-10  = 40px       m-10  = 40px
p-11  = 44px       m-11  = 44px
p-12  = 48px       m-12  = 48px
p-14  = 56px       m-14  = 56px
p-16  = 64px       m-16  = 64px
p-20  = 80px       m-20  = 80px
p-24  = 96px       m-24  = 96px
p-32  = 128px      m-32  = 128px
p-40  = 160px      m-40  = 160px
p-48  = 192px      m-48  = 192px
p-64  = 256px      m-64  = 256px

Variantes direccionales:
px-4  = padding left + right
py-4  = padding top + bottom
pt-4  = padding top
pr-4  = padding right
pb-4  = padding bottom
pl-4  = padding left

mx-auto = centrar horizontalmente
```

---

## 🔤 Tipografía

```
TAMAÑOS:
text-xs    = 12px / line-height: 16px
text-sm    = 14px / line-height: 20px
text-base  = 16px / line-height: 24px  ← base del body
text-lg    = 18px / line-height: 28px
text-xl    = 20px / line-height: 28px
text-2xl   = 24px / line-height: 32px
text-3xl   = 30px / line-height: 36px
text-4xl   = 36px / line-height: 40px
text-5xl   = 48px / line-height: 1
text-6xl   = 60px / line-height: 1
text-7xl   = 72px / line-height: 1
text-8xl   = 96px / line-height: 1
text-9xl   = 128px / line-height: 1

PESOS:
font-thin       = 100
font-extralight = 200
font-light      = 300
font-normal     = 400  ← body
font-medium     = 500
font-semibold   = 600  ← subtítulos
font-bold       = 700  ← títulos
font-extrabold  = 800
font-black      = 900

ALINEACIÓN:
text-left    text-center    text-right    text-justify

TRANSFORMACIÓN:
uppercase    lowercase    capitalize    normal-case

DECORACIÓN:
underline    line-through    no-underline

LINE HEIGHT:
leading-none    = 1
leading-tight   = 1.25
leading-snug    = 1.375
leading-normal  = 1.5   ← default
leading-relaxed = 1.625
leading-loose   = 2

LETTER SPACING:
tracking-tighter  = -0.05em
tracking-tight    = -0.025em
tracking-normal   = 0em
tracking-wide     = 0.025em
tracking-wider    = 0.05em
tracking-widest   = 0.1em

TRUNCAR TEXTO:
truncate            = overflow hidden + ellipsis en 1 línea
line-clamp-2        = máximo 2 líneas con ellipsis
line-clamp-3        = máximo 3 líneas con ellipsis
```

---

## 🎨 Sistema de Colores

### Paleta base completa (escala 50-950)
```
GRISES (los más usados):
gray-50   = #f9fafb   ← fondo de página
gray-100  = #f3f4f6   ← fondo de cards/inputs
gray-200  = #e5e7eb   ← bordes
gray-300  = #d1d5db   ← bordes sutiles
gray-400  = #9ca3af   ← placeholder text
gray-500  = #6b7280   ← texto secundario
gray-600  = #4b5563   ← texto de apoyo
gray-700  = #374151   ← texto labels
gray-800  = #1f2937   ← texto principal oscuro
gray-900  = #111827   ← texto headings
gray-950  = #030712   ← negro casi puro

AZULES (acción principal):
blue-50   = #eff6ff   ← fondo hover
blue-100  = #dbeafe   ← badges
blue-200  = #bfdbfe
blue-300  = #93c5fd
blue-400  = #60a5fa
blue-500  = #3b82f6
blue-600  = #2563eb   ← botón primario
blue-700  = #1d4ed8   ← hover botón
blue-800  = #1e40af
blue-900  = #1e3a8a

VERDES (éxito):
green-50  = #f0fdf4   ← fondo success
green-500 = #22c55e   ← icono/texto success
green-600 = #16a34a   ← botón success
green-700 = #15803d   ← hover success

ROJOS (error):
red-50    = #fef2f2   ← fondo error
red-500   = #ef4444   ← icono/texto error
red-600   = #dc2626   ← botón destructivo
red-700   = #b91c1c   ← hover destructivo

AMARILLOS (advertencia):
yellow-50  = #fefce8  ← fondo warning
yellow-400 = #facc15  ← icono warning
yellow-500 = #eab308  ← texto warning

MORADOS (informativo/premium):
purple-50  = #faf5ff
purple-600 = #9333ea
purple-700 = #7e22ce
```

### Uso semántico en proyectos
```jsx
// Texto
<p className="text-gray-900">Título principal</p>
<p className="text-gray-600">Texto de apoyo</p>
<p className="text-gray-400">Placeholder / hint</p>

// Fondos
<div className="bg-gray-50">Fondo de página</div>
<div className="bg-white">Card / modal</div>
<div className="bg-gray-100">Input / código</div>

// Bordes
<div className="border border-gray-200">Sutil</div>
<div className="border border-gray-300">Visible</div>

// Estados
<div className="bg-green-50 text-green-700">Éxito</div>
<div className="bg-red-50 text-red-700">Error</div>
<div className="bg-yellow-50 text-yellow-700">Warning</div>
<div className="bg-blue-50 text-blue-700">Info</div>
```

---

## 📦 Sizing — Width y Height

```
WIDTHS FIJOS:
w-0    = 0px        w-px   = 1px
w-0.5  = 2px        w-1    = 4px
w-2    = 8px        w-4    = 16px
w-8    = 32px       w-12   = 48px
w-16   = 64px       w-20   = 80px
w-24   = 96px       w-32   = 128px
w-48   = 192px      w-64   = 256px
w-80   = 320px      w-96   = 384px

WIDTHS PORCENTAJE:
w-1/2   = 50%       w-1/3   = 33.33%
w-2/3   = 66.67%    w-1/4   = 25%
w-3/4   = 75%       w-full  = 100%

WIDTHS ESPECIALES:
w-auto      = auto
w-screen    = 100vw
w-min       = min-content
w-max       = max-content
w-fit       = fit-content

MAX-WIDTH (muy usados):
max-w-xs    = 320px
max-w-sm    = 384px
max-w-md    = 448px
max-w-lg    = 512px
max-w-xl    = 576px
max-w-2xl   = 672px
max-w-3xl   = 768px
max-w-4xl   = 896px
max-w-5xl   = 1024px
max-w-6xl   = 1152px
max-w-7xl   = 1280px  ← ancho de contenedor principal
max-w-full  = 100%
max-w-screen-xl = 1280px

HEIGHTS:
h-4    = 16px    h-8    = 32px
h-10   = 40px    h-12   = 48px    ← altura botones
h-14   = 56px    h-16   = 64px    ← navbar
h-screen = 100vh
h-full   = 100%
min-h-screen = 100vh  ← para páginas completas
```

---

## 🔲 Display y Visibilidad

```
block           = display: block
inline-block    = display: inline-block
inline          = display: inline
flex            = display: flex
inline-flex     = display: inline-flex
grid            = display: grid
inline-grid     = display: inline-grid
hidden          = display: none

OVERFLOW:
overflow-hidden     overflow-auto
overflow-scroll     overflow-visible
overflow-x-hidden   overflow-y-auto

POSITION:
static      relative      absolute
fixed       sticky

TOP / RIGHT / BOTTOM / LEFT:
inset-0     = top/right/bottom/left: 0  ← fill parent
top-0       right-0       bottom-0      left-0
top-4       top-1/2       top-full

Z-INDEX:
z-0   z-10   z-20   z-30   z-40   z-50   z-auto
```

---

## 🏗️ Flexbox — Referencia Completa

```jsx
// Contenedor flex básico
<div className="flex items-center gap-4">

// DIRECCIÓN:
flex-row          // → horizontal (default)
flex-row-reverse  // ← horizontal invertido
flex-col          // ↓ vertical
flex-col-reverse  // ↑ vertical invertido

// JUSTIFY CONTENT (eje principal):
justify-start     // ← inicio
justify-end       // → final
justify-center    // ← → centro
justify-between   // ←   → con espacio entre
justify-around    // · item · item · distribución
justify-evenly    // espacio igual incluyendo extremos

// ALIGN ITEMS (eje secundario):
items-start       // alinear al inicio
items-end         // alinear al final
items-center      // centrar ← MÁS USADO
items-baseline    // alinear por baseline de texto
items-stretch     // estirar (default)

// WRAP:
flex-wrap         // permite salto de línea
flex-nowrap       // no salta (default)
flex-wrap-reverse // salta en dirección inversa

// GAP:
gap-1  gap-2  gap-4  gap-6  gap-8  gap-12
gap-x-4  gap-y-4  // solo horizontal o vertical

// FLEX ITEMS:
flex-1        // crece y ocupa espacio disponible
flex-auto     // crece según contenido
flex-none     // no crece ni encoge
flex-shrink-0 // no se encoge
grow          // flex-grow: 1
shrink-0      // flex-shrink: 0

// PATRONES COMUNES:
// Centrar todo:
<div className="flex items-center justify-center">
// Navbar:
<nav className="flex items-center justify-between px-4 h-16">
// Botón con icono:
<button className="flex items-center gap-2">
// Card horizontal:
<div className="flex gap-4 items-start">
// Stack vertical:
<div className="flex flex-col gap-4">
```

---

## 📊 Grid — Referencia Completa

```jsx
// COLUMNAS:
grid-cols-1     // 1 columna
grid-cols-2     // 2 columnas iguales
grid-cols-3     // 3 columnas iguales
grid-cols-4     // 4 columnas iguales
grid-cols-6     // 6 columnas iguales
grid-cols-12    // 12 columnas (layout clásico)
grid-cols-none  // sin grid

// FILAS:
grid-rows-1    grid-rows-2    grid-rows-3

// GAP:
gap-4   gap-6   gap-8         // mismo en ambos ejes
gap-x-4 gap-y-8               // diferente por eje

// SPAN (cuántas columnas ocupa un item):
col-span-1    col-span-2    col-span-3
col-span-4    col-span-6    col-span-full

// PATRONES COMUNES:
// Grid responsive de cards:
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

// Layout de 2 columnas (contenido + sidebar):
<div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">

// Grid de iconos:
<div className="grid grid-cols-2 sm:grid-cols-4 gap-4">

// Form de 2 columnas:
<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  <div className="col-span-full">  {/* ocupa todo */}
```

---

## 📱 Responsive Design — Breakpoints

```
sm:   640px   ← tablets pequeñas
md:   768px   ← tablets
lg:   1024px  ← laptops
xl:   1280px  ← desktop
2xl:  1536px  ← pantallas grandes

REGLA: Tailwind es MOBILE-FIRST.
Sin prefijo = mobile (< 640px)
sm: = ≥ 640px
md: = ≥ 768px
lg: = ≥ 1024px

EJEMPLOS:
// Texto más grande en desktop:
<h1 className="text-2xl md:text-3xl lg:text-4xl">

// Grid responsive:
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

// Ocultar en mobile:
<div className="hidden md:block">Solo desktop</div>

// Solo visible en mobile:
<div className="block md:hidden">Solo mobile</div>

// Padding responsive:
<section className="px-4 md:px-8 lg:px-16">

// Dirección flex responsive:
<div className="flex flex-col md:flex-row gap-4">
```

---

## 🎭 Estados y Variantes

```
HOVER:
hover:bg-blue-700
hover:text-gray-900
hover:border-gray-400
hover:shadow-md
hover:scale-105

FOCUS:
focus:outline-none
focus:ring-2
focus:ring-blue-500
focus:ring-offset-2
focus:border-blue-500

FOCUS-VISIBLE (solo teclado):
focus-visible:ring-2
focus-visible:ring-blue-500

ACTIVE:
active:scale-95
active:bg-blue-800

DISABLED:
disabled:opacity-50
disabled:cursor-not-allowed
disabled:pointer-events-none

GROUP (hover en padre afecta hijo):
<div className="group">
  <div className="opacity-0 group-hover:opacity-100">
    Aparece al hacer hover en el padre
  </div>
</div>

PEER (estado de sibling afecta otro):
<input className="peer" type="checkbox" />
<label className="peer-checked:text-blue-600">
  Cambia color cuando el checkbox está checked
</label>

DARK MODE:
dark:bg-gray-900
dark:text-white
dark:border-gray-700
```

---

## 🌑 Bordes y Sombras

```
BORDER RADIUS:
rounded-none    = 0px
rounded-sm      = 2px
rounded         = 4px
rounded-md      = 6px
rounded-lg      = 8px   ← cards
rounded-xl      = 12px  ← modales
rounded-2xl     = 16px
rounded-3xl     = 24px
rounded-full    = 9999px  ← avatares, badges, pills

BORDER WIDTH:
border          = 1px
border-2        = 2px
border-4        = 4px
border-0        = 0px
border-t        = solo top
border-b        = solo bottom
border-x        = left + right

BORDER COLOR:
border-gray-200   ← más sutil
border-gray-300   ← estándar
border-gray-400   ← prominente
border-blue-500   ← focus / activo

SOMBRAS:
shadow-sm       = muy sutil
shadow          = ligera ← cards hovering
shadow-md       = media ← dropdowns
shadow-lg       = grande ← modales
shadow-xl       = extra grande
shadow-2xl      = máxima
shadow-none     = sin sombra
shadow-inner    = sombra hacia adentro

RING (outline con offset):
ring-1          = 1px ring
ring-2          = 2px ring ← focus states
ring-4          = 4px ring
ring-blue-500   = color del ring
ring-offset-2   = espacio entre el ring y el elemento
```

---

## 🔧 Utilidades Esenciales

```
CURSOR:
cursor-pointer      cursor-default
cursor-not-allowed  cursor-wait
cursor-grab         cursor-text

SELECTION / USER-SELECT:
select-none     ← botones, evitar selección accidental
select-text     ← texto normal
select-all      ← copiar al click

TRANSICIONES Y ANIMACIONES:
transition              = transition all 150ms ease
transition-colors       = solo colores
transition-transform    = solo transforms
transition-opacity      = solo opacidad
duration-150  duration-200  duration-300  duration-500
ease-in       ease-out      ease-in-out

TRANSFORMS:
scale-95        ← active state de botones
scale-100       ← default
scale-105       ← hover de cards
-translate-x-1/2  ← centrar absolute
translate-y-0   translate-y-4

OPACITY:
opacity-0    opacity-25    opacity-50
opacity-75   opacity-90    opacity-100

OBJECT FIT (imágenes):
object-cover      ← imágenes sin distorsión ← MÁS USADO
object-contain    ← ver imagen completa
object-fill       ← llenar (puede distorsionar)
object-center     ← centrar imagen en contenedor

ASPECT RATIO:
aspect-square     = 1:1   ← avatares
aspect-video      = 16:9  ← videos
aspect-auto       = natural

POINTER EVENTS:
pointer-events-none  ← deshabilitar clicks
pointer-events-auto  ← default
```

---

## 🧩 Componentes UI Completos — Copiar y Adaptar

### Botón primario
```jsx
<button className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none">
  Guardar cambios
</button>
```

### Botón secundario (outline)
```jsx
<button className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">
  Cancelar
</button>
```

### Botón destructivo
```jsx
<button className="inline-flex items-center justify-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2">
  Eliminar
</button>
```

### Input de formulario
```jsx
<div className="flex flex-col gap-1.5">
  <label className="text-sm font-medium text-gray-700">
    Email
  </label>
  <input
    type="email"
    placeholder="usuario@ejemplo.com"
    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
  />
  <p className="text-xs text-gray-500">Ingresa tu email corporativo</p>
</div>
```

### Input con error
```jsx
<div className="flex flex-col gap-1.5">
  <label className="text-sm font-medium text-gray-700">Email</label>
  <input
    type="email"
    className="w-full rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-gray-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
  />
  <p className="text-xs text-red-600">El email no es válido</p>
</div>
```

### Card estándar
```jsx
<div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
  <div className="flex items-start justify-between">
    <div>
      <h3 className="font-semibold text-gray-900">Título de la card</h3>
      <p className="mt-1 text-sm text-gray-500">Descripción de apoyo</p>
    </div>
    <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
      Badge
    </span>
  </div>
  <div className="mt-4 border-t border-gray-100 pt-4">
    <p className="text-sm text-gray-600">Contenido de la card</p>
  </div>
</div>
```

### Navbar
```jsx
<header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/80 backdrop-blur-sm">
  <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
    <div className="flex items-center gap-6">
      <a href="/" className="text-lg font-bold text-gray-900">Logo</a>
      <nav className="hidden md:flex items-center gap-1">
        <a href="/productos" className="rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors">
          Productos
        </a>
        <a href="/precios" className="rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors">
          Precios
        </a>
      </nav>
    </div>
    <div className="flex items-center gap-3">
      <button className="rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900">
        Iniciar sesión
      </button>
      <button className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
        Registrarse
      </button>
    </div>
  </div>
</header>
```

### Alert / Banner
```jsx
// Success
<div className="flex items-start gap-3 rounded-lg bg-green-50 p-4 text-green-800">
  <svg className="h-5 w-5 text-green-500 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
  </svg>
  <div>
    <p className="font-medium">¡Operación exitosa!</p>
    <p className="mt-0.5 text-sm text-green-700">Los cambios se guardaron correctamente.</p>
  </div>
</div>

// Error
<div className="flex items-start gap-3 rounded-lg bg-red-50 p-4 text-red-800">
  <svg className="h-5 w-5 text-red-500 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-9v4a1 1 0 102 0V9a1 1 0 10-2 0zm1-4a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd"/>
  </svg>
  <p className="font-medium">Ocurrió un error. Intenta de nuevo.</p>
</div>
```

### Badge / Pill
```jsx
// Colores de badges:
<span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">Activo</span>
<span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">Completado</span>
<span className="rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-700">Pendiente</span>
<span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">Cancelado</span>
<span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">Draft</span>
```

### Avatar
```jsx
// Con imagen:
<div className="h-10 w-10 rounded-full overflow-hidden">
  <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
</div>

// Con iniciales (fallback):
<div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-medium text-white">
  {initials}
</div>
```

### Skeleton loader
```jsx
// Texto skeleton:
<div className="h-4 w-3/4 rounded bg-gray-200 animate-pulse" />
<div className="h-4 w-1/2 rounded bg-gray-200 animate-pulse" />

// Card skeleton:
<div className="rounded-xl border border-gray-200 bg-white p-6 space-y-4">
  <div className="flex items-center gap-3">
    <div className="h-10 w-10 rounded-full bg-gray-200 animate-pulse" />
    <div className="space-y-2 flex-1">
      <div className="h-4 w-1/3 rounded bg-gray-200 animate-pulse" />
      <div className="h-3 w-1/4 rounded bg-gray-200 animate-pulse" />
    </div>
  </div>
  <div className="space-y-2">
    <div className="h-4 w-full rounded bg-gray-200 animate-pulse" />
    <div className="h-4 w-5/6 rounded bg-gray-200 animate-pulse" />
    <div className="h-4 w-4/6 rounded bg-gray-200 animate-pulse" />
  </div>
</div>
```

### Modal / Dialog overlay
```jsx
// Overlay:
<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
  {/* Modal box */}
  <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-lg font-semibold text-gray-900">Título del modal</h2>
      <button className="rounded-md p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100">
        ✕
      </button>
    </div>
    <p className="text-sm text-gray-600 mb-6">Contenido del modal.</p>
    <div className="flex gap-3 justify-end">
      <button className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
        Cancelar
      </button>
      <button className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
        Confirmar
      </button>
    </div>
  </div>
</div>
```

### Tabla
```jsx
<div className="overflow-hidden rounded-xl border border-gray-200">
  <table className="w-full text-sm">
    <thead className="bg-gray-50 border-b border-gray-200">
      <tr>
        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
      </tr>
    </thead>
    <tbody className="divide-y divide-gray-100 bg-white">
      <tr className="hover:bg-gray-50 transition-colors">
        <td className="px-4 py-3 text-gray-900 font-medium">Item</td>
        <td className="px-4 py-3">
          <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">Activo</span>
        </td>
        <td className="px-4 py-3 text-right">
          <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">Editar</button>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

### Página completa con layout
```jsx
export default function PageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      <footer className="border-t border-gray-200 bg-white mt-16">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-sm text-gray-500 text-center">© 2024 Mi App</p>
        </div>
      </footer>
    </div>
  )
}
```

---

## ⚙️ tailwind.config.js — Configuración del Stack

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      colors: {
        // shadcn/ui colors (CSS variables)
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: 0 },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: 0 },
        },
        'fade-in': {
          from: { opacity: 0, transform: 'translateY(4px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in': 'fade-in 0.2s ease-out',
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms'),
  ],
}
```

---

## 🔗 Integración con shadcn/ui

```bash
# Instalar shadcn/ui en Next.js 14:
npx shadcn-ui@latest init

# Agregar componentes:
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add card
npx shadcn-ui@latest add form
npx shadcn-ui@latest add table
npx shadcn-ui@latest add dropdown-menu
npx shadcn-ui@latest add toast
npx shadcn-ui@latest add badge
npx shadcn-ui@latest add avatar
npx shadcn-ui@latest add select
npx shadcn-ui@latest add checkbox
npx shadcn-ui@latest add switch
npx shadcn-ui@latest add tabs
```

```tsx
// Usar componentes de shadcn con clases Tailwind extra:
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// shadcn acepta className para extender estilos:
<Button className="w-full" variant="outline" size="sm">
  Botón
</Button>

<Card className="shadow-lg">
  <CardHeader>
    <CardTitle className="text-xl">Título</CardTitle>
  </CardHeader>
  <CardContent className="space-y-4">
    <Input placeholder="Email" type="email" />
  </CardContent>
</Card>
```

---

## 🚫 Errores Comunes a Evitar

```
❌ MAL: className="p-[16px]"    ✅ BIEN: className="p-4"
❌ MAL: className="text-[14px]" ✅ BIEN: className="text-sm"
❌ MAL: style={{ margin: '16px' }}  ✅ BIEN: className="m-4"
❌ MAL: Mezclar Tailwind con módulos CSS para el mismo componente
❌ MAL: Usar !important: className="!text-red-500" (solo si es absolutamente necesario)
❌ MAL: Clases dinámicas incompletas: className={`text-${color}-500`}
✅ BIEN: className={color === 'red' ? 'text-red-500' : 'text-blue-500'}
```

> **Nota sobre clases dinámicas:** Tailwind genera CSS en build time. Si construyes
> clases dinámicamente con string interpolation, el CSS no se genera.
> Siempre usa el nombre completo de la clase.
