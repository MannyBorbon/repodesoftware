# Template: Subida de archivos — validación, límites y almacenamiento (S3 / compatible)

> Flujo típico: **cliente pide URL firmada** → sube directo a **S3** (o **Cloudinary signed upload**) → servidor guarda metadatos en BD.
> Evita aceptar archivos binarios grandes en el proceso Node sin streaming si superas decenas de MB.

---

## Política de validación (servidor)

| Regla | Ejemplo |
|--------|---------|
| Tamaño máximo | 5–15 MB para imágenes de perfil |
| MIME permitidos | `image/jpeg`, `image/png`, `image/webp` |
| Nombre de objeto | UUID + extensión; nunca el nombre original del usuario |

```typescript
// lib/upload-policy.ts
import { z } from 'zod';

export const presignRequestSchema = z.object({
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  byteSize: z.number().int().positive().max(10 * 1024 * 1024),
  purpose: z.enum(['avatar', 'product']),
});
```

---

## Presigned PUT (AWS SDK v3) — esquema

```typescript
// app/api/uploads/presign/route.ts
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { NextResponse } from 'next/server';

const s3 = new S3Client({ region: process.env.AWS_REGION });

export async function POST(req: Request) {
  // 1. Autenticar usuario
  // 2. presignRequestSchema.parse(body)
  // 3. const key = `uploads/${userId}/${crypto.randomUUID()}.webp`
  // 4. const url = await getSignedUrl(s3, new PutObjectCommand({ Bucket, Key: key, ContentType }), { expiresIn: 60 })
  // 5. return { url, key, headers: { 'Content-Type': ... } }
  return NextResponse.json({ ok: true });
}
```

Credenciales IAM con permiso mínimo (`s3:PutObject` solo en prefijo `uploads/`).

---

## Metadatos en Prisma

```prisma
model Asset {
  id         String   @id @default(cuid())
  userId     String
  key        String   @unique
  urlPublic  String?  // si usas CloudFront + OAI; o URL firmada de lectura
  mime       String
  sizeBytes  Int
  createdAt  DateTime @default(now())
}
```

---

## Cliente (fetch PUT al presigned URL)

```typescript
async function uploadFile(file: File, presignedUrl: string, contentType: string) {
  const res = await fetch(presignedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': contentType },
    body: file,
  });
  if (!res.ok) throw new Error('Upload failed');
}
```

---

## Seguridad

- **No** generes presign sin auth; limita `purpose` y prefijos por usuario.
- Escaneo antivirus: en entornos estrictos, encolar objeto tras `PutObject` (fuera de alcance de este snippet).
- Ver **05-security/** del repo para OWASP file upload.

---

## Alternativa Cloudinary

- `cloudinary.v2.uploader.upload_stream` en servidor con límite de tamaño, o **unsigned** solo si aceptas el riesgo y hardenas restricciones en el dashboard.

---

## Referencias

- **02-crud-completo.md** — asociar `Asset` a entidad (`Product`, `User`).
- **Alexandria BE-010** — rate limit en `POST /api/uploads/presign`.
