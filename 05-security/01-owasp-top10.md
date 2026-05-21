# OWASP Top 10 (2021)

> Referencia: [owasp.org/Top10](https://owasp.org/Top10/)

## A01 — Broken Access Control
La vulnerabilidad más crítica en 2021. Los usuarios acceden a recursos que no les pertenecen.

```typescript
// ❌ Sin verificación de ownership
app.get('/api/orders/:id', authenticate, async (req, res) => {
  const order = await orderRepo.findById(req.params.id);
  res.json(order); // cualquier usuario autenticado puede ver cualquier orden!
});

// ✅ Verificar que el recurso pertenece al usuario autenticado
app.get('/api/orders/:id', authenticate, async (req, res) => {
  const order = await orderRepo.findById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Not found' });
  
  // CRITICAL: verificar ownership o permiso explícito
  if (order.userId !== req.userId && req.userRole !== 'admin') {
    return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Access denied' } });
  }
  res.json(order);
});

// ❌ IDOR — Insecure Direct Object Reference
// Si el ID es predecible (1, 2, 3, ...) es fácil enumerar recursos
// ✅ Usa UUIDs o IDs opacos que no sean enumerables
```

---

## A02 — Cryptographic Failures
Datos sensibles expuestos por uso incorrecto de criptografía o sin cifrado.

```typescript
// ❌ Contraseñas en texto plano o con hash débil
await db.users.create({ email, password }); // texto plano
await db.users.create({ email, password: md5(password) }); // MD5 es roto
await db.users.create({ email, password: sha256(password) }); // sin sal = rainbow tables

// ✅ bcrypt con factor de costo alto
import bcrypt from 'bcrypt';
const COST = 12; // mínimo 12, ajustar para que tome ~300ms
const hash = await bcrypt.hash(password, COST);

// ❌ Datos sensibles en logs
logger.info({ user: { email, password, creditCard } }, 'User logged in');

// ✅ Solo log los campos necesarios
logger.info({ userId: user.id }, 'User logged in');

// ❌ API keys en código fuente
const STRIPE_KEY = 'sk_live_abc123...'; // ← va a git, expuesto para siempre

// ✅ Variables de entorno
const STRIPE_KEY = process.env.STRIPE_SECRET_KEY;
if (!STRIPE_KEY) throw new Error('STRIPE_SECRET_KEY environment variable is required');
```

---

## A03 — Injection (SQL, NoSQL, Command)

```typescript
// ❌ SQL Injection — NUNCA concatenar input
const userId = req.params.id; // "1 OR 1=1"
const query = `SELECT * FROM users WHERE id = ${userId}`; // ← VULNERABLE

// ✅ Parameterized query — único método seguro
const result = await db.query('SELECT * FROM users WHERE id = $1', [userId]);

// ❌ NoSQL Injection (MongoDB)
const user = await User.findOne({ username: req.body.username }); // si username = { $gt: "" }

// ✅ Validar tipo antes de query
const username = z.string().parse(req.body.username);
const user = await User.findOne({ username });

// ❌ Command Injection
const filename = req.query.file; // "file.txt; rm -rf /"
exec(`cat uploads/${filename}`);  // ← VULNERABLE

// ✅ Nunca exec con input del usuario. Usa APIs nativas
import { readFile } from 'fs/promises';
import path from 'path';

const filename = path.basename(req.query.file as string); // elimina path traversal
const safePath = path.join('./uploads', filename);
if (!safePath.startsWith(path.resolve('./uploads'))) {
  throw new Error('Path traversal detected');
}
const content = await readFile(safePath, 'utf8');
```

---

## A04 — Insecure Design
Ausencia de controles de seguridad en el diseño del sistema.

```
Ejemplos:
❌ Flujo de "olvidé mi contraseña" que expone si el email existe
❌ Sin rate limiting en endpoints de login (permite brute force)
❌ Sin bloqueo de cuenta después de N intentos fallidos
❌ Tokens de reset de contraseña que no expiran

✅ Diseño seguro:
- Rate limiting: máximo 10 intentos de login por IP en 15 minutos
- Bloqueo temporal: 15 minutos después de 5 intentos fallidos
- Respuesta genérica: "If that email exists, you'll receive a reset link" (no revela si existe)
- Token de reset: UUID v4, expira en 1 hora, uso único
```

---

## A05 — Security Misconfiguration

```typescript
// ❌ Error messages detallados en producción
app.use((err, req, res, next) => {
  res.status(500).json({ error: err.stack }); // stack trace expone rutas internas!
});

// ✅ Errores genéricos en producción
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error({ err, requestId: req.requestId }, 'Unhandled error');
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
});

// ❌ Headers por defecto de Express revelan la tecnología
// X-Powered-By: Express

// ✅ Usar helmet para headers seguros y eliminar X-Powered-By
import helmet from 'helmet';
app.use(helmet());
app.disable('x-powered-by');

// ❌ Directorio listing habilitado en servidor web
// ✅ Deshabilitar en nginx: autoindex off;

// ❌ Credenciales por defecto en servicios
// admin/admin, root/root, postgres/postgres en producción
// ✅ Cambiar todas las credenciales por defecto antes de deploy
```

---

## A06 — Vulnerable and Outdated Components

```bash
# ✅ Auditar dependencias regularmente
npm audit
npm audit --audit-level=high  # falla si hay vulnerabilidades altas o críticas

# ✅ Dependabot / Renovate en GitHub para actualizaciones automáticas
# .github/dependabot.yml:
# version: 2
# updates:
#   - package-ecosystem: "npm"
#     directory: "/"
#     schedule:
#       interval: "weekly"
#     open-pull-requests-limit: 10

# ✅ Escanear imágenes Docker por vulnerabilidades
trivy image myapp:latest
docker scout cves myapp:latest
```

---

## A07 — Identification and Authentication Failures

```typescript
// ❌ Sesiones que no expiran nunca
// ❌ Tokens JWT sin expiración
const token = jwt.sign({ userId }, SECRET); // ← no tiene expiración!

// ✅ Tokens cortos + refresh token pattern
const accessToken  = jwt.sign({ sub: userId, type: 'access' }, SECRET, { expiresIn: '15m' });
const refreshToken = jwt.sign({ sub: userId, type: 'refresh' }, SECRET, { expiresIn: '7d' });

// ❌ Contraseñas débiles permitidas
// ✅ Política mínima de contraseñas
const passwordSchema = z.string()
  .min(12, 'Password must be at least 12 characters')
  .regex(/[A-Z]/, 'Must contain uppercase letter')
  .regex(/[0-9]/, 'Must contain a number')
  .regex(/[^A-Za-z0-9]/, 'Must contain a special character');

// ❌ Sin MFA para cuentas privilegiadas
// ✅ MFA obligatorio para admins con TOTP (Google Authenticator)
```

---

## A08 — Software and Data Integrity Failures

```bash
# ✅ Verificar integridad de dependencias con lockfile
npm ci    # usa package-lock.json exactamente, no permite actualizaciones
# vs
npm install  # puede actualizar versiones dentro del rango

# ✅ Subresource Integrity para CDN assets
<script
  src="https://cdn.example.com/library.js"
  integrity="sha384-abc123..."
  crossorigin="anonymous"
></script>
```

---

## A09 — Security Logging and Monitoring Failures

```typescript
// ✅ Loguear eventos de seguridad
const securityLogger = logger.child({ category: 'security' });

// Eventos que SIEMPRE deben loguearse:
securityLogger.warn({ userId, ip: req.ip, attemptCount }, 'Failed login attempt');
securityLogger.info({ userId, ip: req.ip }, 'Successful login');
securityLogger.warn({ userId, resource: req.path }, 'Access denied (403)');
securityLogger.info({ userId, oldRole, newRole }, 'Privilege escalation');
securityLogger.warn({ ip: req.ip, path: req.path }, 'Rate limit exceeded');
securityLogger.error({ ip: req.ip, payload: req.body }, 'SQL injection attempt detected');
```

---

## A10 — Server-Side Request Forgery (SSRF)

```typescript
// ❌ SSRF — el servidor hace requests a URLs controladas por el usuario
app.post('/fetch-preview', async (req, res) => {
  const { url } = req.body;
  const response = await fetch(url); // puede ser http://localhost/admin o http://169.254.169.254/
  res.json(await response.json());
});

// ✅ Validar y limitar URLs antes de fetch
import { URL } from 'url';

function isSafeUrl(urlString: string): boolean {
  try {
    const url = new URL(urlString);
    // Solo permitir HTTPS, nunca HTTP en producción
    if (url.protocol !== 'https:') return false;
    // Bloquear localhost, IPs privadas y metadata de cloud
    const blockedHosts = ['localhost', '127.0.0.1', '0.0.0.0', '169.254.169.254'];
    if (blockedHosts.includes(url.hostname)) return false;
    // Bloquear rangos de IP privados (192.168.x.x, 10.x.x.x, 172.16-31.x.x)
    if (/^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.)/.test(url.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}
```

---

## 📚 Referencias / References
- [OWASP Top 10 2021](https://owasp.org/Top10/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [HackTricks](https://book.hacktricks.xyz/)
