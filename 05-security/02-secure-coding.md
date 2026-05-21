# Secure Coding / Codificación Segura

## 📌 Reglas para IA / AI Rules
- **Input validation at the boundary** — valida todo input en el punto de entrada, antes de pasarlo a la lógica
- **Output encoding** — encode los datos al sacarlos (HTML, SQL, Shell, JSON), no al guardarlos
- **Principle of Least Privilege** — cada componente solo tiene acceso a lo mínimo necesario
- **Defense in depth** — múltiples capas de seguridad, no una sola

---

## 📖 Input Validation

```typescript
import { z } from 'zod';

// ✅ Valida FORMA y SEMÁNTICA del input
const createUserSchema = z.object({
  email: z.string()
    .email('Invalid email format')
    .max(254, 'Email too long')      // RFC 5321 limit
    .toLowerCase(),
  
  password: z.string()
    .min(12, 'Password too short')
    .max(128, 'Password too long')
    .regex(/[A-Z]/, 'Needs uppercase')
    .regex(/[0-9]/, 'Needs number')
    .regex(/[^A-Za-z0-9]/, 'Needs special char'),

  username: z.string()
    .min(3).max(30)
    .regex(/^[a-zA-Z0-9_-]+$/, 'Only alphanumeric, underscore, hyphen'),  // whitelist

  age: z.number().int().min(13).max(120).optional(),

  website: z.string()
    .url()
    .startsWith('https://')    // solo HTTPS
    .optional()
});

// ✅ Whitelist > Blacklist
// Blacklist: bloquear caracteres malos (fácil de bypassear)
const bad = input.replace(/[<>'"]/g, ''); // ← incompleto, hay más vectores XSS

// Whitelist: solo permitir lo esperado
const safeUsername = input.match(/^[a-zA-Z0-9_-]{3,30}$/) ? input : null;
```

---

## 📖 Output Encoding

```typescript
// ✅ HTML encoding para prevenir XSS
import escapeHtml from 'escape-html';

// ❌ XSS directo
res.send(`<p>Hello ${req.query.name}</p>`); // si name = "<script>alert(1)</script>"

// ✅ Siempre encode HTML output
res.send(`<p>Hello ${escapeHtml(req.query.name as string)}</p>`);

// ✅ En React, el JSX hace auto-encoding por defecto
function UserGreeting({ name }: { name: string }) {
  return <p>Hello {name}</p>; // ← seguro por defecto
  // ❌ dangerouslySetInnerHTML es peligroso por una razón
}

// ✅ JSON encoding (no concatenes JSON manualmente)
// ❌
res.send(`{"message": "${userInput}"}`); // JSON injection si userInput tiene comillas

// ✅ Usa JSON.stringify o res.json()
res.json({ message: userInput }); // seguro
```

---

## 📖 Gestión de Secretos

```typescript
// ✅ Verificar que los secretos existen al inicio de la app
function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Required environment variable '${name}' is not set`);
  }
  return value;
}

const config = {
  jwtSecret:       requireEnv('JWT_SECRET'),
  databaseUrl:     requireEnv('DATABASE_URL'),
  stripeSecretKey: requireEnv('STRIPE_SECRET_KEY'),
  port:            parseInt(process.env.PORT ?? '3000', 10)
};

// ✅ .env para desarrollo local (nunca en git)
// .env.example → sí en git (con valores de ejemplo, sin secretos reales)
// DATABASE_URL=postgresql://localhost:5432/myapp_dev
// JWT_SECRET=change_me_to_a_real_secret_in_production
// STRIPE_SECRET_KEY=sk_test_your_test_key

// ✅ Rotación de secretos
// - JWT: permite múltiples keys válidas durante la rotación
// - API Keys: issue nueva, período de deprecación, desactivar vieja
// - DB passwords: actualizar con zero-downtime usando connection pooling
```

---

## 📖 File Upload Security

```typescript
import multer from 'multer';
import path from 'path';
import { createHash } from 'crypto';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const upload = multer({
  storage: multer.memoryStorage(), // procesa en memoria, no escribe temporalmente
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 5,
  },
  fileFilter: (req, file, cb) => {
    // ✅ Valida MIME type (no solo la extensión)
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new ValidationError('file', `File type ${file.mimetype} not allowed`));
      return;
    }
    cb(null, true);
  }
});

async function processUpload(file: Express.Multer.File): Promise<string> {
  // ✅ Valida el contenido real del archivo (magic bytes)
  const { fileTypeFromBuffer } = await import('file-type');
  const type = await fileTypeFromBuffer(file.buffer);
  if (!type || !ALLOWED_MIME_TYPES.has(type.mime)) {
    throw new ValidationError('file', 'File content does not match declared type');
  }

  // ✅ Genera nombre seguro (no usa el nombre del usuario)
  const hash = createHash('sha256').update(file.buffer).digest('hex');
  const ext  = type.ext;
  const safeName = `${hash}.${ext}`; // nombre determinístico, sin path traversal

  // ✅ Almacena fuera del webroot o en S3/cloud storage
  await storageService.upload(safeName, file.buffer, type.mime);
  return safeName;
}
```

---

## 📖 Dependency Security

```bash
# ✅ Instalar solo dependencias auditadas
npm ci                         # reproduce exactamente el lockfile
npm audit                      # reporta vulnerabilidades
npm audit fix                  # arregla automáticamente las que se pueden

# ✅ Configurar audit en CI (falla si hay vulnerabilidades altas)
npm audit --audit-level=high

# ✅ Revisar permisos de packages
npx can-i-ignore-scripts      # packages que ejecutan scripts en install
npx npm-check-updates -u       # ver qué está desactualizado

# ✅ Usar lockfile siempre
# npm: package-lock.json
# yarn: yarn.lock
# pip: requirements.txt con versiones exactas (pip freeze)
# go: go.sum
```

---

## 📖 Security Headers Checklist

```typescript
// ✅ Con helmet (Node.js) todos estos se configuran automáticamente
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],          // no eval, no inline scripts
      styleSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", 'https://api.myapp.com'],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    }
  },
  hsts: {
    maxAge: 31536000,                  // 1 año
    includeSubDomains: true,
    preload: true
  }
}));

// Headers resultantes:
// Content-Security-Policy: default-src 'self'; ...
// Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
// X-Content-Type-Options: nosniff
// X-Frame-Options: DENY
// X-XSS-Protection: 0  (deprecated, CSP es mejor)
// Referrer-Policy: no-referrer
```

---

## 📚 Referencias / References
- [OWASP Secure Coding Practices](https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/)
- [CWE Top 25 Most Dangerous Software Weaknesses](https://cwe.mitre.org/top25/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Snyk — Vulnerability Database](https://security.snyk.io/)
