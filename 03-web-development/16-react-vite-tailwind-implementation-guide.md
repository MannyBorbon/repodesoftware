# React + Vite + Tailwind — Guia Ultra Detallada de Implementacion

> Objetivo: tener una referencia operativa completa para construir, disenar, implementar, depurar y desplegar proyectos con React + Vite + Tailwind sin improvisar.
> Alcance: frontend web (SPA o app con API externa), con foco en calidad de produccion.

---

## 0) Blueprint base del proyecto

Estructura sugerida:

```txt
src/
  app/                  # shell de app (providers, router, layouts)
  pages/                # vistas por ruta
  components/
    ui/                 # primitives reutilizables
    forms/              # componentes de formulario
    feedback/           # loading/empty/error states
  features/             # dominio por modulo (cart, auth, dashboard)
  hooks/                # custom hooks reutilizables
  services/             # api client y adaptadores externos
  lib/                  # utilidades puras, formatters
  schemas/              # validaciones (zod)
  store/                # estado global (si aplica)
  styles/               # globals.css, tokens
  tests/                # utilidades de test
```

Reglas:
- Evitar carpeta `utils/` gigante sin dominio.
- Todo modulo de `features/` debe exponer API publica clara (index.ts).
- No mezclar acceso a red dentro de componentes presentacionales.

---

## 1) Diseno antes de codigo (UI/UX)

Antes de construir una pantalla, definir:

1. Objetivo de negocio de la vista.
2. Usuario y accion principal (1 CTA principal).
3. Estados obligatorios: loading, empty, error, success.
4. Datos requeridos y origen (query params, API, estado global).
5. Restricciones de responsive y accesibilidad.

Checklist de diseno:
- [ ] Jerarquia visual clara (titulo, contexto, CTA).
- [ ] Espaciado en escala consistente (Tailwind scale, 4px base).
- [ ] Contraste WCAG AA.
- [ ] Navegable con teclado.
- [ ] Copy de errores accionable.

---

## 2) Tailwind en produccion

Principios:
- Utility-first con composicion, no clases gigantes sin patron.
- Extraer componentes cuando repitas 3+ bloques iguales.
- Usar `clsx`/`cva` para variantes de botones/cards complejas.

Patron de variante (ejemplo):

```ts
const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50",
  {
    variants: {
      intent: {
        primary: "bg-blue-600 text-white hover:bg-blue-700",
        secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200",
        danger: "bg-red-600 text-white hover:bg-red-700",
      },
      size: {
        sm: "h-8 px-3",
        md: "h-10 px-4",
        lg: "h-11 px-6",
      },
    },
    defaultVariants: { intent: "primary", size: "md" },
  }
);
```

Errores comunes y que hacer:
- Problema: clases repetidas en 20 componentes.
  - Solucion: extraer primitive + variantes.
- Problema: `!important` frecuente.
  - Solucion: revisar orden de clases y colisiones de especificidad.

---

## 3) React: separacion de responsabilidades

Patron recomendado por componente:
- `Container`: carga datos/orquesta eventos.
- `View`: presentacion pura sin side effects.
- `Hook`: logica reusable.

Ejemplo de frontera limpia:
- `useUsersQuery()` en `services`.
- `UsersPageContainer` consume hook.
- `UsersTableView` recibe props tipadas.

No hacer:
- `fetch()` directo en `View`.
- Estado global para datos que solo vive en una vista.

---

## 4) Manejo de errores de extremo a extremo

Contrato de error recomendado:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Revisa los campos marcados"
  }
}
```

Politica:
- 400 validacion
- 401 no autenticado
- 403 sin permiso
- 404 no encontrado
- 409 conflicto de negocio
- 429 rate limit
- 500 fallo interno

En UI:
- Errores de campo: inline + `aria-describedby`.
- Errores de red: banner o bloque de estado.
- Errores de accion (mutacion): toast + accion de reintento.

---

## 5) Formularios robustos (caso practico)

Stack sugerido:
- React Hook Form + Zod resolver.

Flujo:
1. Validacion local rapida (UX).
2. Submit async.
3. Mapping de errores del servidor a campos.
4. Mantener datos del usuario (excepto sensibles).

Casos a cubrir:
- Email invalido
- Password corta
- Email duplicado (409)
- Timeout de red

Checklist:
- [ ] `label` + `id` por input
- [ ] resumen de errores
- [ ] boton deshabilitado durante submit
- [ ] no doble submit

---

## 6) Estado de datos (queries/mutations)

Recomendado:
- TanStack Query para estado de servidor.
- Estado global solo para UI transversal (theme, filtros globales, sesion ligera).

Patrones:
- Query key estable por recurso.
- Invalidacion selectiva al mutar.
- Reintentos controlados en GET, no ciegos en POST no idempotente.

Errores comunes:
- Problema: invalidar todo y causar refetch masivo.
  - Solucion: invalidar keys puntuales.
- Problema: estado duplicado en query + store global.
  - Solucion: una fuente de verdad por tipo de dato.

---

## 7) Performance real en Vite + React

Medidas principales:
- Bundle split por ruta (lazy routes).
- Memo solo donde hay evidencia de rerenders costosos.
- Virtualizar listas grandes.
- Imagenes con dimensiones y formatos modernos.

Diagnostico:
- React Profiler para componentes lentos.
- Lighthouse para CWV.
- `vite build --analyze` (plugin) para peso de bundles.

Casos practicos:
- Tabla grande lenta:
  - virtualizacion + columnas memoizadas + paginacion servidor.
- Hero pesado:
  - priorizar imagen LCP y defer scripts no criticos.

---

## 8) Accesibilidad obligatoria

Minimo por pantalla:
- foco visible
- orden tab correcto
- roles semanticos
- contraste AA
- no depender solo de color

Componentes complejos:
- modal con focus trap y Escape.
- dropdown con teclado (arrow keys + Enter + Escape).
- toasts con `aria-live`.

---

## 9) Seguridad en frontend

Reglas:
- No renderizar HTML de usuario sin sanitizar.
- No guardar secretos en frontend.
- Validar y sanitizar URLs externas.
- No exponer detalles internos de errores.

Casos:
- XSS en comentarios:
  - sanitizar o renderizar texto plano.
- Token leak:
  - usar cookies httpOnly cuando arquitectura lo permita.

---

## 10) Integracion con API y resiliencia

Client HTTP:
- timeout por request
- interceptores para auth y logging minimo
- mapping consistente de errores a dominio UI

Estrategia offline/degradacion:
- mensajes claros de conexion
- fallback de cache cuando tenga sentido
- reintento manual visible para usuario

---

## 11) Testing practico

Matriz minima:
- Unit: utilidades, validadores, componentes puros.
- Integration: contenedores con mock de API.
- E2E: flujo principal (login, CRUD principal, submit critico).

Casos de error a testear:
- 400 validacion
- 401 sesion expirada
- 500 temporal con reintento

---

## 12) CI/CD y calidad

Pipeline minimo:
1. lint
2. typecheck
3. test
4. build

No pasar a deploy si falla uno.

---

## 13) Casos practicos de referencia (que hacer en cada caso)

### Caso A: pagina en blanco en produccion
- revisar consola y network
- validar error boundary
- verificar que route lazy se resuelva
- confirmar que `base` de Vite esta bien en hosting

### Caso B: estilos Tailwind no aplican
- revisar `content` paths en config
- verificar purge y clase dinamica mal construida
- comprobar que globals.css se importe una sola vez

### Caso C: formulario no envia
- validar resolver schema
- revisar disabled state permanente
- inspeccionar response y mapping de errores

### Caso D: build pesa demasiado
- identificar paquetes grandes
- lazy load de modulos no criticos
- reemplazar dependencias pesadas por alternativas ligeras

### Caso E: errores 500 en submit
- mostrar mensaje de fallback
- registrar `requestId` si API lo expone
- permitir reintento y preservar datos de entrada

---

## 14) Definition of Done (DoD) React + Vite + Tailwind

- [ ] Diseno definido antes de codigo
- [ ] Estados loading/empty/error/success implementados
- [ ] Validacion de formulario + mapping de errores
- [ ] Accesibilidad minima verificada
- [ ] Performance baseline aceptable
- [ ] Seguridad frontend aplicada
- [ ] Tests minimos pasando
- [ ] Build y lint en verde

---

## 15) Version 2 extrema — snippets completos por caso

### 15.1 AuthForm completo (React Hook Form + Zod + manejo de errores)

```tsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const loginSchema = z.object({
  email: z.string().email("Correo invalido"),
  password: z.string().min(8, "Minimo 8 caracteres"),
});

type LoginInput = z.infer<typeof loginSchema>;

type ApiError = {
  error?: {
    code?: string;
    message?: string;
    details?: Array<{ path: string; message: string }>;
  };
};

async function loginRequest(payload: LoginInput) {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let data: ApiError | null = null;
    try {
      data = (await res.json()) as ApiError;
    } catch {
      data = null;
    }
    const message = data?.error?.message ?? "No se pudo iniciar sesion";
    throw new Error(message);
  }
  return res.json();
}

export function AuthForm() {
  const [serverMessage, setServerMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onSubmit",
  });

  const onSubmit = async (values: LoginInput) => {
    setServerMessage("");
    try {
      await loginRequest(values);
      // redirigir o refrescar estado de sesion
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error inesperado";
      setServerMessage(message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto w-full max-w-md space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
      noValidate
    >
      <h1 className="text-xl font-semibold text-gray-900">Iniciar sesion</h1>

      {serverMessage ? (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {serverMessage}
        </div>
      ) : null}

      <div className="space-y-1">
        <label htmlFor="email" className="text-sm font-medium text-gray-700">
          Correo
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          {...register("email")}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
        />
        {errors.email ? (
          <p id="email-error" className="text-sm text-red-600">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label htmlFor="password" className="text-sm font-medium text-gray-700">
          Contrasena
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          {...register("password")}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
        />
        {errors.password ? (
          <p id="password-error" className="text-sm text-red-600">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
```

### 15.2 ApiClient completo (timeout + manejo de errores + tipado)

```ts
type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type RequestOptions<TBody> = {
  method?: HttpMethod;
  body?: TBody;
  headers?: Record<string, string>;
  timeoutMs?: number;
};

export class ApiClientError extends Error {
  status: number;
  code: string;
  requestId?: string;

  constructor(message: string, status: number, code = "UNKNOWN", requestId?: string) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

export class ApiClient {
  private baseUrl: string;
  private defaultTimeoutMs: number;

  constructor(baseUrl: string, defaultTimeoutMs = 10000) {
    this.baseUrl = baseUrl;
    this.defaultTimeoutMs = defaultTimeoutMs;
  }

  async request<TResponse, TBody = unknown>(
    path: string,
    options: RequestOptions<TBody> = {}
  ): Promise<TResponse> {
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      options.timeoutMs ?? this.defaultTimeoutMs
    );

    try {
      const res = await fetch(`${this.baseUrl}${path}`, {
        method: options.method ?? "GET",
        headers: {
          "Content-Type": "application/json",
          ...(options.headers ?? {}),
        },
        body: options.body ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });

      const contentType = res.headers.get("content-type") ?? "";
      const isJson = contentType.includes("application/json");
      const payload = isJson ? await res.json() : null;

      if (!res.ok) {
        const message =
          payload?.error?.message ??
          `Request failed with status ${res.status}`;
        const code = payload?.error?.code ?? "HTTP_ERROR";
        const requestId = payload?.error?.requestId;
        throw new ApiClientError(message, res.status, code, requestId);
      }

      return payload as TResponse;
    } catch (err) {
      if (err instanceof ApiClientError) throw err;
      if (err instanceof DOMException && err.name === "AbortError") {
        throw new ApiClientError("Request timeout", 408, "TIMEOUT");
      }
      throw new ApiClientError("Network failure", 0, "NETWORK_ERROR");
    } finally {
      clearTimeout(timeout);
    }
  }
}
```

### 15.3 ErrorBoundary completo (React)

```tsx
import { Component, ReactNode } from "react";

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
  message: string;
};

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: "",
  };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    // Reemplazar por logger real
    console.error("UI_BOUNDARY_ERROR", { message: error.message, stack: info.componentStack });
  }

  handleReset = () => {
    this.setState({ hasError: false, message: "" });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <section className="mx-auto my-8 max-w-xl rounded-lg border border-red-200 bg-red-50 p-6">
        <h2 className="text-lg font-semibold text-red-800">Algo salio mal</h2>
        <p className="mt-2 text-sm text-red-700">
          Ocurrio un error inesperado en esta seccion. Puedes reintentar.
        </p>
        {this.state.message ? (
          <pre className="mt-3 overflow-auto rounded bg-white p-3 text-xs text-gray-700">
            {this.state.message}
          </pre>
        ) : null}
        <button
          onClick={this.handleReset}
          className="mt-4 rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
        >
          Reintentar
        </button>
      </section>
    );
  }
}
```

### 15.4 Table virtualizada completa (TanStack Virtual)

```tsx
import { useMemo, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";

type Row = { id: string; name: string; email: string; role: string };

type Props = {
  rows: Row[];
  height?: number;
};

export function VirtualizedUserTable({ rows, height = 480 }: Props) {
  const parentRef = useRef<HTMLDivElement | null>(null);

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 44,
    overscan: 10,
  });

  const totalSize = rowVirtualizer.getTotalSize();
  const virtualRows = rowVirtualizer.getVirtualItems();

  const headers = useMemo(
    () => ["Nombre", "Email", "Rol"],
    []
  );

  return (
    <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
      <header className="grid grid-cols-3 border-b border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-700">
        {headers.map((h) => (
          <span key={h}>{h}</span>
        ))}
      </header>

      <div
        ref={parentRef}
        style={{ height, overflow: "auto" }}
        className="relative"
      >
        <div
          style={{
            height: totalSize,
            width: "100%",
            position: "relative",
          }}
        >
          {virtualRows.map((vRow) => {
            const row = rows[vRow.index];
            return (
              <div
                key={row.id}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  transform: `translateY(${vRow.start}px)`,
                  height: `${vRow.size}px`,
                }}
                className="grid grid-cols-3 border-b border-gray-100 px-4 py-3 text-sm text-gray-700"
              >
                <span className="truncate">{row.name}</span>
                <span className="truncate">{row.email}</span>
                <span className="truncate">{row.role}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
```

---

## 16) Matriz extrema — sintoma -> causa raiz -> fix exacto

| Sintoma | Causa raiz probable | Fix exacto (accion concreta) |
|---------|---------------------|-------------------------------|
| Pantalla blanca tras deploy | `base` de Vite incorrecto en hosting subpath | En `vite.config.*`, configurar `base` correcto (`'/'` o `'/subcarpeta/'`) y rebuild |
| Tailwind no aplica clases dinamicas | clase construida por string no detectable por purge | usar mapa de variantes estatico (`const map = {...}`) en vez de template string variable |
| Formulario envia dos veces | click multiple + falta de disabled pending | bloquear boton con `isSubmitting`, hacer idempotencia server-side |
| Error 500 generico en UI | API no retorna contrato estable de error | unificar respuesta `{ error: { code, message } }` y mapear en ApiClient |
| App lenta al escribir en input | componente padre rerenderiza arbol completo | aislar estado del input, memoizar subcomponentes, usar profiler para confirmar |
| Lista de 2k filas congela UI | render sin virtualizacion | usar `@tanstack/react-virtual` y paginacion de servidor |
| Build enorme | dependencia pesada importada en entry chunk | lazy import por ruta/componente y revisar bundle analyzer |
| Navegacion pierde estado importante | estado local efimero no persistido | mover a query params/store global/persistencia segun caso |
| Focus desaparece en modal | sin focus trap/restore | implementar focus trap + devolver foco al trigger al cerrar |
| Toast de error no se anuncia | falta `aria-live` | usar region `aria-live="polite"` o componente accesible |
| Request cuelga indefinidamente | fetch sin timeout | usar AbortController con timeout configurable |
| Token de API expuesto | secreto puesto en `VITE_*` | mover secreto al backend; frontend solo consume endpoint seguro |
| Error solo en produccion | variable de entorno ausente | validar env al inicio y documentar en `.env.example` |
| 404 en refresh de ruta SPA | hosting sin fallback a `index.html` | configurar rewrite/fallback en hosting (Vercel/Hostinger) |

---

## 17) Guia de despliegue de Vite — Hostinger y Vercel

### 17.1 Build de produccion

```bash
npm ci
npm run build
```

Output esperado: carpeta `dist/`.

### 17.2 Deploy en Hostinger (sitio estatico)

Pasos:
1. Build local (`dist/`).
2. Abrir hPanel -> File Manager.
3. Ir a `public_html/` (o subcarpeta del dominio).
4. Subir contenido de `dist/` (no la carpeta contenedora, su contenido).
5. Configurar fallback SPA con `.htaccess` si usas rutas cliente:

```apache
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

6. Limpiar cache CDN/browser y probar rutas internas con refresh.

Checklist Hostinger:
- [ ] `base` en Vite correcto para dominio/subpath
- [ ] fallback SPA activo
- [ ] assets cargan con 200 (sin 404 en css/js chunks)

### 17.3 Deploy en Vercel (Vite)

Pasos:
1. Conectar repo a Vercel.
2. Framework preset: `Vite` (si no detecta, configurar manual).
3. Build command: `npm run build`
4. Output directory: `dist`
5. Definir variables de entorno en Vercel Dashboard.
6. Deploy y verificar preview + production.

Fallback SPA en Vercel (`vercel.json`) si aplica:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Checklist Vercel:
- [ ] output dir `dist` correcto
- [ ] env vars presentes por entorno
- [ ] rutas cliente no rompen en refresh
- [ ] sin secretos en variables cliente (`VITE_*`)

---

## 18) Checklist de auditoria final para entregar a cliente

### 18.1 Producto/UX
- [ ] Flujo principal completo sin bloqueos
- [ ] Estados loading/empty/error/success en vistas de datos
- [ ] Copy claro en errores y acciones de recuperacion

### 18.2 Calidad tecnica
- [ ] Build produccion en verde
- [ ] Lint y typecheck en verde
- [ ] Sin warnings criticos en consola de produccion
- [ ] Sin dependencias inutiles o deprecadas criticas

### 18.3 Seguridad
- [ ] Sin secretos en frontend/repo
- [ ] Validacion de inputs y sanitizacion de output
- [ ] Errores sin stack trace sensible en UI

### 18.4 Performance
- [ ] Lighthouse aceptable (especialmente LCP/CLS/INP)
- [ ] Imagenes optimizadas y con dimensiones
- [ ] Bundle size revisado (sin regresion fuerte)

### 18.5 Accesibilidad
- [ ] Navegable por teclado
- [ ] Contraste AA en textos principales
- [ ] Labels y errores accesibles en formularios

### 18.6 Operacion y soporte
- [ ] `.env.example` actualizado
- [ ] README con pasos de run/build/deploy
- [ ] plan de rollback documentado
- [ ] checklist de smoke test post-deploy ejecutado

### 18.7 Entregables para cliente
- [ ] URL de produccion y preview
- [ ] credenciales demo (si aplica)
- [ ] changelog del release
- [ ] riesgos residuales y recomendaciones siguientes

---

## 19) Referencias internas del repositorio

- `03-web-development/05-tailwind.md`
- `03-web-development/06-javascript.md`
- `03-web-development/07-react.md`
- `03-web-development/08-typescript.md`
- `04-devops/`
- `05-security/`
- `07-testing/`
- `18-operational-runbooks/01-api-500-spike.md`

