# 03 — Multi-stack Playbooks Index

## Objetivo

Garantizar paridad funcional entre stacks para que cualquier modelo ejecute sin improvisación.

## Stacks cubiertos

- JS/TS: Next.js, Vite, Node/Express
- Python: FastAPI, Django
- Java: Spring Boot
- Go: Gin/Fiber
- .NET: ASP.NET Core
- Mobile: React Native/Expo, Flutter, Swift, Kotlin

## Paridad funcional mínima por stack

| Capacidad | JS/TS | Python | Java | Go | .NET | Mobile |
|-----------|-------|--------|------|----|------|--------|
| Auth + RBAC | Sí | Sí | Sí | Sí | Sí | Sí |
| CRUD + validación | Sí | Sí | Sí | Sí | Sí | Sí |
| Error contract estable | Sí | Sí | Sí | Sí | Sí | Sí |
| Testing unit/integration/e2e | Sí | Sí | Sí | Sí | Sí | Sí |
| Observabilidad + runbooks | Sí | Sí | Sí | Sí | Sí | Sí |
| Deploy + rollback | Sí | Sí | Sí | Sí | Sí | Sí |

## Estructura recomendada de playbooks por stack

1. Setup y versiones soportadas.
2. Arquitectura de referencia.
3. Seguridad obligatoria.
4. Patrones de datos y migraciones.
5. Testing y CI.
6. Operación y incidentes.
7. Template de proyecto.

## Criterio de completitud

- [x] Cada stack tiene guía end-to-end equivalente.
- [x] No hay áreas críticas cubiertas solo por un stack.

## Implementación ejecutable por stack

- [playbooks/01-js-ts-next-node-playbook.md](./playbooks/01-js-ts-next-node-playbook.md)
- [playbooks/02-python-fastapi-django-playbook.md](./playbooks/02-python-fastapi-django-playbook.md)
- [playbooks/03-java-springboot-playbook.md](./playbooks/03-java-springboot-playbook.md)
- [playbooks/04-go-gin-fiber-playbook.md](./playbooks/04-go-gin-fiber-playbook.md)
- [playbooks/05-dotnet-aspnetcore-playbook.md](./playbooks/05-dotnet-aspnetcore-playbook.md)
- [playbooks/06-mobile-rn-flutter-native-playbook.md](./playbooks/06-mobile-rn-flutter-native-playbook.md)
