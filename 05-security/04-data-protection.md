# Data Protection / Protección de Datos

## 📌 Reglas para IA / AI Rules
- **Clasifica los datos antes de almacenarlos** — PII, datos financieros y de salud tienen requisitos distintos
- **Cifra los datos sensibles en reposo y en tránsito** — TLS para tránsito, AES-256 para reposo
- **Minimización de datos** — no recopiles datos que no necesitas
- **Derecho al olvido** — diseña el sistema para poder eliminar datos de un usuario

---

## 📖 Clasificación de Datos

```
Nivel 1 — Público:
  Datos que pueden ser compartidos libremente
  Ejemplos: nombre del producto, precio, descripción pública
  Protección: ninguna especial

Nivel 2 — Interno:
  Datos de uso interno, no para el público
  Ejemplos: métricas de negocio, configuración interna
  Protección: control de acceso básico

Nivel 3 — Confidencial (PII):
  Información Personally Identifiable
  Ejemplos: email, nombre completo, teléfono, IP, dirección
  Protección: cifrado, acceso mínimo, logs de acceso, retención limitada
  Regulaciones: GDPR, CCPA

Nivel 4 — Restringido (datos sensibles):
  Datos que pueden causar daño significativo si se exponen
  Ejemplos: contraseñas, tokens, números de tarjeta, datos médicos, SSN
  Protección: cifrado fuerte, no loguear NUNCA, MFA para acceder, auditoría
  Regulaciones: PCI-DSS, HIPAA
```

---

## 📖 Cifrado en Reposo / Encryption at Rest

```typescript
import { createCipheriv, createDecipheriv, randomBytes, createHash } from 'crypto';

const ENCRYPTION_KEY = Buffer.from(process.env.ENCRYPTION_KEY!, 'base64'); // 32 bytes para AES-256

// ✅ AES-256-GCM — cifrado autenticado (también verifica integridad)
function encrypt(plaintext: string): string {
  const iv = randomBytes(16);
  const cipher = createCipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
  
  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final()
  ]);
  const authTag = cipher.getAuthTag();
  
  // Formato: iv:authTag:encrypted (todo en base64)
  return [iv, authTag, encrypted].map(b => b.toString('base64')).join(':');
}

function decrypt(ciphertext: string): string {
  const [ivB64, authTagB64, encryptedB64] = ciphertext.split(':');
  const iv        = Buffer.from(ivB64, 'base64');
  const authTag   = Buffer.from(authTagB64, 'base64');
  const encrypted = Buffer.from(encryptedB64, 'base64');
  
  const decipher = createDecipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
  decipher.setAuthTag(authTag);
  
  return decipher.update(encrypted).toString('utf8') + decipher.final('utf8');
}

// ✅ Campos sensibles cifrados en la base de datos
class User {
  id: string;
  email: string;                   // no cifrado — necesario para login
  emailVerified: boolean;
  _phoneEncrypted?: string;        // cifrado en BD
  
  get phone(): string | undefined {
    return this._phoneEncrypted ? decrypt(this._phoneEncrypted) : undefined;
  }
  set phone(value: string | undefined) {
    this._phoneEncrypted = value ? encrypt(value) : undefined;
  }
}

// ✅ Tokenización para datos de tarjeta (PCI-DSS)
// Nunca almacenar el PAN completo
// Usar un vault de tokens (HashiCorp Vault, AWS KMS) o Stripe como token provider
async function storePaymentMethod(cardNumber: string, userId: string): Promise<string> {
  // Stripe tokeniza y almacena de forma segura; tú solo guardas el tokenId
  const paymentMethod = await stripe.paymentMethods.create({
    type: 'card',
    card: { number: cardNumber, exp_month: 12, exp_year: 2025, cvc: '123' }
  });
  
  await db.users.update({ id: userId }, { stripePaymentMethodId: paymentMethod.id });
  return paymentMethod.id;
  // cardNumber NUNCA toca tu BD ni tus logs
}
```

---

## 📖 GDPR / CCPA — Implementación Técnica

```typescript
// ✅ Consentimiento explícito antes de recopilar datos
interface ConsentRecord {
  userId: string;
  purpose: 'marketing' | 'analytics' | 'functional';
  granted: boolean;
  grantedAt: Date;
  ipAddress: string;
  userAgent: string;
}

// ✅ Derecho de acceso — exportar todos los datos de un usuario
async function exportUserData(userId: string): Promise<UserDataExport> {
  const [user, orders, reviews, sessions] = await Promise.all([
    userRepo.findById(userId),
    orderRepo.findByUserId(userId),
    reviewRepo.findByUserId(userId),
    sessionRepo.findByUserId(userId),
  ]);
  
  return {
    exportedAt: new Date(),
    profile: {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt
    },
    orders: orders.map(o => ({ id: o.id, total: o.total, date: o.createdAt })),
    reviews,
    sessions: sessions.map(s => ({ createdAt: s.createdAt, ip: maskIp(s.ip) }))
  };
}

// ✅ Derecho al olvido — eliminar o anonimizar datos
async function deleteUserData(userId: string): Promise<void> {
  // Datos que se eliminan físicamente
  await Promise.all([
    sessionRepo.deleteByUserId(userId),
    consentRepo.deleteByUserId(userId),
    notificationPrefsRepo.deleteByUserId(userId),
  ]);
  
  // Datos que se anonimizan (mantener para integridad referencial / auditoría)
  await orderRepo.anonymizeByUserId(userId, {
    // Reemplaza PII con valores anónimos
    userId: 'DELETED_USER',
    shippingAddress: 'REDACTED',
  });
  
  // Finalmente, eliminar la cuenta
  await userRepo.delete(userId);
  
  logger.info({ userId }, 'User data deleted per GDPR request');
}

// ✅ Política de retención — eliminar datos después de X tiempo
// Ejecutar periódicamente (cron job)
async function applyRetentionPolicy(): Promise<void> {
  const cutoffDate = new Date();
  cutoffDate.setFullYear(cutoffDate.getFullYear() - 3); // retener 3 años
  
  const count = await auditLogRepo.deleteOlderThan(cutoffDate);
  logger.info({ count, cutoffDate }, 'Audit logs deleted per retention policy');
}
```

---

## 📖 Enmascaramiento en Logs

```typescript
// ✅ Funciones de enmascaramiento
function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  const masked = local.slice(0, 2) + '***' + local.slice(-1);
  return `${masked}@${domain}`;
  // alice@example.com → al***e@example.com
}

function maskPhone(phone: string): string {
  return phone.slice(0, 3) + '****' + phone.slice(-3);
  // +14155551234 → +14****234
}

function maskCard(card: string): string {
  return '****-****-****-' + card.slice(-4);
}

function maskIp(ip: string): string {
  // Preserva solo el primer octeto
  return ip.replace(/(\d+\.\d+)\.\d+\.\d+/, '$1.x.x');
  // 192.168.1.100 → 192.168.x.x (anonimización básica para GDPR)
}

// ✅ Middleware de logging que aplica máscaras
function sanitizeForLog(obj: Record<string, unknown>): Record<string, unknown> {
  const sensitiveFields = ['password', 'token', 'creditCard', 'ssn', 'cvv'];
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [
      k,
      sensitiveFields.includes(k.toLowerCase()) ? '[REDACTED]' : v
    ])
  );
}
```

---

## 📖 TLS / HTTPS

```nginx
# nginx.conf — configuración TLS moderna
server {
    listen 443 ssl http2;
    server_name myapp.com;

    ssl_certificate     /etc/ssl/certs/myapp.crt;
    ssl_certificate_key /etc/ssl/private/myapp.key;

    # Solo TLS 1.2 y 1.3 (no SSL, no TLS 1.0/1.1)
    ssl_protocols TLSv1.2 TLSv1.3;
    
    # Cipher suites seguros (preferencia del servidor)
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    
    # HSTS — fuerza HTTPS en el browser por 1 año
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    
    # OCSP Stapling — verificación de revocación de certificado
    ssl_stapling on;
    ssl_stapling_verify on;
}

# Redirigir HTTP → HTTPS
server {
    listen 80;
    server_name myapp.com;
    return 301 https://$server_name$request_uri;
}
```

---

## 📚 Referencias / References
- [GDPR Compliance Checklist](https://gdpr.eu/checklist/)
- [OWASP Cryptographic Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)
- [PCI-DSS Requirements](https://www.pcisecuritystandards.org/)
- [AWS KMS — Key Management Service](https://aws.amazon.com/kms/)
- [HashiCorp Vault](https://www.vaultproject.io/)
