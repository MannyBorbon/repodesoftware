# Penetration Testing Basics / Fundamentos de Pentesting

## 📌 Reglas para IA / AI Rules
- **El pentesting ético requiere autorización escrita** — nunca sugerir técnicas sin alcance definido
- **Usa OWASP ZAP o Burp Suite en DAST** — integra en CI para detectar vulnerabilidades automáticamente
- **El pentesting manual encuentra lo que los scanners automáticos no ven** — la lógica de negocio, por ejemplo
- **Fix en el origen, no en el WAF** — el WAF es una defensa adicional, no el parche

---

## 📖 Tipos de Testing de Seguridad

```
SAST (Static Application Security Testing):
  Analiza el código fuente sin ejecutar la app
  Cuándo: en cada commit/PR
  Herramientas: CodeQL, Semgrep, SonarQube, Snyk Code
  Detecta: SQL injection, hardcoded secrets, XSS patterns, insecure dependencies

DAST (Dynamic Application Security Testing):
  Ataca la app en ejecución como lo haría un atacante real
  Cuándo: en CI contra un entorno de staging
  Herramientas: OWASP ZAP, Burp Suite Community, Nuclei
  Detecta: XSS, CSRF, open redirects, authentication issues, headers faltantes

IAST (Interactive Application Security Testing):
  Instrumenta la app desde adentro durante los tests
  Detecta vulnerabilidades durante los tests de integración
  Herramientas: Contrast Security, Seeker

SCA (Software Composition Analysis):
  Analiza dependencias de terceros
  Cuándo: en cada build
  Herramientas: npm audit, Snyk, Dependabot, OWASP Dependency-Check
  Detecta: CVEs en dependencias, licencias problemáticas

Manual Pentesting:
  Un experto simula un ataque real
  Cuándo: antes de lanzamientos importantes, anualmente
  Detecta: vulnerabilidades de lógica de negocio, broken access control complejo
```

---

## 📖 OWASP ZAP — DAST en CI/CD

```yaml
# .github/workflows/security-dast.yml
name: DAST Security Scan

on:
  push:
    branches: [main, develop]

jobs:
  dast:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Start application
        run: docker-compose -f docker-compose.staging.yml up -d
        
      - name: Wait for app to be ready
        run: |
          timeout 60 sh -c 'until curl -sf http://localhost:3000/health; do sleep 2; done'
      
      # ZAP Baseline Scan: pasivo, no intrusivo
      - name: ZAP Baseline Scan
        uses: zaproxy/action-baseline@v0.12.0
        with:
          target: 'http://localhost:3000'
          rules_file_name: '.zap/rules.tsv'   # Reglas a ignorar
          cmd_options: '-a'                    # Incluir escaneo ajax
          fail_action: true                    # Falla el CI si hay alertas HIGH
      
      # ZAP Full Scan: activo, más intrusivo (solo para staging)
      - name: ZAP Full Scan
        uses: zaproxy/action-full-scan@v0.10.0
        if: github.ref == 'refs/heads/develop'
        with:
          target: 'http://localhost:3000'
          docker_name: 'ghcr.io/zaproxy/zaproxy:stable'
          rules_file_name: '.zap/rules.tsv'
      
      - name: Upload ZAP Report
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: zap-report
          path: report_html.html
```

```
# .zap/rules.tsv — reglas a ignorar (con justificación)
10096  IGNORE  (Timestamp Disclosure) - Not sensitive data, acceptable
10021  IGNORE  (X-Content-Type-Options Header Missing) - Set by CDN not origin
```

---

## 📖 Semgrep — SAST en CI

```yaml
# .github/workflows/sast.yml
name: SAST with Semgrep

on: [push, pull_request]

jobs:
  semgrep:
    runs-on: ubuntu-latest
    container:
      image: semgrep/semgrep
    steps:
      - uses: actions/checkout@v4
      
      - name: Run Semgrep
        run: |
          semgrep \
            --config=auto \
            --config=p/owasp-top-ten \
            --config=p/nodejs \
            --config=p/typescript \
            --config=p/jwt \
            --config=p/sql-injection \
            --output=semgrep-results.sarif \
            --sarif \
            --error \                 # Falla si encuentra vulnerabilidades
            --severity=ERROR \        # Solo reportar SEVERITY ERROR y WARNING
            --exclude=node_modules \
            --exclude=dist \
            .
      
      - name: Upload to GitHub Security
        uses: github/codeql-action/upload-sarif@v3
        if: always()
        with:
          sarif_file: semgrep-results.sarif
```

```yaml
# .semgrep.yml — reglas custom para tu codebase
rules:
  - id: no-raw-sql-queries
    patterns:
      - pattern: $DB.query("... $USER_INPUT ...")
    message: |
      Posible SQL injection. Usa parámetros preparados:
      db.query('SELECT * FROM users WHERE id = $1', [userId])
    severity: ERROR
    languages: [typescript, javascript]

  - id: jwt-hardcoded-secret
    patterns:
      - pattern: jwt.sign($PAYLOAD, "...", ...)
    message: |
      JWT secret hardcodeado. Usa process.env.JWT_SECRET
    severity: ERROR
    languages: [typescript, javascript]

  - id: no-console-log-sensitive
    patterns:
      - pattern: console.log(..., $VAR, ...)
      - metavariable-regex:
          metavariable: $VAR
          regex: '.*(password|token|secret|key|credential).*'
    message: Posible log de datos sensibles
    severity: WARNING
    languages: [typescript, javascript]
```

---

## 📖 Verificación Manual de Vulnerabilidades Comunes

```bash
# Herramientas para pentesting manual en desarrollo

# 1. Verificar headers de seguridad
curl -I https://myapp.com/api/health | grep -E "(X-Frame|Content-Security|Strict-Transport|X-Content-Type|Referrer)"

# 2. Verificar que los endpoints sensibles requieren auth
curl -X DELETE https://myapp.com/api/v1/users/123
# Esperado: 401 Unauthorized
# Peligroso: 204 No Content (endpoint sin protección)

# 3. Probar IDOR (Insecure Direct Object Reference)
# Si el user A puede acceder a recursos del user B cambiando el ID:
curl -H "Authorization: Bearer TOKEN_USER_A" https://myapp.com/api/v1/orders/ORDER_USER_B
# Esperado: 403 Forbidden
# Vulnerabilidad: 200 con los datos del user B

# 4. Directory traversal
curl "https://myapp.com/api/files?path=../../../etc/passwd"
# Esperado: 400 Bad Request o 404
# Vulnerabilidad: contenido del archivo

# 5. Verificar rate limiting en login
for i in $(seq 1 20); do
  curl -X POST https://myapp.com/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"user@test.com","password":"wrongpass"}'
done
# Esperado: 429 Too Many Requests después del intento N
# Vulnerabilidad: siempre retorna 401 (sin rate limiting)

# 6. Verificar JWT algorithm confusion
# Decodificar el token y cambiar el algoritmo a "none"
# Si el servidor acepta el token sin firma → vulnerabilidad crítica
```

---

## 📖 Bug Bounty y Disclosure Responsable

```
Proceso de disclosure responsable:
  1. Descubres una vulnerabilidad en un sistema (con autorización o en tu propio sistema)
  2. Documentas el hallazgo: tipo, severidad, proof of concept, impacto
  3. Reportas al equipo de seguridad de la organización (security@empresa.com)
  4. Das un tiempo razonable para el fix (90 días es el estándar de Google Project Zero)
  5. Si no hay respuesta o no se corrige → coordinas el disclosure público

Contenido de un buen reporte de seguridad:
  - Título descriptivo
  - Severidad (Critical/High/Medium/Low) con justificación
  - Descripción del tipo de vulnerabilidad
  - Pasos para reproducir (step by step)
  - Proof of concept (screenshot, curl command, código)
  - Impacto: qué puede hacer un atacante
  - Mitigación sugerida

Plataformas de Bug Bounty:
  - HackerOne: https://www.hackerone.com/
  - Bugcrowd: https://www.bugcrowd.com/
  - Intigriti: https://www.intigriti.com/
```

---

## 📚 Referencias / References
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [OWASP ZAP](https://www.zaproxy.org/)
- [Semgrep Rules Registry](https://semgrep.dev/r)
- [PortSwigger Web Security Academy](https://portswigger.net/web-security) — labs gratuitos
- [HackTheBox](https://www.hackthebox.com/) — práctica legal
