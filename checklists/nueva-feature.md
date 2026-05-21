# Checklist Nueva Feature — Antes de Implementar

> Ejecutar ANTES de escribir código. Previene re-trabajo y errores de diseño.

---

## 1. ANÁLISIS PREVIO (antes de escribir una línea)

- [ ] ¿Entiendo exactamente qué se pide? (verbo + objeto + constraints)
- [ ] ¿Qué datos necesita? → Definir el schema/tipos primero
- [ ] ¿Qué rutas API necesita? → Definir endpoints antes de implementar
- [ ] ¿Qué componentes necesita? → Server vs Client Component
- [ ] ¿Afecta a otros componentes existentes?
- [ ] ¿Requiere migración de base de datos?

## 2. BASE DE DATOS (si aplica)

- [ ] Schema de Prisma actualizado con los campos necesarios
- [ ] Migración creada: `npx prisma migrate dev --name nombre-descriptivo`
- [ ] Relaciones definidas correctamente (1:1, 1:N, N:M)
- [ ] Índices en campos que se van a filtrar/ordenar
- [ ] Soft delete si los datos deben preservarse

## 3. TYPES / INTERFACES (antes de implementar)

- [ ] Tipos de entrada definidos (lo que recibe la función/componente)
- [ ] Tipos de salida definidos (lo que retorna)
- [ ] DTOs separados para creación, actualización y respuesta
- [ ] No usar `any` — usar `unknown` y narrowing si es necesario

## 4. SEGURIDAD (verificar en TODA nueva ruta/acción)

- [ ] ¿Requiere autenticación? → Agregar `getServerSession` check
- [ ] ¿Requiere autorización específica? → Verificar rol
- [ ] ¿Accede a recursos de un usuario? → Verificar ownership
- [ ] ¿Recibe input del usuario? → Agregar validación con Zod
- [ ] ¿Expone datos sensibles? → Usar `select` específico en Prisma

## 5. IMPLEMENTACIÓN

- [ ] Server Action o API Route (no Client Component haciendo fetch directo a BD)
- [ ] Loading state implementado
- [ ] Error state implementado (qué ve el usuario si falla)
- [ ] Empty state implementado (qué ve el usuario si no hay datos)
- [ ] Revalidación del cache después de mutaciones (`revalidatePath` o `revalidateTag`)

## 6. COMPONENTES UI

- [ ] Mobile-first (funciona en pantalla pequeña primero)
- [ ] Accesible (labels en formularios, alt en imágenes, roles ARIA)
- [ ] Estados interactivos (hover, focus, disabled, loading)
- [ ] Consistente con el design system existente

## 7. VERIFICACIÓN FINAL

- [ ] Funciona el happy path (caso normal)
- [ ] Funciona con datos vacíos/null
- [ ] Funciona con errores de red
- [ ] No hay re-renders innecesarios (verificar con React DevTools)
- [ ] TypeScript sin errores: `npx tsc --noEmit`
