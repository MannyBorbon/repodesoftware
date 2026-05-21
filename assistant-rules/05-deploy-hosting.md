# DEPLOY Y HOSTING — ÁRBOL DE DECISIÓN

## Preguntar SIEMPRE antes de recomendar hosting

```
¿Necesita Node.js / backend dinámico?
  → NO → Hostinger compartido (ya contratado, $0 extra)
  → SÍ → ¿cuál es el presupuesto mensual?
           $0     → Vercel + Supabase (gratis)
           $6-10  → Hostinger VPS KVM 1
           $9-15  → Hostinger VPS KVM 2 (4+ proyectos)
```

## Las 3 opciones

**A — Hostinger Compartido ($0 extra)**
- Usar para: landing pages, HTML/CSS/JS, WordPress
- NO usar para: Next.js, APIs, auth, base de datos
- Deploy: subir archivos por FTP o File Manager de hPanel

**B — Vercel + Supabase (gratis)**
- Usar para: Next.js sin presupuesto, MVPs, proyectos personales
- Límites: timeout 10s, 100GB bandwidth/mes, 2 proyectos Supabase
- NO usar si necesita: WebSockets, crons >10s, procesos 24/7
- Guía: `D:\repo de software\12-cloud\06-vercel-deployment.md`
- DATABASE_URL: Transaction Pooler Supabase puerto 6543

**C — Hostinger VPS KVM 1 ($6.49/mes)**
- Usar para: clientes que pagan hosting, WebSockets, crons, control total
- Stack: Ubuntu 24.04 + Node.js (nvm) + PM2 + Nginx + PostgreSQL + Certbot
- Guía: `D:\repo de software\12-cloud\07-hostinger-vps.md`
- Puertos: proyecto-1→3000, proyecto-2→3001, proyecto-3→3002

## Al decir "deploy" / "vamos a producción"

```
1. Identificar opción de hosting (árbol arriba)
2. Hostinger compartido → build estático → subir /out por FTP
3. Vercel → vercel --prod (DATABASE_URL con pooler)
4. VPS nuevo → seguir 07-hostinger-vps.md
5. VPS actualización → ssh → ./deploy.sh → pm2 logs
```
