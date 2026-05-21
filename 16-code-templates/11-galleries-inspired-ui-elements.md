# Templates UI inspirados en galerías (Awwwards, Siteinspire, Godly, Lapa, One Page Love)

> Patrones **listos para adaptar** (React + Tailwind) que aparecen una y otra vez en sitios curados/premiados.  
> **Evidencia:** son patrones de **comunicación y craft** muy usados en producción; **no** sustituyen pruebas con tus usuarios ni métricas de negocio.  
> **Antes de copiar:** lee `../06-design/design-volumes/REFERENCIAS-GALERIAS-EVIDENCIA-Y-USO.md` y aplica **VOL-DESIGN-000**.  
> **Motion fuerte:** `../03-web-development/17-gsap-advanced-web-animation-systems.md` y `../03-web-development/gsap-volumes/`.

**Stack asumido:** React 18+, Tailwind 3.x, `clsx` opcional. Ajusta rutas de import a tu proyecto.

---

## 0. Dependencias opcionales

```bash
npm install clsx tailwind-merge
```

Utilidad `cn` (patrón shadcn):

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

---

## 1. Hero full-bleed + overlay + CTA (referencia tipo Lapa / OPL)

**Evidencia de uso:** patrón dominante en landings premiadas: imagen o video de fondo, capa oscura, titular + subtítulo + acciones.

```tsx
export function HeroFullBleed() {
  return (
    <section
      className="relative isolate flex min-h-[85dvh] flex-col justify-end overflow-hidden bg-neutral-950 pb-16 pt-32 text-white md:pb-24"
      aria-labelledby="hero-heading"
    >
      {/* Capa media: sustituir por <img /> o <video> con poster */}
      <div
        className="absolute inset-0 -z-20 bg-[url('/hero.jpg')] bg-cover bg-center"
        aria-hidden
      />
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/40 to-black/20"
        aria-hidden
      />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 md:px-6">
        <p className="text-sm font-medium uppercase tracking-widest text-white/70">
          Kicker opcional
        </p>
        <h1 id="hero-heading" className="max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">
          Titular claro en una o dos líneas
        </h1>
        <p className="max-w-2xl text-lg text-white/80 md:text-xl">
          Subtítulo que refuerza el beneficio, no solo la característica.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="#contacto"
            className="inline-flex h-11 items-center justify-center rounded-md bg-white px-6 text-sm font-medium text-neutral-950 transition hover:bg-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            CTA primario
          </a>
          <a
            href="#demo"
            className="inline-flex h-11 items-center justify-center rounded-md border border-white/40 bg-white/5 px-6 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Secundario
          </a>
        </div>
      </div>
    </section>
  );
}
```

**Checklist:** contraste del texto; LCP si usas imagen (`fetchpriority`, `sizes`); video con `playsInline` `muted` si autoplay.

---

## 2. Hero split (imagen + copy) — tipo Siteinspire “limpio”

```tsx
export function HeroSplit() {
  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center md:py-24 md:px-6">
      <div className="flex flex-col gap-6">
        <h1 className="text-4xl font-semibold tracking-tight text-neutral-900 md:text-5xl dark:text-white">
          Producto claro en pocas palabras
        </h1>
        <p className="text-lg text-neutral-600 dark:text-neutral-300">
          Párrafo corto. Evita bloques enormes encima del fold en móvil.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="h-11 rounded-md bg-neutral-900 px-6 text-sm font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:bg-white dark:text-neutral-900"
          >
            Empezar
          </button>
        </div>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-100 shadow-xl dark:bg-neutral-800">
        {/* <img className="h-full w-full object-cover" alt="..." /> */}
      </div>
    </section>
  );
}
```

---

## 3. Franja de logos (marquee) — tipo “social proof” Godly / SaaS

**A11y:** el movimiento es decorativo; duplicar fila y ocultar duplicados a lectores con `aria-hidden`.

```tsx
export function LogoMarquee({ logos }: { logos: { name: string; src: string }[] }) {
  return (
    <div className="border-y border-neutral-200 bg-neutral-50 py-10 dark:border-neutral-800 dark:bg-neutral-900/40">
      <p className="mb-6 text-center text-xs font-medium uppercase tracking-widest text-neutral-500">
        Confían en nosotros
      </p>
      <div className="relative overflow-hidden">
        <div className="flex w-max animate-marquee gap-12 pr-12 [--duration:40s] motion-reduce:animate-none">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              className="flex items-center gap-12"
              aria-hidden={copy === 1}
            >
              {logos.map((logo) => (
                <li key={`${copy}-${logo.name}`}>
                  <img src={logo.src} alt={logo.name} className="h-8 w-auto opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0 md:h-9" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
```

**Tailwind `tailwind.config`:**

```js
theme: {
  extend: {
    keyframes: {
      marquee: {
        "0%": { transform: "translateX(0)" },
        "100%": { transform: "translateX(-50%)" },
      },
    },
    animation: {
      marquee: "marquee var(--duration,40s) linear infinite",
    },
  },
},
```

**CSS global para reduced motion:**

```css
@media (prefers-reduced-motion: reduce) {
  .motion-reduce\:animate-none {
    animation: none !important;
  }
}
```

---

## 4. Sección Bento (grid irregular) — tendencia Awwwards / Godly

```tsx
const cells = [
  { title: "Velocidad", span: "md:col-span-2 md:row-span-1", className: "bg-violet-600 text-white" },
  { title: "Seguridad", span: "md:col-span-1 md:row-span-2", className: "bg-neutral-900 text-white" },
  { title: "Soporte", span: "md:col-span-1", className: "bg-neutral-100 dark:bg-neutral-800" },
  { title: "API", span: "md:col-span-2", className: "bg-white shadow-sm dark:bg-neutral-950 dark:ring-1 dark:ring-white/10" },
];

export function BentoFeatures() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24" aria-labelledby="bento-heading">
      <h2 id="bento-heading" className="mb-8 text-3xl font-semibold tracking-tight">
        Por qué nos eligen
      </h2>
      <div className="grid auto-rows-[minmax(140px,auto)] gap-4 md:grid-cols-3">
        {cells.map((c) => (
          <article
            key={c.title}
            className={`rounded-2xl p-6 ${c.span} ${c.className}`}
          >
            <h3 className="text-lg font-medium">{c.title}</h3>
            <p className="mt-2 text-sm opacity-80">Texto breve.</p>
          </article>
        ))}
      </div>
    </section>
  );
}
```

---

## 5. Tarjeta “glass” con fallback — tipo hero Godly

```tsx
export function GlassPanel({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={[
        "rounded-2xl border border-white/20 bg-white/10 p-6 shadow-2xl",
        "backdrop-blur-md backdrop-saturate-150",
        "supports-[backdrop-filter]:bg-white/10",
        "dark:border-white/10 dark:bg-black/30",
      ].join(" ")}
    >
      {children}
    </div>
  );
}
```

**Fallback:** sin `backdrop-filter`, el fondo semitransparente sigue legible; no uses blur en capas enormes con scroll pesado (VOL-DESIGN-009).

---

## 6. Fondo con malla de gradientes (sutil) — blogs Awwwards “gradients”

```tsx
export function MeshGradientBackdrop({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden bg-neutral-950 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-1/4 top-0 h-[500px] w-[500px] rounded-full bg-fuchsia-600/30 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-1/4 bottom-0 h-[400px] w-[400px] rounded-full bg-cyan-500/25 blur-3xl"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
```

---

## 7. One-page: anclas + barra sticky — One Page Love

**HTML:** cada sección con `id`; `scroll-margin-top` compensa header fijo.

```tsx
const links = [
  { href: "#work", label: "Work" },
  { href: "#services", label: "Services" },
  { href: "#contact", label: "Contact" },
];

export function AnchorNav() {
  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200/80 bg-white/80 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/80">
      <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 md:px-6" aria-label="Secciones">
        <a href="#top" className="font-semibold">
          Marca
        </a>
        <ul className="flex gap-4 text-sm font-medium">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
```

```css
/* globals.css */
section[id] {
  scroll-margin-top: 5rem;
}
```

---

## 8. Fila de métricas (stats) — landings Lapa

```tsx
const stats = [
  { label: "Usuarios activos", value: "120k+" },
  { label: "Latencia p99", value: "<40ms" },
  { label: "Uptime", value: "99.99%" },
];

export function StatsRow() {
  return (
    <dl className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-4 py-12 md:grid-cols-3 md:px-6">
      {stats.map((s) => (
        <div key={s.label} className="text-center">
          <dt className="text-sm text-neutral-500">{s.label}</dt>
          <dd className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
```

---

## 9. Testimonio / quote — editorial Siteinspire

```tsx
export function QuoteBlock() {
  return (
    <figure className="mx-auto max-w-3xl border-l-4 border-neutral-900 px-6 py-4 dark:border-white">
      <blockquote className="text-xl font-medium leading-relaxed text-neutral-800 dark:text-neutral-100 md:text-2xl">
        “Una frase que respalde el valor, no genéricos.”
      </blockquote>
      <figcaption className="mt-4 text-sm text-neutral-500">
        Nombre — Rol, Empresa
      </figcaption>
    </figure>
  );
}
```

---

## 10. CTA band final — casi todas las landings curadas

```tsx
export function CtaBand() {
  return (
    <section className="bg-neutral-900 px-4 py-16 text-center text-white md:py-20" aria-labelledby="cta-title">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4">
        <h2 id="cta-title" className="text-3xl font-semibold tracking-tight">
          ¿Listo para empezar?
        </h2>
        <p className="text-neutral-300">Una línea que elimine fricción percibida.</p>
        <a
          href="/signup"
          className="mt-2 inline-flex h-11 items-center justify-center rounded-md bg-white px-8 text-sm font-medium text-neutral-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Crear cuenta
        </a>
      </div>
    </section>
  );
}
```

---

## 11. FAQ accesible (`<details>` nativo) — funcional + simple

```tsx
const faqs = [
  { q: "¿Hay prueba gratuita?", a: "Sí, 14 días sin tarjeta." },
  { q: "¿Exportan datos?", a: "Sí, en CSV y API." },
];

export function FaqAccordion() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 md:px-6" aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="mb-8 text-2xl font-semibold">
        Preguntas frecuentes
      </h2>
      <div className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
        {faqs.map((item) => (
          <details key={item.q} className="group p-4">
            <summary className="cursor-pointer list-none font-medium outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white [&::-webkit-details-marker]:hidden">
              <span className="flex items-center justify-between gap-4">
                {item.q}
                <span className="text-neutral-400 transition group-open:rotate-180" aria-hidden>
                  ▼
                </span>
              </span>
            </summary>
            <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-300">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
```

---

## 12. Cuándo subir a GSAP / Lenis

| Síntoma del diseño de referencia | Siguiente paso |
|-----------------------------------|----------------|
| Pin largo + historia en scroll | `gsap-volumes/VOL-GSAP-002-scroll-storytelling.md` |
| Scroll suave global + scrub fino | `VOL-GSAP-005-lenis-scrollsmoother.md` |
| Canvas 3D o fluidos | `VOL-GSAP-009-webgl-threejs-bridge.md` |

---

## 13. Plantilla de nota (para tu vault / issue / PR)

Copia al documentar una referencia de galería:

```markdown
## Referencia
- URL:
- Galería (Awwwards / …):

## Principio a replicar (no píxeles)

## VOL-DESIGN / template usado

## Estados / a11y / performance revisados
- [ ] …
```

---

*Mantenimiento: al cambiar Tailwind o el design system, renombra tokens (`neutral-*` → tus semánticos).*
