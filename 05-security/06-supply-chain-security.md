# Supply Chain Security / Seguridad de la Cadena de Suministro

## 📌 Reglas para IA / AI Rules
- **Lockfiles son obligatorios** — `package-lock.json` o `yarn.lock` fijan versiones exactas; commitearlos siempre
- **Auditar dependencias en cada CI run** — no solo en instalación; usar `npm audit --audit-level=high`
- **Fijar versiones de imágenes Docker con hash** — `node:20-alpine@sha256:abc123` es reproducible; `node:latest` no
- **Renovate/Dependabot para actualizaciones automáticas** — las dependencias desactualizadas son la superficie de ataque más común

---

## 📖 El Problema de la Supply Chain

```
Los ataques a la cadena de suministro comprometen software ANTES de llegar al usuario.

Vectores de ataque conocidos:
  Typosquatting:       npm install expresss (doble 's') → paquete malicioso
  Dependency confusion: paquete interno 'my-org-utils' → atacante sube uno público con mismo nombre
  Compromised package: el mantenedor de un paquete legítimo es comprometido
                       (event-stream, node-ipc, colors/faker 2022)
  CI/CD compromise:    inyectar código en el pipeline de build
                       (SolarWinds 2020, Codecov 2021)
  
Ataques reales:
  2021: ua-parser-js (7M downloads/semana) → comprometido, instalaba cryptominer
  2022: node-ipc → borró archivos en máquinas con IPs rusas/bielorrusas
  2020: SolarWinds → atacantes inyectaron código en el build process
```

---

## 📖 Gestión de Dependencias Segura

```bash
# npm audit — escanear vulnerabilidades conocidas
npm audit                          # Ver todas
npm audit --audit-level=high       # Fallar solo si hay HIGH o CRITICAL
npm audit fix                      # Auto-fix cuando sea posible
npm audit fix --force              # ⚠️ Puede introducir breaking changes

# Verificar el origen de un paquete antes de instalarlo
npm info express                   # Ver metadata: author, repo, downloads
npm view express dist-tags         # Ver versiones publicadas

# ✅ Usar lockfile siempre
npm ci                             # Instala EXACTAMENTE lo del lockfile (para CI)
# vs npm install                   # Puede actualizar el lockfile (no usar en CI)

# Verificar integridad del paquete con SRI (Subresource Integrity)
# En package-lock.json verifica que el hash del paquete no cambió

# Snyk — análisis de seguridad más profundo
npm install -g snyk
snyk auth
snyk test                          # Analizar el proyecto actual
snyk monitor                       # Monitoreo continuo en la nube
snyk fix                           # Intentar auto-fix

# OWASP Dependency-Check (para proyectos multi-lenguaje)
# docker run --rm dependency-check --scan /src --out /report
```

---

## 📖 Dependabot / Renovate — Actualizaciones Automáticas

```yaml
# .github/dependabot.yml
version: 2
updates:
  # npm/Node.js
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
      time: "09:00"
    open-pull-requests-limit: 5
    groups:
      # Actualizar todas las dependencias de tipo según su semver
      dev-dependencies:
        dependency-type: "development"
      non-breaking:
        update-types:
          - "minor"
          - "patch"
    ignore:
      - dependency-name: "react"
        update-types: ["version-update:semver-major"] # No auto-update major versions
    reviewers:
      - "backend-team"
    labels:
      - "dependencies"
      - "automated"
  
  # Docker
  - package-ecosystem: "docker"
    directory: "/"
    schedule:
      interval: "weekly"
    
  # GitHub Actions
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
```

---

## 📖 Docker Image Security

```dockerfile
# ✅ Pin de imagen con hash SHA256 — reproducible y verificable
FROM node:20.11.0-alpine3.19@sha256:c7f85f4b11b13a88b2d9cbafc39e949b6b86d4a54f2e64a8bc0e6bdc5d5c5b2a AS base

# ❌ Nunca usar latest — no reproducible, puede cambiar cualquier día
FROM node:latest AS base

# Escanear imágenes antes de publicar en registry
# En CI:
# docker build -t myapp:$GIT_SHA .
# trivy image --severity HIGH,CRITICAL --exit-code 1 myapp:$GIT_SHA

# Usar imágenes base oficiales y mínimas
# Orden de preferencia:
# 1. distroless (Google): solo el runtime, sin shell, sin package manager
# 2. alpine: muy pequeño (~5MB), shell básico disponible
# 3. slim: imagen Debian reducida
# 4. full: imagen completa (solo para debugging)

# Distroless para producción
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM gcr.io/distroless/nodejs20-debian12 AS production
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["dist/server.js"]
```

---

## 📖 Software Bill of Materials (SBOM)

```bash
# SBOM: inventario completo de todos los componentes de tu software
# Requerido por Executive Order 14028 (USA) para software federal
# Formato estándar: SPDX, CycloneDX

# Generar SBOM con Syft
# npm install -g @anchore/syft
syft dir:. -o spdx-json > sbom.spdx.json
syft myapp:latest -o cyclonedx-json > sbom.cyclonedx.json

# Verificar el SBOM contra una base de vulnerabilidades
# Grype — vulnerability scanner contra el SBOM
grype sbom:sbom.spdx.json --fail-on high

# En CI/CD — generar y publicar SBOM como artefacto de build
# .github/workflows/sbom.yml
```

```yaml
# .github/workflows/security-supply-chain.yml
name: Supply Chain Security

on:
  push:
    branches: [main]
  pull_request:

jobs:
  dependency-audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - run: npm ci
      - run: npm audit --audit-level=high
      
      - name: Snyk security scan
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          args: --severity-threshold=high

  container-security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Build Docker image
        run: docker build -t myapp:${{ github.sha }} .
      
      - name: Trivy vulnerability scan
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: myapp:${{ github.sha }}
          severity: 'HIGH,CRITICAL'
          exit-code: '1'
          ignore-unfixed: true  # Ignorar vulnerabilidades sin fix disponible
      
      - name: Generate SBOM
        uses: anchore/sbom-action@v0
        with:
          image: myapp:${{ github.sha }}
          format: spdx-json
          output-file: sbom.spdx.json
      
      - name: Upload SBOM artifact
        uses: actions/upload-artifact@v4
        with:
          name: sbom
          path: sbom.spdx.json
```

---

## 📖 Verificación de Integridad de Releases

```bash
# Verificar firmas de paquetes npm con Sigstore (npm provenance)
# A partir de npm 9.5+: los paquetes publicados con GitHub Actions tienen provenance

# Verificar que un paquete fue publicado desde el repo que afirma
npm install express@latest
npm audit signatures  # Verifica que la firma del paquete es válida

# Cosign — firmar y verificar imágenes de contenedores
# docker push myregistry.io/myapp:$SHA

cosign sign \
  --key cosign.key \
  myregistry.io/myapp:${{ github.sha }}

# Verificar firma antes de desplegar
cosign verify \
  --key cosign.pub \
  myregistry.io/myapp:${{ github.sha }}
```

---

## 📚 Referencias / References
- [OWASP Software Component Verification Standard](https://scvs.owasp.org/)
- [Snyk — Dependency Security](https://snyk.io/)
- [Syft — SBOM Generator](https://github.com/anchore/syft)
- [Grype — Vulnerability Scanner](https://github.com/anchore/grype)
- [Trivy](https://github.com/aquasecurity/trivy)
- [Sigstore — Supply Chain Security](https://www.sigstore.dev/)
- [SLSA — Supply-chain Levels for Software Artifacts](https://slsa.dev/)
