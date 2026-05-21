# Hostinger VPS — Deploy de Next.js con Node.js

> Setup completo: Node.js + PM2 + Nginx + PostgreSQL + SSL en Hostinger VPS.
> Aplica para KVM 1, KVM 2 y superiores (Ubuntu 22.04).

---

## 1. SETUP INICIAL DEL VPS

### Conectarse al servidor
```bash
# Desde tu máquina local:
ssh root@TU_IP_VPS
# La contraseña la encuentras en Hostinger → VPS → Panel de Control
```

### Actualizar el sistema
```bash
apt update && apt upgrade -y
apt install -y curl wget git unzip ufw
```

### Configurar firewall
```bash
ufw allow OpenSSH
ufw allow 80
ufw allow 443
ufw enable
ufw status
```

### Crear usuario no-root (buena práctica de seguridad)
```bash
adduser deploy
usermod -aG sudo deploy

# Copiar SSH keys al nuevo usuario:
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy

# Desde ahora usar: ssh deploy@TU_IP_VPS
```

---

## 2. INSTALAR NODE.JS CON NVM

```bash
# Como usuario deploy:
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc

# Instalar Node.js LTS:
nvm install --lts
nvm use --lts
nvm alias default node

# Verificar:
node --version   # v20.x o superior
npm --version
```

---

## 3. INSTALAR PM2 — Process Manager

```bash
npm install -g pm2

# PM2 mantiene tu app corriendo 24/7 y la reinicia si se cae
# Configurar para que arranque con el servidor:
pm2 startup systemd
# Copiar y ejecutar el comando que PM2 te da

pm2 save
```

---

## 4. INSTALAR POSTGRESQL

```bash
apt install -y postgresql postgresql-contrib

# Iniciar y habilitar:
systemctl start postgresql
systemctl enable postgresql

# Crear usuario y base de datos para tu app:
sudo -u postgres psql

# Dentro de psql:
CREATE USER miapp_user WITH PASSWORD 'password_seguro_aqui';
CREATE DATABASE miapp_db OWNER miapp_user;
GRANT ALL PRIVILEGES ON DATABASE miapp_db TO miapp_user;
\q
```

### Connection string para Prisma
```bash
DATABASE_URL="postgresql://miapp_user:password_seguro_aqui@localhost:5432/miapp_db"
```

---

## 5. INSTALAR NGINX — Reverse Proxy

```bash
apt install -y nginx
systemctl start nginx
systemctl enable nginx
```

### Configurar virtual host para tu dominio
```bash
nano /etc/nginx/sites-available/midominio.com
```

```nginx
server {
    listen 80;
    server_name midominio.com www.midominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Activar el sitio:
ln -s /etc/nginx/sites-available/midominio.com /etc/nginx/sites-enabled/
nginx -t        # verificar sintaxis
systemctl reload nginx
```

---

## 6. SSL GRATIS CON LET'S ENCRYPT

```bash
apt install -y certbot python3-certbot-nginx

# Obtener certificado (reemplaza con tu dominio real):
certbot --nginx -d midominio.com -d www.midominio.com

# Certbot actualiza nginx automáticamente con HTTPS
# Renovación automática (verificar que está configurada):
systemctl status certbot.timer
```

---

## 7. DEPLOY DE LA APP NEXT.JS

### Primera vez — clonar y configurar
```bash
cd /var/www
git clone https://github.com/tuusuario/tu-repo.git miapp
cd miapp

# Instalar dependencias:
npm install

# Crear .env con variables de producción:
cp .env.example .env
nano .env
# Llenar: DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL, etc.

# Correr migraciones:
npx prisma migrate deploy
npx prisma generate

# Build de producción:
npm run build
```

### Iniciar con PM2
```bash
pm2 start npm --name "miapp" -- start
pm2 save

# Verificar que está corriendo:
pm2 status
pm2 logs miapp
```

### Verificar
```bash
curl http://localhost:3000   # debe responder HTML
# Luego probar: https://midominio.com
```

---

## 8. DEPLOY DE ACTUALIZACIONES (CD Manual)

```bash
# Script de deploy — guardar como /var/www/miapp/deploy.sh:
#!/bin/bash
set -e

echo "🚀 Iniciando deploy..."
cd /var/www/miapp

git pull origin main

npm install --production=false
npx prisma migrate deploy
npx prisma generate
npm run build

pm2 restart miapp
echo "✅ Deploy completado"
```

```bash
chmod +x deploy.sh

# Para deployar una nueva versión:
./deploy.sh
```

### Automatizar con GitHub Actions (opcional)
```yaml
# .github/workflows/deploy.yml
name: Deploy to VPS

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Deploy via SSH
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.VPS_HOST }}
          username: deploy
          key: ${{ secrets.VPS_SSH_KEY }}
          script: |
            cd /var/www/miapp
            ./deploy.sh
```

---

## 9. MÚLTIPLES PROYECTOS EN EL MISMO VPS

```nginx
# /etc/nginx/sites-available/proyecto2.com
server {
    listen 80;
    server_name proyecto2.com www.proyecto2.com;

    location / {
        proxy_pass http://localhost:3001;  # ← puerto diferente
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# Cada proyecto usa un puerto diferente:
# miapp        → puerto 3000
# proyecto2    → puerto 3001
# proyecto3    → puerto 3002

# En el package.json de cada proyecto:
"start": "next start -p 3001"   # cambiar el puerto

# PM2 gestiona todos:
pm2 list   # ver todos corriendo
```

---

## 10. APUNTAR DOMINIO DE HOSTINGER AL VPS

```
En Hostinger → Dominios → Administrar → DNS / Zona DNS:

Eliminar los registros A que apuntan al hosting compartido.
Crear estos registros nuevos:

Tipo  Nombre  Valor          TTL
A     @       TU_IP_VPS      300
A     www     TU_IP_VPS      300

Esperar 5-30 minutos para propagación.
```

---

## 11. CHECKLIST DE MIGRACIÓN — Hosting Compartido → VPS

```
PREPARACIÓN:
[ ] VPS con Ubuntu 22.04 contratado en Hostinger
[ ] Node.js instalado (nvm)
[ ] PostgreSQL configurado con usuario y BD para cada proyecto
[ ] PM2 instalado y configurado para arrancar con el sistema
[ ] Nginx instalado y corriendo

POR CADA PROYECTO:
[ ] Repositorio en GitHub con el código
[ ] .env de producción configurado en el servidor
[ ] npx prisma migrate deploy corrido exitosamente
[ ] npm run build sin errores
[ ] pm2 start configurado con nombre único y puerto único
[ ] Virtual host de Nginx creado y activado
[ ] SSL con Certbot instalado para el dominio
[ ] DNS del dominio apuntando a la IP del VPS
[ ] Verificar HTTPS funciona: https://midominio.com
[ ] Verificar login y flujo crítico manualmente

SEGURIDAD POST-DEPLOY:
[ ] UFW activo con solo puertos 22, 80, 443 abiertos
[ ] Usuario no-root para el deploy (no usar root)
[ ] Contraseña de PostgreSQL fuerte (no "password123")
[ ] .env nunca en el repositorio Git
```

---

## 12. COMANDOS ÚTILES DE MANTENIMIENTO

```bash
# Ver estado de todos los proyectos:
pm2 status

# Ver logs en tiempo real de un proyecto:
pm2 logs miapp --lines 50

# Reiniciar un proyecto:
pm2 restart miapp

# Ver uso de memoria/CPU:
pm2 monit

# Ver logs de Nginx:
tail -f /var/log/nginx/error.log
tail -f /var/log/nginx/access.log

# Ver espacio en disco:
df -h

# Ver memoria RAM disponible:
free -h

# Renovar SSL manualmente si falla el automático:
certbot renew --dry-run
```
