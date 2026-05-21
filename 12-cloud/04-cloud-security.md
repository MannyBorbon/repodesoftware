# Cloud Security / Seguridad en la Nube

## 📌 Reglas para IA / AI Rules
- **Zero Trust** — nunca asumas que algo dentro de la VPC es confiable; autentica y autoriza todo
- **Secrets Manager > variables de entorno** para secretos en producción — las env vars aparecen en logs y en el panel de ECS/Lambda
- **CloudTrail activo siempre** — sin audit log no hay forensics si hay un incidente
- **Vulnerability scanning en imágenes Docker antes de deploy** — trivy, ECR scanning, snyk

---

## 📖 IAM — Mejores Prácticas

```
Principios fundamentales:

1. Least Privilege:
   Empieza con zero permissions y agrega solo lo necesario.
   Revisa y elimina permisos no utilizados cada 90 días (Access Analyzer).

2. No root credentials:
   La cuenta root solo para billing y casos extremos.
   MFA obligatorio en root.

3. Roles sobre usuarios para servicios:
   EC2 instance role, Lambda execution role, ECS task role.
   Nunca pasar access keys a una instancia.

4. Permission Boundaries:
   Limita el máximo de permisos que un rol puede tener,
   incluso si una política le otorga más.

5. Service Control Policies (SCPs) en AWS Organizations:
   Guardrails a nivel de cuenta que no pueden sobrescribirse.
   Ejemplo: "ninguna cuenta puede deshabilitar CloudTrail"
```

```json
// SCP ejemplo: bloquear regiones no autorizadas
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyNonApprovedRegions",
      "Effect": "Deny",
      "NotAction": [
        "cloudfront:*",
        "iam:*",
        "route53:*",
        "support:*"
      ],
      "Resource": "*",
      "Condition": {
        "StringNotEquals": {
          "aws:RequestedRegion": ["us-east-1", "eu-west-1"]
        }
      }
    }
  ]
}
```

---

## 📖 Secrets Management

```typescript
import { SecretsManagerClient, GetSecretValueCommand } from "@aws-sdk/client-secrets-manager";
import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";

const secretsClient = new SecretsManagerClient({ region: process.env.AWS_REGION });
const ssmClient = new SSMClient({ region: process.env.AWS_REGION });

// Cargar secreto una vez al startup (cachear en memoria)
let cachedSecrets: AppSecrets | null = null;

async function getSecrets(): Promise<AppSecrets> {
  if (cachedSecrets) return cachedSecrets;
  
  const response = await secretsClient.send(new GetSecretValueCommand({
    SecretId: `myapp/${process.env.ENVIRONMENT}/secrets`
  }));
  
  cachedSecrets = JSON.parse(response.SecretString!);
  
  // Rotar caché cada 5 minutos para picks rotaciones de secretos
  setTimeout(() => { cachedSecrets = null; }, 5 * 60 * 1000);
  
  return cachedSecrets;
}

// Secreto individual (para configs frecuentemente actualizadas)
async function getParameter(name: string, withDecryption = true): Promise<string> {
  const response = await ssmClient.send(new GetParameterCommand({
    Name: `/myapp/${process.env.ENVIRONMENT}/${name}`,
    WithDecryption: withDecryption
  }));
  return response.Parameter!.Value!;
}

// Uso
const secrets = await getSecrets();
const dbConnection = new Pool({ connectionString: secrets.databaseUrl });
```

---

## 📖 VPC — Arquitectura Segura

```
Diseño de subnets:

  VPC CIDR: 10.0.0.0/16

  Public Subnets (Internet Gateway):     10.0.0.0/20, 10.0.16.0/20
    → Load Balancers, NAT Gateways
    → NUNCA instancias de BD o app servers

  Private Subnets (NAT Gateway):         10.0.32.0/20, 10.0.48.0/20
    → EC2 / ECS app servers
    → Lambda en VPC
    → Acceso a internet via NAT Gateway

  Isolated Subnets (sin route a internet): 10.0.64.0/20, 10.0.80.0/20
    → RDS, ElastiCache
    → Solo accesibles desde las private subnets

Security Groups (stateful):
  ALB:
    Inbound: 80 (HTTP) y 443 (HTTPS) desde 0.0.0.0/0
    Outbound: al puerto de la app (e.g. 3000) al SG de ECS

  ECS Tasks:
    Inbound: port 3000 SOLO desde el SG del ALB
    Outbound: al SG de RDS (5432), SG de Redis (6379), HTTPS a internet (443)

  RDS:
    Inbound: port 5432 SOLO desde el SG de ECS
    Outbound: ninguno necesario

Network ACLs (stateless, para defensa en profundidad):
  Default: allow all (Security Groups son suficientes para la mayoría)
  Para isolated subnets: denegar todo excepto el tráfico esperado
```

---

## 📖 WAF (Web Application Firewall)

```hcl
resource "aws_wafv2_web_acl" "main" {
  name  = "myapp-waf"
  scope = "CLOUDFRONT"   # o "REGIONAL" para ALB

  default_action { allow {} }

  # Reglas gestionadas por AWS (rate de actualización continua)
  rule {
    name     = "AWSManagedRulesCommonRuleSet"
    priority = 1
    override_action { none {} }
    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesCommonRuleSet"
        vendor_name = "AWS"
      }
    }
    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "CommonRuleSet"
      sampled_requests_enabled   = true
    }
  }

  # Rate limiting por IP (anti-DDoS básico)
  rule {
    name     = "RateLimitRule"
    priority = 2
    action { block {} }
    statement {
      rate_based_statement {
        limit              = 2000  # requests por 5 minutos por IP
        aggregate_key_type = "IP"
      }
    }
    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "RateLimit"
      sampled_requests_enabled   = true
    }
  }

  # Bloquear SQL injection y XSS
  rule {
    name     = "AWSManagedRulesSQLiRuleSet"
    priority = 3
    override_action { none {} }
    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesSQLiRuleSet"
        vendor_name = "AWS"
      }
    }
    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "SQLiRuleSet"
      sampled_requests_enabled   = true
    }
  }
}
```

---

## 📖 Vulnerability Scanning en Pipeline CI/CD

```yaml
# .github/workflows/security.yml
name: Security Scan

on: [push, pull_request]

jobs:
  container-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Build Docker image
        run: docker build -t myapp:${{ github.sha }} .

      # Trivy: escaneo de vulnerabilidades en imágenes
      - name: Trivy container scan
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: 'myapp:${{ github.sha }}'
          format: 'sarif'
          output: 'trivy-results.sarif'
          severity: 'CRITICAL,HIGH'
          exit-code: '1'  # Falla el pipeline si hay CRITICAL o HIGH

      - name: Upload to GitHub Security
        uses: github/codeql-action/upload-sarif@v3
        with:
          sarif_file: 'trivy-results.sarif'

  dependency-audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm audit --audit-level=high

  sast:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: CodeQL Analysis
        uses: github/codeql-action/init@v3
        with:
          languages: javascript, typescript
      - uses: github/codeql-action/analyze@v3
```

---

## 📚 Referencias / References
- [AWS Security Best Practices](https://docs.aws.amazon.com/security/)
- [CIS AWS Foundations Benchmark](https://www.cisecurity.org/benchmark/amazon_web_services)
- [AWS Secrets Manager](https://docs.aws.amazon.com/secretsmanager/)
- [Trivy — Container Scanner](https://github.com/aquasecurity/trivy)
- [AWS WAF Documentation](https://docs.aws.amazon.com/waf/)
