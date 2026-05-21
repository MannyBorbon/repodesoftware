# Infrastructure as Code / Infraestructura como Código

## 📌 Reglas para IA / AI Rules
- **Toda la infraestructura en código** — nunca cambios manuales en producción
- **State de Terraform en backend remoto** — nunca en archivos locales en producción
- **Secretos nunca en `.tf` files** — usa variables de entorno o HashiCorp Vault
- **`terraform plan` siempre antes de `apply`** — revisa el plan antes de ejecutar

---

## 📖 Terraform — Estructura y Patrones

```hcl
# Estructura de directorios recomendada
# infra/
# ├── environments/
# │   ├── staging/
# │   │   ├── main.tf
# │   │   ├── variables.tf
# │   │   └── terraform.tfvars
# │   └── production/
# │       ├── main.tf
# │       └── terraform.tfvars
# └── modules/
#     ├── web-app/
#     │   ├── main.tf
#     │   ├── variables.tf
#     │   └── outputs.tf
#     └── database/
#         ├── main.tf
#         ├── variables.tf
#         └── outputs.tf

# infra/environments/production/main.tf
terraform {
  required_version = ">= 1.6"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # ✅ Backend remoto — estado compartido y con locking
  backend "s3" {
    bucket         = "myapp-terraform-state"
    key            = "production/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "terraform-state-lock"
  }
}

provider "aws" {
  region = var.aws_region
  default_tags {
    tags = {
      Project     = "myapp"
      Environment = "production"
      ManagedBy   = "terraform"
    }
  }
}

# Usar módulo interno
module "web_app" {
  source = "../../modules/web-app"

  app_name      = "myapp"
  environment   = "production"
  instance_type = "t3.medium"
  min_capacity  = 2
  max_capacity  = 10

  database_url = var.database_url  # ← viene de variable, no hardcodeado
}

module "database" {
  source = "../../modules/database"

  engine         = "postgres"
  engine_version = "16.2"
  instance_class = "db.t3.medium"
  multi_az       = true   # Alta disponibilidad en producción
  storage_gb     = 100
  backup_days    = 7
}
```

```hcl
# ✅ Variables con validación y descripción
variable "environment" {
  type        = string
  description = "Deployment environment (staging or production)"
  validation {
    condition     = contains(["staging", "production"], var.environment)
    error_message = "Environment must be 'staging' or 'production'."
  }
}

variable "min_capacity" {
  type        = number
  description = "Minimum number of running instances"
  default     = 1
  validation {
    condition     = var.min_capacity >= 1
    error_message = "min_capacity must be at least 1."
  }
}

# ✅ Outputs para usar en otros módulos
output "load_balancer_dns" {
  value       = aws_lb.main.dns_name
  description = "DNS name of the load balancer"
}

output "database_endpoint" {
  value       = aws_db_instance.main.endpoint
  description = "Database connection endpoint"
  sensitive   = true  # no se muestra en logs de CI
}
```

---

## 📖 Kubernetes — Manifiestos Esenciales

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
  namespace: production
  labels:
    app: orders-api
    version: "1.2.3"
spec:
  replicas: 3
  selector:
    matchLabels:
      app: orders-api
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 1    # máximo 1 pod no disponible durante deploy
      maxSurge: 1          # crea hasta 1 pod extra durante deploy
  template:
    metadata:
      labels:
        app: orders-api
    spec:
      # ✅ Seguridad: no root
      securityContext:
        runAsNonRoot: true
        runAsUser: 1001
        fsGroup: 1001

      containers:
        - name: orders-api
          image: ghcr.io/myorg/orders-api:1.2.3  # tag específico, nunca :latest
          ports:
            - containerPort: 3000
          
          # ✅ Recursos definidos siempre
          resources:
            requests:
              memory: "256Mi"
              cpu: "100m"
            limits:
              memory: "512Mi"
              cpu: "500m"
          
          # ✅ Variables desde secrets, no hardcodeadas
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: orders-api-secrets
                  key: database-url
            - name: NODE_ENV
              value: "production"
          
          # ✅ Health checks
          livenessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 10
            periodSeconds: 30
            failureThreshold: 3
          
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 3000
            initialDelaySeconds: 5
            periodSeconds: 10
            failureThreshold: 3

---
# service.yaml
apiVersion: v1
kind: Service
metadata:
  name: orders-api
  namespace: production
spec:
  selector:
    app: orders-api
  ports:
    - port: 80
      targetPort: 3000
  type: ClusterIP

---
# hpa.yaml — Horizontal Pod Autoscaler
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: orders-api
  namespace: production
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: orders-api
  minReplicas: 2
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
```

---

## 📖 Twelve-Factor App

```
I.   Codebase:          Un codebase en control de versiones, múltiples deploys
II.  Dependencies:      Declara y aísla dependencias explícitamente (package.json, requirements.txt)
III. Config:            La config en variables de entorno, no en el código
IV.  Backing services:  Trata DB, colas, caché como servicios adjuntos (configurables)
V.   Build/run:         Separa estrictamente las etapas de build, release y run
VI.  Processes:         Ejecuta la app como uno o más procesos sin estado
VII. Port binding:      Expón servicios via port binding (no en web server externo hardcodeado)
VIII.Concurrency:       Escala mediante el modelo de proceso
IX.  Disposability:     Maximiza la robustez con arranque rápido y apagado limpio
X.   Dev/prod parity:   Mantén dev, staging y producción tan similares como sea posible
XI.  Logs:              Trata los logs como flujos de eventos (stdout/stderr)
XII. Admin processes:   Ejecuta tareas de admin como procesos one-off
```

---

## 📚 Referencias / References
- [Terraform Documentation](https://developer.hashicorp.com/terraform/docs)
- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [The Twelve-Factor App](https://12factor.net/)
- [AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/)
