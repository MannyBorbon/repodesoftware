# 17-domain-playbooks

Playbooks operativos por industria para acelerar decisiones de producto,
arquitectura, datos, seguridad y despliegue sin improvisar.

---

## Objetivo

Estandarizar como se construyen soluciones por dominio para evitar:

- decisiones arquitectonicas sin contexto de negocio
- errores repetidos en modelos de datos
- omisiones de seguridad y compliance basico
- UX inconsistente en flujos criticos

---

## Estructura sugerida por playbook

Cada playbook de industria debe seguir este esquema:

1. Contexto del dominio
2. Casos de uso principales (MVP -> crecimiento)
3. Modelo de datos base (entidades y relaciones)
4. Flujos criticos (happy path + fallos)
5. Riesgos y controles de seguridad
6. Checklist de testing minimo
7. Estrategia de despliegue recomendada
8. KPIs iniciales de producto y operaciones

---

## Playbooks a crear (roadmap)

- `01-ecommerce.md` ✅ creado
- `02-restaurants-pos-delivery.md`
- `03-fintech-lite.md`
- `04-healthcare-appointments.md`
- `05-education-lms.md`
- `06-logistics-last-mile.md`
- `07-marketplace-multi-vendor.md`

---

## Reglas para IA

- No usar un playbook de industria fuera de contexto sin explicitar supuestos.
- Si el proyecto mezcla industrias, combinar solo las secciones aplicables.
- Cuando falten requisitos de negocio, preguntar primero por regulaciones y restricciones.

---

## Referencias internas

- `../DEVELOPMENT-USER-GUIDE.md`
- `../02-software-architecture/README.md`
- `../05-security/README.md`
- `../11-databases/README.md`
- `../12-cloud/README.md`

