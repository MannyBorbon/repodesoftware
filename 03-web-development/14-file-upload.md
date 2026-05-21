# File Upload — Subida de Archivos en Next.js

> Stack: UploadThing o Cloudflare R2 + Next.js 14
> Regla IA: Nunca guardar archivos en el servidor de la app. Siempre usar storage externo.

---

## 1. UPLOADTHING — Setup Rápido

```bash
npm install uploadthing @uploadthing/react
```

```bash
# .env.local:
UPLOADTHING_SECRET=sk_live_...
UPLOADTHING_APP_ID=...
```

### Router de uploads
```ts
// lib/uploadthing.ts
import { createUploadthing, type FileRouter } from 'uploadthing/next'
import { getServerSession } from 'next-auth'
import { authOptions } from './auth'

const f = createUploadthing()

export const uploadRouter = {
  // Avatar de usuario (máx 4MB, solo imágenes):
  avatar: f({ image: { maxFileSize: '4MB', maxFileCount: 1 } })
    .middleware(async () => {
      const session = await getServerSession(authOptions)
      if (!session) throw new Error('Unauthorized')
      return { userId: session.user.id }
    })
    .onUploadComplete(async ({ metadata, file }) => {
      await prisma.user.update({
        where: { id: metadata.userId },
        data: { avatar: file.url },
      })
      return { url: file.url }
    }),

  // Documentos (PDF, Word, máx 16MB):
  document: f({
    pdf: { maxFileSize: '16MB' },
    'application/msword': { maxFileSize: '16MB' },
  })
    .middleware(async () => {
      const session = await getServerSession(authOptions)
      if (!session) throw new Error('Unauthorized')
      return { userId: session.user.id }
    })
    .onUploadComplete(async ({ metadata, file }) => {
      await prisma.document.create({
        data: { url: file.url, name: file.name, userId: metadata.userId },
      })
      return { url: file.url, name: file.name }
    }),

  // Imágenes de productos (múltiples, máx 8MB cada una):
  productImages: f({ image: { maxFileSize: '8MB', maxFileCount: 5 } })
    .middleware(async () => {
      const session = await getServerSession(authOptions)
      if (!session || session.user.role !== 'ADMIN') throw new Error('Unauthorized')
      return { userId: session.user.id }
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { url: file.url }
    }),
} satisfies FileRouter

export type UploadRouter = typeof uploadRouter
```

### API Route
```ts
// app/api/uploadthing/route.ts
import { createRouteHandler } from 'uploadthing/next'
import { uploadRouter } from '@/lib/uploadthing'

export const { GET, POST } = createRouteHandler({ router: uploadRouter })
```

### Componente de Upload
```tsx
// components/avatar-upload.tsx
'use client'
import { useUploadThing } from '@/lib/uploadthing-client'
import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import Image from 'next/image'
import { toast } from 'sonner'

interface AvatarUploadProps {
  currentAvatar?: string
  onUpload: (url: string) => void
}

export function AvatarUpload({ currentAvatar, onUpload }: AvatarUploadProps) {
  const [preview, setPreview] = useState(currentAvatar)
  const [uploading, setUploading] = useState(false)

  const { startUpload } = useUploadThing('avatar', {
    onClientUploadComplete: (res) => {
      const url = res[0].serverData.url
      setPreview(url)
      onUpload(url)
      toast.success('Avatar actualizado')
      setUploading(false)
    },
    onUploadError: (error) => {
      toast.error(`Error: ${error.message}`)
      setUploading(false)
    },
  })

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!acceptedFiles.length) return
    setUploading(true)
    await startUpload(acceptedFiles)
  }, [startUpload])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 1,
    maxSize: 4 * 1024 * 1024,
  })

  return (
    <div
      {...getRootProps()}
      className={`relative h-24 w-24 cursor-pointer rounded-full border-2 border-dashed
        ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}`}
    >
      <input {...getInputProps()} />
      {preview ? (
        <Image src={preview} alt="Avatar" fill className="rounded-full object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center text-gray-400 text-sm text-center p-2">
          {isDragActive ? 'Suelta aquí' : 'Click o arrastra'}
        </div>
      )}
      {uploading && (
        <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
        </div>
      )}
    </div>
  )
}
```

---

## 2. CLOUDFLARE R2 — Storage Propio

```bash
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

```bash
# .env.local:
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET_NAME=mi-bucket
R2_PUBLIC_URL=https://pub-xxx.r2.dev
```

```ts
// lib/r2.ts
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

export const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
})

// Generar URL pre-firmada para upload directo desde el cliente:
export async function generatePresignedUrl(key: string, contentType: string) {
  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME!,
    Key: key,
    ContentType: contentType,
  })

  const url = await getSignedUrl(r2, command, { expiresIn: 300 }) // 5 minutos
  const publicUrl = `${process.env.R2_PUBLIC_URL}/${key}`

  return { uploadUrl: url, publicUrl }
}

export async function deleteFile(key: string) {
  await r2.send(new DeleteObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME!,
    Key: key,
  }))
}

// Generar key única:
export function generateFileKey(userId: string, filename: string): string {
  const ext = filename.split('.').pop()
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 8)
  return `uploads/${userId}/${timestamp}-${random}.${ext}`
}
```

```ts
// app/api/upload-url/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { generatePresignedUrl, generateFileKey } from '@/lib/r2'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_SIZE = 10 * 1024 * 1024  // 10MB

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { filename, contentType, size } = await request.json()

  if (!ALLOWED_TYPES.includes(contentType)) {
    return NextResponse.json({ error: 'File type not allowed' }, { status: 400 })
  }

  if (size > MAX_SIZE) {
    return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 })
  }

  const key = generateFileKey(session.user.id, filename)
  const { uploadUrl, publicUrl } = await generatePresignedUrl(key, contentType)

  return NextResponse.json({ uploadUrl, publicUrl, key })
}
```
