# 10 — Any Model Mode (High/Medium/Low Context)

## Objetivo

Permitir ejecución confiable para modelos avanzados y limitados con rutas de lectura calibradas.

## Perfil high-context

- Carga completa de reglas + skill + compendio + playbooks de dominio.
- Ideal para arquitectura, refactors amplios y tareas multiarchivo.
- Requiere checklist de consistencia cross-file.

## Perfil medium-context

- Carga selectiva: reglas globales + skill principal + 1-2 referencias.
- Ideal para features concretas y fixes con alcance moderado.
- Evitar lectura masiva no relacionada.

## Perfil low-context

- Carga mínima: protocolo universal + task card + checklist rápido.
- Implementación por micro-unidades con checkpoints frecuentes.
- Fallback obligatorio si falta información.

## Fallback protocol

1. Declarar incertidumbre concreta.
2. Buscar evidencia en fuente canónica.
3. Si no existe, usar patrón conservador.
4. Marcar pendiente explícito si algo no puede cerrarse.

## Auto-chequeo pre-entrega

- [ ] ¿Responde exactamente lo pedido?
- [ ] ¿Hay supuestos no verificados?
- [ ] ¿Se respetó seguridad mínima?
- [ ] ¿Hay evidencia de validación?
