# Checklist Pre-Deploy — Antes de Subir a Producción

> Ejecutar COMPLETO antes de cada deploy. No saltarse pasos.
> Si algún item falla → RESOLVER antes de hacer deploy.

---

## 1. CÓDIGO Y CALIDAD

- [ ] `npx tsc --noEmit` — cero errores de TypeScript
- [ ] `npm run lint` — cero warnings de ESLint
- [ ] No hay `console.log` en código de producción
- [ ] No hay `TODO` o `FIXME` críticos sin resolver
- [ ] No hay código comentado innecesario
- [ ] Todas las funciones async tienen try/catch o manejo de errores
- [ ] No hay `any` en TypeScript sin justificación

## 2. SEGURIDAD

- [ ] Passwords hasheados con bcrypt (≥12 rounds)
- [ ] JWT/tokens en HttpOnly cookies — NO en localStorage
- [ ] Todas las API routes verifican autenticación
- [ ] Todas las API routes verifican ownership del recurso
- [ ] Todos los inputs validados con Zod antes de usar
- [ ] No hay secrets en el código fuente
- [ ] `.env` está en `.gitignore`
- [ ] Variables sensibles sin prefijo `NEXT_PUBLIC_`
- [ ] Security headers configurados en `next.config.js`
- [ ] `dangerouslySetInnerHTML` usa DOMPurify si existe

## 3. BASE DE DATOS

- [ ] Migraciones creadas y aplicadas (`npx prisma migrate deploy`)
- [ ] No hay queries N+1 en rutas de alta carga
- [ ] Índices creados en campos que se filtran frecuentemente
- [ ] Soft delete implementado (no borrar datos permanentemente)
- [ ] Variables `DATABASE_URL` apuntan al ambiente correcto

## 4. VARIABLES DE ENTORNO

- [ ] `.env.production` / `.env.local` tiene todos los valores
- [ ] `NEXTAUTH_URL` apunta al dominio de producción
- [ ] `NODE_ENV=production`
- [ ] Todas las API keys son de producción (no de desarrollo/test)
- [ ] Verificar que `envSchema.parse(process.env)` no lanza errores

## 5. PERFORMANCE

- [ ] Imágenes usan `next/image` con `width`/`height` o `fill`
- [ ] Componentes pesados tienen `dynamic(() => import(...))` con `loading`
- [ ] No hay imports de librerías completas (`import _ from 'lodash'`)
- [ ] `npm run build` completa sin errores ni warnings críticos
- [ ] Bundle size analizado con `ANALYZE=true npm run build`

## 6. FUNCIONALIDAD

- [ ] Flujo de registro funciona end-to-end
- [ ] Flujo de login funciona end-to-end
- [ ] Flujo de recuperación de contraseña funciona
- [ ] Funcionalidad principal de la app funciona
- [ ] Manejo de errores visible al usuario (no pantallas blancas)
- [ ] Loading states en operaciones async
- [ ] Formularios muestran errores de validación

## 7. SEO Y METADATA

- [ ] Cada página tiene `metadata` con `title` y `description`
- [ ] `og:image` configurado
- [ ] Canonical URLs correctos
- [ ] `robots.txt` existe y es correcto
- [ ] `sitemap.xml` generado si aplica

## 8. ANTES DEL DEPLOY FINAL

- [ ] Tests pasan: `npm test`
- [ ] Preview deploy revisado visualmente
- [ ] Rollback plan definido (cómo volver a la versión anterior)
- [ ] Equipo notificado del deploy
