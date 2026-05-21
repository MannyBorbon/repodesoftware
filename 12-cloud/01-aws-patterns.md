# AWS — Key Services & Patterns

## 📌 Reglas para IA / AI Rules
- **IAM Least Privilege siempre** — ningún rol con `*:*` en producción jamás
- **Never hardcodees AWS credentials** — usa IAM roles para servicios, secrets manager para apps
- **Usa multi-AZ para producción** — una AZ puede fallar; el sistema debe sobrevivir
- **Tagging obligatorio desde el día 1** — `Environment`, `Service`, `Team`, `CostCenter` en todo recurso

---

## 📖 Servicios Core y Cuándo Usarlos

```
Compute:
  EC2:         VMs. Para workloads con estado, GPU, configuración específica
  ECS Fargate: Containers sin gestionar servidores. Recomendado para microservicios
  EKS:         Kubernetes gestionado. Para plataformas de alto volumen
  Lambda:      Serverless functions. Para eventos, APIs ligeras, cron jobs

Storage:
  S3:          Object storage. Imágenes, videos, backups, static assets, data lake
  EBS:         Block storage para EC2. Bases de datos, filesystems
  EFS:         Shared filesystem. Para múltiples instancias EC2
  S3 Glacier:  Archivado económico. Para datos que raramente se acceden

Database:
  RDS:         PostgreSQL/MySQL gestionado. Multi-AZ, automated backups
  Aurora:      PostgreSQL/MySQL compatible pero más rápido y escalable
  DynamoDB:    NoSQL key-value + document. Para latencia < 10ms y escala masiva
  ElastiCache: Redis/Memcached gestionado

Networking:
  VPC:         Red privada virtual. Todo debe estar dentro de una VPC
  ALB:         Application Load Balancer. HTTP/HTTPS routing, SSL termination
  CloudFront:  CDN global. Para assets estáticos y APIs

Messaging:
  SQS:         Cola de mensajes (at-least-once delivery). Desacopla servicios
  SNS:         Pub/sub. Fan-out a múltiples suscriptores
  EventBridge: Event bus. Routing de eventos entre servicios AWS y externos
  Kinesis:     Streaming de datos. Para logs, métricas, IoT (alta throughput)

Monitoring:
  CloudWatch:  Métricas, logs, alarmas. El sistema de observabilidad nativo
  X-Ray:       Distributed tracing. Para debuggear microservicios
  CloudTrail:  Audit log de todas las llamadas a la API de AWS
```

---

## 📖 IAM — Gestión de Identidades

```json
// ✅ Política con mínimo privilegio — solo S3 en un bucket específico
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadWriteSpecificBucket",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::myapp-uploads-prod",
        "arn:aws:s3:::myapp-uploads-prod/*"
      ],
      "Condition": {
        "StringEquals": {
          "s3:prefix": ["uploads/", "processed/"]
        }
      }
    }
  ]
}

// ❌ Nunca esto:
{
  "Effect": "Allow",
  "Action": "*",
  "Resource": "*"
}

// Role para una Lambda function (acceso a S3 + SQS + CloudWatch)
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::myapp-*/*"
    },
    {
      "Effect": "Allow",
      "Action": ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"],
      "Resource": "arn:aws:sqs:us-east-1:123456789:myapp-*"
    },
    {
      "Effect": "Allow",
      "Action": ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"],
      "Resource": "arn:aws:logs:*:*:*"
    }
  ]
}
```

---

## 📖 S3 — Patrones de Uso

```typescript
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({ region: process.env.AWS_REGION });

// Upload directo desde el cliente (presigned URL — no pasa por tu servidor)
async function generateUploadUrl(
  filename: string,
  contentType: string,
  userId: string
): Promise<{ uploadUrl: string; key: string }> {
  const key = `uploads/${userId}/${Date.now()}-${filename}`;
  
  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET!,
    Key: key,
    ContentType: contentType,
    Metadata: { userId, originalFilename: filename }
  });
  
  // URL válida por 15 minutos para que el cliente suba directamente a S3
  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 900 });
  return { uploadUrl, key };
}

// URL de descarga temporal (para archivos privados)
async function generateDownloadUrl(key: string): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: process.env.S3_BUCKET!,
    Key: key
  });
  return getSignedUrl(s3, command, { expiresIn: 3600 }); // 1 hora
}

// Bucket Policy para bloquear acceso público (S3 Block Public Access)
// Configurar en Terraform:
// resource "aws_s3_bucket_public_access_block" "uploads" {
//   bucket = aws_s3_bucket.uploads.id
//   block_public_acls       = true
//   block_public_policy     = true
//   ignore_public_acls      = true
//   restrict_public_buckets = true
// }
```

---

## 📖 SQS — Colas de Mensajes

```typescript
import { SQSClient, SendMessageCommand, ReceiveMessageCommand, DeleteMessageCommand } from "@aws-sdk/client-sqs";

const sqs = new SQSClient({ region: process.env.AWS_REGION });
const QUEUE_URL = process.env.SQS_QUEUE_URL!;

// Publicar mensaje (producer)
async function enqueueJob(job: ProcessingJob): Promise<void> {
  await sqs.send(new SendMessageCommand({
    QueueUrl: QUEUE_URL,
    MessageBody: JSON.stringify(job),
    MessageGroupId: job.userId,     // FIFO queue: mismo grupo = ordered delivery
    MessageDeduplicationId: job.id, // evitar duplicados (FIFO)
    
    // Standard queue: delay antes de que sea visible
    DelaySeconds: 0,
    
    // Atributos para filtering
    MessageAttributes: {
      jobType: { DataType: "String", StringValue: job.type }
    }
  }));
}

// Procesar mensajes (consumer)
async function processQueue(): Promise<void> {
  while (true) {
    const response = await sqs.send(new ReceiveMessageCommand({
      QueueUrl: QUEUE_URL,
      MaxNumberOfMessages: 10,    // batch de hasta 10
      WaitTimeSeconds: 20,        // long polling (reduce costos vs. short polling)
      VisibilityTimeout: 60,      // segundos que el mensaje está "invisible" mientras se procesa
    }));
    
    for (const message of response.Messages ?? []) {
      try {
        const job = JSON.parse(message.Body!) as ProcessingJob;
        await processJob(job);
        
        // Confirmar procesamiento exitoso (eliminar de la cola)
        await sqs.send(new DeleteMessageCommand({
          QueueUrl: QUEUE_URL,
          ReceiptHandle: message.ReceiptHandle!
        }));
        
      } catch (error) {
        logger.error({ messageId: message.MessageId, error }, "Failed to process message");
        // No se elimina → después del visibility timeout, vuelve a la cola
        // Después de N intentos fallidos → va a la Dead Letter Queue (DLQ)
      }
    }
    
    if (!response.Messages?.length) {
      await new Promise(r => setTimeout(r, 1000)); // pausa si no hay mensajes
    }
  }
}
```

---

## 📖 CloudWatch — Alertas y Dashboards

```typescript
// CDK para definir alarmas de CloudWatch
import * as cw from 'aws-cdk-lib/aws-cloudwatch';
import * as cw_actions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as sns from 'aws-cdk-lib/aws-sns';

const alarmTopic = new sns.Topic(this, 'AlarmTopic');

// Alarma de error rate en Lambda
new cw.Alarm(this, 'LambdaErrorRate', {
  metric: lambdaFunction.metricErrors({
    period: Duration.minutes(5),
    statistic: 'Sum'
  }),
  threshold: 10,
  evaluationPeriods: 2,
  comparisonOperator: cw.ComparisonOperator.GREATER_THAN_THRESHOLD,
  alarmDescription: 'Lambda function error rate is too high',
  actionsEnabled: true,
}).addAlarmAction(new cw_actions.SnsAction(alarmTopic));

// Alarma de latencia en API Gateway
new cw.Alarm(this, 'APIHighLatency', {
  metric: api.metricLatency({
    period: Duration.minutes(5),
    statistic: 'p99'
  }),
  threshold: 3000,  // 3 segundos
  evaluationPeriods: 3,
});
```

---

## 📚 Referencias / References
- [AWS Documentation](https://docs.aws.amazon.com/)
- [AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/)
- [AWS CDK — Infrastructure as Code](https://docs.aws.amazon.com/cdk/v2/guide/)
- [AWS Solutions Architectures](https://aws.amazon.com/solutions/)
- [The Open Guide to AWS](https://github.com/open-guides/og-aws)
