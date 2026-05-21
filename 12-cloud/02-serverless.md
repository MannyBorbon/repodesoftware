# Serverless — Patterns & Best Practices

## 📌 Reglas para IA / AI Rules
- **Cold starts importan** — una Lambda inactiva tarda 500ms-3s en iniciarse; usa provisioned concurrency para APIs críticas
- **Stateless siempre** — ningún estado local entre invocaciones; usa S3, Redis o DynamoDB para estado externo
- **Timeouts conservadores** — nunca más del 80% del timeout máximo del servicio que te llama
- **Event source mapping correctamente** — el batch size y el error handling de SQS/Kinesis determinan tu throughput y durabilidad

---

## 📖 AWS Lambda — Patrones

```typescript
// Lambda handler bien estructurado con TypeScript
import { APIGatewayProxyHandlerV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import { Tracer } from '@aws-lambda-powertools/tracer';
import { Metrics, MetricUnit } from '@aws-lambda-powertools/metrics';

const logger  = new Logger({ serviceName: 'orders-api' });
const tracer  = new Tracer({ serviceName: 'orders-api' });
const metrics = new Metrics({ namespace: 'MyApp', serviceName: 'orders-api' });

// Lambda Powertools: structured logging + tracing + metrics automáticos
export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  // Agregar request ID al contexto de todos los logs de esta invocación
  logger.appendKeys({ requestId: event.requestContext.requestId });
  
  const segment = tracer.getSegment();
  const subsegment = segment?.addNewSubsegment('processOrder');
  
  try {
    const body = JSON.parse(event.body ?? '{}');
    
    logger.info({ path: event.rawPath, method: event.requestContext.http.method }, 'Request received');
    
    const result = await processOrder(body);
    
    metrics.addMetric('OrderCreated', MetricUnit.Count, 1);
    
    return {
      statusCode: 201,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: result })
    };
    
  } catch (error) {
    if (error instanceof ValidationError) {
      return { statusCode: 400, body: JSON.stringify({ error: { code: 'VALIDATION_ERROR', message: error.message } }) };
    }
    logger.error({ error }, 'Unhandled error');
    throw error; // Re-throw para que Lambda lo marque como error y lo reporte a CloudWatch
    
  } finally {
    subsegment?.close();
    metrics.publishStoredMetrics(); // Publicar métricas al final siempre
  }
};

// ✅ Inicialización fuera del handler (se ejecuta una vez por container, no por invocación)
// db connection, SDK clients, etc. → fuera del handler
const dbPool = createConnectionPool(process.env.DATABASE_URL!);
const s3Client = new S3Client({ region: process.env.AWS_REGION });
```

---

## 📖 Cold Starts — Mitigación

```
Causas de cold start:
  1. Container nuevo iniciado (primera invocación o escalado)
  2. Runtime initialization (cargar el runtime de Node.js/Python)
  3. Handler initialization (tu código fuera del handler: imports, conexiones)
  4. Handler execution (el handler en sí)

Cold start por runtime (aproximado):
  Node.js 20:    250-500ms
  Python 3.12:   200-400ms
  Java 21:       1000-3000ms ← el peor
  .NET 8:        500-1500ms

Estrategias de mitigación:

1. Provisioned Concurrency (AWS):
   - Mantiene N instancias siempre "calientes"
   - Costo: pagas por hora incluso sin invocaciones
   - Usar para: APIs de latencia crítica

2. Minimize package size:
   - node_modules más ligero → import más rápido
   - Tree-shaking en webpack/esbuild
   - Target: < 5MB para Node.js (no el límite de 250MB)

3. Lazy imports:
   // ❌ Carga todos los SDKs en cada cold start
   import { EC2Client } from "@aws-sdk/client-ec2";   // nunca se usa en el hot path
   
   // ✅ Solo importa lo que necesitas
   const getS3 = () => import("@aws-sdk/client-s3").then(m => new m.S3Client({}));

4. Keep-warm con ScheduledEvent:
   - CloudWatch Events cada 5 min → invoke Lambda con evento dummy
   - Gratis pero no garantiza instancias calientes bajo carga

5. SnapStart (Java solo):
   - AWS toma un snapshot del estado inicializado
   - Reduce cold start de 3s a ~300ms
```

---

## 📖 SAM / Serverless Framework — IaC

```yaml
# template.yaml (AWS SAM)
AWSTemplateFormatVersion: '2010-09-09'
Transform: AWS::Serverless-2016-10-31

Globals:
  Function:
    Runtime: nodejs20.x
    Timeout: 29          # 1s menos que API Gateway max (30s)
    MemorySize: 512      # Más memoria = más CPU = más rápido
    Environment:
      Variables:
        NODE_ENV: !Ref Environment
    Layers:
      - !Ref SharedLayer
    Tracing: Active      # X-Ray tracing habilitado

Resources:
  OrdersApi:
    Type: AWS::Serverless::HttpApi
    Properties:
      StageName: !Ref Environment
      Auth:
        DefaultAuthorizer: JWTAuth
        Authorizers:
          JWTAuth:
            IdentitySource: $request.header.Authorization
            JwtConfiguration:
              Audience: [myapp-api]
              Issuer: !Sub "https://cognito-idp.${AWS::Region}.amazonaws.com/${UserPool}"

  CreateOrderFunction:
    Type: AWS::Serverless::Function
    Properties:
      Handler: dist/handlers/createOrder.handler
      Description: "Create a new order"
      Events:
        CreateOrder:
          Type: HttpApi
          Properties:
            ApiId: !Ref OrdersApi
            Path: /orders
            Method: POST
      Policies:
        - DynamoDBCrudPolicy:
            TableName: !Ref OrdersTable
        - SQSSendMessagePolicy:
            QueueName: !GetAtt OrderEventsQueue.QueueName
      AutoPublishAlias: live
      ProvisionedConcurrencyConfig:
        ProvisionedConcurrentExecutions: !If [IsProduction, 5, 0]

  # Dead Letter Queue para Lambda
  OrderEventsQueue:
    Type: AWS::SQS::Queue
    Properties:
      VisibilityTimeout: 180   # 3x el timeout de la Lambda que lo procesa
      RedrivePolicy:
        deadLetterTargetArn: !GetAtt OrdersDLQ.Arn
        maxReceiveCount: 3     # 3 intentos antes de ir a DLQ

  OrdersDLQ:
    Type: AWS::SQS::Queue
    Properties:
      MessageRetentionPeriod: 1209600  # 14 días
```

---

## 📖 Edge Computing — CloudFront Functions y Lambda@Edge

```typescript
// CloudFront Function (< 1ms, solo JS, sin imports)
// Para: A/B testing, URL rewriting, header manipulation, auth básico
function handler(event) {
  const request = event.request;
  const uri = request.uri;
  
  // Rewrite clean URLs para SPA
  if (!uri.includes('.') && !uri.startsWith('/api/')) {
    request.uri = '/index.html';
  }
  
  // Forzar HTTPS redirect
  if (event.viewer.ip !== '127.0.0.1') {
    return {
      statusCode: 301,
      headers: {
        location: { value: `https://${request.headers.host.value}${uri}` }
      }
    };
  }
  
  return request;
}

// Lambda@Edge (más lento, permite Node.js completo, puede hacer fetch)
// Para: auth personalizado, transformación de respuesta, personalización
exports.handler = async (event) => {
  const request = event.Records[0].cf.request;
  const headers = request.headers;
  
  // Validar JWT en el edge (antes de llegar al origen)
  const authHeader = headers.authorization?.[0]?.value;
  if (!authHeader?.startsWith('Bearer ')) {
    return {
      status: '401',
      headers: { 'content-type': [{ value: 'application/json' }] },
      body: JSON.stringify({ error: 'Unauthorized' })
    };
  }
  
  try {
    await verifyJWT(authHeader.slice(7));
    return request; // Continúa al origen
  } catch {
    return { status: '401', body: 'Invalid token' };
  }
};
```

---

## 📚 Referencias / References
- [AWS Lambda Documentation](https://docs.aws.amazon.com/lambda/)
- [AWS Lambda Powertools (TypeScript)](https://docs.powertools.aws.dev/lambda/typescript/)
- [AWS SAM Documentation](https://docs.aws.amazon.com/serverless-application-model/)
- [Serverless Framework](https://www.serverless.com/)
- [Lambda Power Tuning](https://github.com/alexcasalboni/aws-lambda-power-tuning)
