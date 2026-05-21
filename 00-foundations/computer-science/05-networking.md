# Networking / Redes de Computadoras

## 📌 Reglas para IA / AI Rules
- Toda comunicación de red puede fallar — implementa siempre retry con exponential backoff
- Usa HTTPS en producción — nunca HTTP para datos sensibles
- Valida y sanitiza siempre datos recibidos de la red antes de procesarlos
- Implementa timeouts en todas las llamadas de red — nunca esperes indefinidamente

---

## 📖 Modelo OSI y TCP/IP

### Capas TCP/IP
```
Aplicación     → HTTP, HTTPS, FTP, SMTP, DNS, WebSocket
Transporte     → TCP (confiable), UDP (rápido, sin garantía)
Internet       → IP, ICMP, ARP
Acceso a Red   → Ethernet, WiFi
```

### TCP vs UDP

| Característica | TCP | UDP |
|---------------|-----|-----|
| Confiabilidad | ✅ Garantiza entrega | ❌ Best-effort |
| Orden | ✅ Garantiza orden | ❌ No garantiza |
| Conexión | Connection-oriented | Connectionless |
| Velocidad | Más lento | Más rápido |
| Overhead | Alto | Bajo |
| Uso | HTTP, email, archivos | Video streaming, DNS, gaming |

---

## 📖 HTTP / HTTPS

### HTTP Methods y su semántica
```
GET     → Leer un recurso. Sin efectos secundarios. Idempotente. Cacheable.
POST    → Crear un recurso. No idempotente.
PUT     → Reemplazar un recurso completo. Idempotente.
PATCH   → Actualizar parcialmente. Generalmente idempotente.
DELETE  → Eliminar un recurso. Idempotente.
HEAD    → Como GET pero sin body — verificar existencia/metadata.
OPTIONS → Verificar métodos y headers permitidos (CORS preflight).
```

### HTTP Status Codes — Los más importantes
```
2xx — Éxito
  200 OK                — petición exitosa
  201 Created           — recurso creado
  204 No Content        — éxito sin body (DELETE, PUT)

3xx — Redirección
  301 Moved Permanently — redirect permanente (actualiza bookmarks)
  302 Found             — redirect temporal
  304 Not Modified      — recurso no cambió (caché válida)

4xx — Error del cliente
  400 Bad Request       — datos inválidos, request malformado
  401 Unauthorized      — no autenticado (falta o token inválido)
  403 Forbidden         — autenticado pero sin permiso
  404 Not Found         — recurso no existe
  409 Conflict          — conflicto de estado (ej: email ya existe)
  422 Unprocessable     — datos bien formados pero semánticamente inválidos
  429 Too Many Requests — rate limit excedido

5xx — Error del servidor
  500 Internal Server Error — error no manejado en servidor
  502 Bad Gateway           — upstream server falló
  503 Service Unavailable   — servidor sobrecargado o en mantenimiento
  504 Gateway Timeout       — upstream no respondió a tiempo
```

### HTTP Headers Importantes
```
Content-Type: application/json
Authorization: Bearer <token>
Cache-Control: no-cache, max-age=3600
X-Request-ID: <uuid>             ← Para trazabilidad
X-Rate-Limit-Remaining: 99
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
```

---

## 📖 DNS (Domain Name System)

```
Proceso de resolución DNS:
1. Browser cache → OS cache → Router cache
2. Recursive DNS resolver (ISP o 8.8.8.8)
3. Root nameserver → TLD nameserver (.com, .org)
4. Authoritative nameserver → IP address

Tipos de registros DNS:
  A     → domain → IPv4
  AAAA  → domain → IPv6
  CNAME → domain → otro domain (alias)
  MX    → mail servers
  TXT   → texto arbitrario (verificación, SPF, DKIM)
  NS    → nameservers autoritativos
```

---

## 📖 WebSockets y Server-Sent Events

```
HTTP (Request-Response): cliente pide, servidor responde. Unidireccional por request.
WebSocket: conexión bidireccional persistente. Full-duplex.
  → Casos de uso: chat, gaming en tiempo real, dashboards live
SSE (Server-Sent Events): servidor envía eventos al cliente. Unidireccional del servidor.
  → Casos de uso: notificaciones, feeds en tiempo real
Long Polling: cliente hace request, servidor retiene hasta que hay datos.
  → Más compatible que WebSocket pero menos eficiente
```

---

## ✅ Buenas Prácticas / Best Practices

### Retry con Exponential Backoff
```typescript
async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  maxRetries = 3
): Promise<Response> {
  let lastError: Error;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);
      if (!response.ok && response.status >= 500) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response;
    } catch (error) {
      lastError = error as Error;
      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * 1000 + Math.random() * 1000; // Jitter
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw new Error(`Failed after ${maxRetries} retries: ${lastError!.message}`);
}
```

### Timeout en peticiones
```javascript
const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), 5000); // 5 segundos

try {
  const response = await fetch(url, { signal: controller.signal });
  clearTimeout(timeout);
  return await response.json();
} catch (error) {
  if (error.name === 'AbortError') {
    throw new Error('Request timed out after 5 seconds');
  }
  throw error;
}
```

---

## ❌ Anti-Patrones / Anti-Patterns

- 🔴 **Sin timeout en peticiones de red** — puede bloquear indefinidamente
- 🔴 **HTTP en producción para datos sensibles** — siempre HTTPS
- 🔴 **Exponer stack traces en respuestas HTTP de error** — información para atacantes
- 🔴 **Sin retry en operaciones de red transientes** — fallas temporales son normales
- 🟠 **Cachear respuestas con datos sensibles** — añade `Cache-Control: no-store`
- 🟠 **Construir URLs con concatenación de strings** — usa `URL` API o path params seguros
- 🟡 **Polling frecuente cuando WebSocket o SSE serían mejores**

---

## 📚 Referencias / References
- [MDN HTTP Documentation](https://developer.mozilla.org/en-US/docs/Web/HTTP)
- [HTTP Status Dogs](https://httpstatusdogs.com/) / [HTTP.cat](https://http.cat/)
- [High Performance Browser Networking — Ilya Grigorik](https://hpbn.co/)
- [Computer Networks — Tanenbaum](https://www.pearson.com/en-us/subject-catalog/p/computer-networks/P200000003225)
- [RFC 7230-7235 — HTTP/1.1](https://tools.ietf.org/html/rfc7230)
