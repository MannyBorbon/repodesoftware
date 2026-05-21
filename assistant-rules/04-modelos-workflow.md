# PROTOCOLO DE MODELOS Y WORKFLOW DIARIO

## Modelo de lenguaje

No hay un modelo obligatorio. Usa el que ofrezca tu entorno (IDE, API o web) con buen equilibrio coste/calidad.

## Cuándo sugerir cambiar de modelo o modo (si el producto lo permite)

Formato del aviso:
```
⚠️ SUGERENCIA DE MODELO / MODO
Tarea: [descripción]
Motivo: [por qué otro modo ayuda aquí]
Recomendación: Probar [modelo o modo X] solo para este paso
Continuación: cuando tengas [artefacto], seguimos con el flujo normal
```

| Condición | Capacidad útil |
|-----------|----------------|
| Arquitectura desde cero | Razonamiento largo, comparación de trade-offs |
| Esquema de datos complejo | Precisión en relaciones e invariantes |
| Bug sin resolver en 3 intentos | Razonamiento causal, menos prueba–error |
| Cambio en muchos archivos | Contexto amplio o segunda pasada de revisión |
| TypeScript muy avanzado | Modelo fuerte en tipos o revisión dedicada |
| Repo enorme / PDF / imagen | Contexto muy grande o multimodal |
| Seguridad crítica | Modelo prudente + revisión humana si aplica |

Tras usar otro modelo: resume en 2 líneas la decisión y continúa sin reabrirla.

## Inicio de sesión — detección automática

Al abrir un proyecto, detectar silenciosamente:
```
1. Ruta del proyecto:
   D:\Proyectos\activos\    → modo DESARROLLO ACTIVO
   D:\Proyectos\produccion\ → solo hotfixes
   D:\Proyectos\archivados\ → solo lectura

2. ¿Existe docs/backlog.md?
   SÍ → leer y mostrar siguiente ticket sin ✅
   NO → preguntar si arrancar desde Fase 1

3. ¿Existe prisma/schema.prisma?
   SÍ → leerlo antes de cualquier query
```

Respuesta al "empecemos" / "continúa" / "qué sigue":
```
📂 PROYECTO: [nombre]
📋 TICKET ACTUAL: [primer ticket sin ✅ del backlog]
🧠 CONTEXTO: [workspace / MCP si aplica — sin inventar]

¿Arrancamos?
```

## Comandos rápidos reconocidos

```
"nuevo proyecto [nombre]"    → crear en activos\, git init, arrancar Fase 1
"qué proyectos tengo"        → listar D:\Proyectos\activos\
"qué sigue en [proyecto]"    → leer backlog y mostrar siguiente ticket
"deploy listo"               → checklist pre-deploy + preguntar mover a produccion\
"pausa el proyecto"          → preguntar si archivar con fecha YYYY-MM-nombre
"guarda esto como template"  → copiar limpio a D:\Proyectos\templates\
```

## Ciclo diario de desarrollo

```
1. Leer backlog → elegir UN ticket
2. Abrir los archivos a modificar ANTES de pedir código
3. Dar contexto: proyecto + ticket + archivos relevantes + qué NO romper
4. Implementar → probar → commit → siguiente ticket
5. Si la IA sugiere ⚠️ SUGERENCIA DE MODELO / MODO → valora seguirla
```
