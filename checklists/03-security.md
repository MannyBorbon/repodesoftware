# Checklist: Security / Seguridad

> Usar para cualquier código que maneje autenticación, autorización, datos de usuario, inputs externos o infraestructura.

---

## ✅ Input Validation (OWASP A03)

- [ ] Todo input externo está validado con schema (Zod, Joi, class-validator)
- [ ] La validación es por whitelist (acepta lo esperado), no blacklist (bloquea lo malo)
- [ ] Los campos tienen límites de tamaño (strings: max length; arrays: max items)
- [ ] Los tipos están verificados antes de usar (no asumir que un `string` es un UUID)
- [ ] Los paths de archivo no permiten path traversal (`../../../etc/passwd`)
- [ ] Las URLs externas están en whitelist de dominios permitidos (prevención SSRF)

---

## ✅ Authentication (OWASP A07)

- [ ] Las contraseñas se hashean con bcrypt (cost ≥ 12) o Argon2id — nunca MD5/SHA sin sal
- [ ] Los access tokens tienen expiración corta (≤ 15 minutos)
- [ ] Los refresh tokens están almacenados en httpOnly cookies (no localStorage)
- [ ] Los endpoints de login/register tienen rate limiting estricto
- [ ] Los tokens se invalidan correctamente al hacer logout
- [ ] La respuesta de "usuario no encontrado" vs "contraseña incorrecta" es idéntica (no revela si el email existe)
- [ ] Los tokens de reset de contraseña son de un solo uso y expiran (≤ 1 hora)

---

## ✅ Authorization (OWASP A01)

- [ ] Cada endpoint verifica que el recurso pertenece al usuario autenticado (no solo que está autenticado)
- [ ] Los IDs de recursos no son predecibles (usa UUIDs, no integers secuenciales)
- [ ] Los roles/permisos se verifican en la capa de servicio, no solo en el middleware
- [ ] Los admin endpoints tienen doble verificación de rol

---

## ✅ Data Protection (OWASP A02)

- [ ] No hay secrets, API keys ni passwords en el código fuente o configuración commiteada
- [ ] Los datos sensibles (phone, SSN, card numbers) están cifrados en reposo
- [ ] Los logs no contienen datos sensibles (passwords, tokens, PII)
- [ ] Las respuestas de API no retornan campos sensibles innecesarios (passwordHash, etc.)
- [ ] HTTPS está forzado en producción (HSTS configurado)
- [ ] Los certificados TLS son válidos y no están próximos a expirar

---

## ✅ Injection Prevention (OWASP A03)

- [ ] Todas las queries SQL usan parámetros preparados — nunca concatenación de strings
- [ ] Los queries de NoSQL validan tipos antes de pasar a la BD (prevención NoSQL injection)
- [ ] No hay `exec()`, `eval()`, `Function()` con input del usuario
- [ ] El HTML generado dinámicamente está escaped correctamente
- [ ] Las respuestas JSON no contienen script injection

---

## ✅ Dependency Security (OWASP A06)

- [ ] `npm audit` no reporta vulnerabilidades HIGH o CRITICAL
- [ ] Las dependencias nuevas tienen origen conocido y mantenimiento activo
- [ ] Las imágenes Docker usan tags específicos (no `latest`)
- [ ] Las imágenes Docker están basadas en imágenes oficiales y recientes

---

## ✅ Error Handling Seguro (OWASP A05)

- [ ] Los errores en producción retornan mensajes genéricos (no stack traces)
- [ ] Los errores 500 no revelan rutas internas, versiones de librerías ni estructura de BD
- [ ] Los errores se loguean internamente con contexto completo (pero no se exponen al cliente)

---

## ✅ File Uploads

- [ ] El MIME type del archivo se verifica desde el contenido (magic bytes), no solo la extensión
- [ ] El tamaño máximo de archivo está limitado
- [ ] Los archivos se almacenan fuera del webroot o en cloud storage (no en el servidor web)
- [ ] Los nombres de archivos son generados por el servidor (no usados del cliente)
- [ ] Los archivos subidos no se ejecutan nunca directamente

---

## ✅ CSRF / XSS

- [ ] Los formularios que modifican estado tienen protección CSRF (SameSite cookies o CSRF tokens)
- [ ] La CSP (Content Security Policy) está configurada para prevenir inline scripts
- [ ] El output HTML está escaped en toda renderización de datos del usuario
- [ ] `dangerouslySetInnerHTML` (React) solo se usa con contenido sanitizado

---

## ✅ Secrets Management

- [ ] Todos los secretos vienen de variables de entorno (no hardcodeados)
- [ ] Las variables de entorno requeridas se verifican al startup (falla rápido si falta alguna)
- [ ] Los secretos en CI/CD están en el vault de secrets del proveedor (no en el YAML del workflow)
- [ ] El `.gitignore` incluye `.env*` y archivos de keys
