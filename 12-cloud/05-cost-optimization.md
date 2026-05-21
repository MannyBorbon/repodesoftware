# Cloud Cost Optimization / Optimización de Costos en la Nube

## 📌 Reglas para IA / AI Rules
- **Tagging obligatorio desde el día 1** — sin tags no puedes atribuir costos a servicios o equipos
- **Budget alerts antes de que el gasto ocurra** — no descubras el costo a fin de mes
- **Rightsizing primero, reserved instances después** — primero asegúrate de usar el tamaño correcto, luego compromete
- **Data transfer es el costo oculto más común** — leer entre AZs y regiones tiene costo

---

## 📖 Herramientas de Visibilidad

```bash
# AWS Cost Explorer — análisis histórico y forecasting
# Acceso: Billing → Cost Explorer → Enable

# Filters útiles para Cost Explorer:
# - Service: EC2, RDS, Lambda, S3, Data Transfer
# - Tag: Environment=production vs staging
# - Linked Account: por equipo si usas AWS Organizations
# - Region: identifica gasto inesperado en regiones no autorizadas

# AWS Budgets — alertas proactivas
# Configurar:
# 1. Budget mensual total (alerta al 80% y al 100%)
# 2. Budget por servicio (EC2, RDS)
# 3. Budget por tag (Environment=production)

# Infracost — estimación de costos en Terraform antes de aplicar
npm install -g infracost
infracost configure set api_key $INFRACOST_API_KEY

# Ver costo del plan actual
infracost breakdown --path .

# Comparar con el plan anterior (en PR review)
infracost diff --path . --sync-usage-file

# Output en CI:
# Monthly cost: $247.00 (+$45.20 vs main)
# ┌─────────────────────────────────────┬──────────┬────────────────┐
# │ Resource                            │ Quantity │ Monthly Cost   │
# ├─────────────────────────────────────┼──────────┼────────────────┤
# │ aws_instance.web (t3.large)         │ 1        │ $60.07         │
# │ aws_db_instance.main (db.t3.medium) │ 1        │ $48.18         │
```

---

## 📖 Estrategias de Reducción de Costos

### EC2 y Compute
```
On-Demand:    Precio completo. Para workloads impredecibles, corto plazo.
Reserved:     1-3 años de commitment. Hasta 72% de descuento.
              → Para instancias base que siempre están corriendo
Spot:         Capacidad sobrante de AWS. Hasta 90% de descuento.
              → Para workloads fault-tolerant: batch processing, ML training
Savings Plans: Compromiso de $ por hora (flexible entre instancias). 66% de descuento.
              → Más flexible que Reserved, aplica a EC2 + Fargate + Lambda

Estrategia híbrida recomendada:
  Base load (70%): Reserved Instances o Savings Plans
  Variable load (20%): On-Demand
  Burst/batch (10%): Spot

Rightsizing:
  EC2: usar AWS Compute Optimizer → recomendaciones de instance type
  RDS: monitorear CPU y RAM → muchas instancias tienen < 10% uso
  
  Herramienta: aws compute-optimizer get-ec2-instance-recommendations
```

### Lambda
```python
# Lambda costo = invocaciones + GB-segundos de memoria × tiempo de ejecución
# 
# Optimizaciones:
# 1. Memory tuning: más memoria = más CPU = puede ser más rápido y más barato
#    Herramienta: Lambda Power Tuning (encuentra el sweet spot precio/rendimiento)
#
# 2. Evitar llamadas en loops
#    ❌ for item in items: await s3.getObject(key)  # 100 invocaciones separadas
#    ✅ await s3.getObjects([key1, key2, ...])       # batch request

# 3. Reutilizar conexiones entre invocaciones (fuera del handler)
db_pool = None  # inicializado una vez, reutilizado

def handler(event, context):
    global db_pool
    if not db_pool:
        db_pool = create_pool(DATABASE_URL)  # solo en cold start
    # reutiliza el pool en invocaciones calientes
```

### RDS y Base de Datos
```sql
-- Identificar instancias de RDS sobredimensionadas
SELECT
    DBInstanceIdentifier,
    DBInstanceClass,
    AllocatedStorage,
    -- Ver en CloudWatch: CPUUtilization, FreeableMemory
    -- Si CPU promedio < 10% y memoria libre > 50% → considerar downsizing
FROM information_schema.tables WHERE 1=0;  -- placeholder

-- Aurora Serverless v2: escala automáticamente entre 0.5 y N ACUs
-- Para workloads con tráfico irregular
-- Costo: pagas solo por los ACUs usados

-- RDS Proxy: reduce costo de conexiones (especialmente para Lambda)
-- Sin Proxy: cada Lambda invocation puede abrir una conexión nueva
-- Con Proxy: connection pooling → menos conexiones activas → instancia más pequeña
```

### S3
```bash
# S3 Intelligent-Tiering: mueve automáticamente objetos entre tiers de costo
# Standard → Standard-IA (32 días sin acceso) → Glacier (90 días) → Glacier Deep Archive (180 días)

aws s3api put-bucket-lifecycle-configuration \
  --bucket myapp-uploads \
  --lifecycle-configuration '{
    "Rules": [{
      "ID": "intelligent-tiering",
      "Status": "Enabled",
      "Transitions": [
        {"Days": 30, "StorageClass": "STANDARD_IA"},
        {"Days": 90, "StorageClass": "GLACIER"},
        {"Days": 365, "StorageClass": "DEEP_ARCHIVE"}
      ],
      "Expiration": {"Days": 2555},
      "Filter": {"Prefix": "logs/"}
    }]
  }'

# Eliminar versiones antiguas (si tienes versioning habilitado)
# Las versiones antiguas acumulan costo
aws s3api put-bucket-lifecycle-configuration \
  --bucket myapp-data \
  --lifecycle-configuration '{
    "Rules": [{
      "ID": "delete-old-versions",
      "Status": "Enabled",
      "NoncurrentVersionExpiration": {"NoncurrentDays": 90},
      "Filter": {"Prefix": ""}
    }]
  }'
```

---

## 📖 Data Transfer — El Costo Oculto

```
Reglas de data transfer en AWS:

GRATIS:
  → Internet a AWS (inbound)
  → Dentro de la misma AZ (mismo AZ)
  → A CloudFront desde S3 en la misma región
  → Entre servicios en la misma región si se usan VPC endpoints

COSTO:
  → AWS a Internet (outbound): $0.09/GB en us-east-1 (varía por región)
  → Entre AZs: $0.01/GB (en cada dirección)
  → Entre regiones: $0.02-$0.09/GB
  → NAT Gateway: $0.045/GB procesado (más el costo por hora)

Estrategias para reducir data transfer:
  1. VPC Endpoints: accede a S3, DynamoDB, etc. sin pasar por internet
     Costo: gratis para Gateway endpoints (S3, DynamoDB)
  
  2. Comprimir respuestas: gzip reduce ~70% el bandwidth
  
  3. Usar Transfer Acceleration solo cuando sea necesario
  
  4. CloudFront reduce costos de outbound: CloudFront → S3 es gratis
     Vs. Cliente → S3 directamente: $0.09/GB

  5. Consolidar AZs para servicios que se comunican mucho
     (balance entre disponibilidad y costo)
```

---

## 📖 Tagging Strategy

```hcl
# Terraform: tags obligatorios en todos los recursos
locals {
  mandatory_tags = {
    Environment = var.environment         # production, staging, development
    Service     = var.service_name        # orders-api, payment-service
    Team        = var.team_name           # backend, frontend, data
    CostCenter  = var.cost_center         # eng-001, product-002
    ManagedBy   = "terraform"
    Repository  = var.repository_url
  }
}

resource "aws_instance" "app" {
  # ...
  tags = merge(local.mandatory_tags, {
    Name = "${var.environment}-${var.service_name}-app"
  })
}

# Enforcer en AWS Organizations (SCP)
# Bloquear creación de recursos sin tags obligatorios
{
  "Effect": "Deny",
  "Action": "ec2:RunInstances",
  "Resource": "arn:aws:ec2:*:*:instance/*",
  "Condition": {
    "Null": {
      "aws:RequestTag/Environment": "true"
    }
  }
}
```

---

## 📚 Referencias / References
- [AWS Cost Optimization Hub](https://aws.amazon.com/aws-cost-management/aws-cost-optimization/)
- [Infracost — Terraform Cost Estimation](https://www.infracost.io/)
- [AWS Compute Optimizer](https://aws.amazon.com/compute-optimizer/)
- [Lambda Power Tuning](https://github.com/alexcasalboni/aws-lambda-power-tuning)
- [CloudHealth by VMware](https://www.cloudhealthtech.com/)
