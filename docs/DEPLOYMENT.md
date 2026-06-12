# Deployment Guide

## Recommended: Digital Ocean + PM2 + NGINX

### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Install NGINX
sudo apt install -y nginx

# Enable firewall
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

### 2. Application Setup

```bash
# Clone repo
git clone https://github.com/yourorg/lecbiotech.git
cd lecbiotech

# Install dependencies
npm ci --only=production

# Set up environment
cp .env.example .env
nano .env  # Fill in production values

# Create uploads directory
mkdir -p public/uploads
```

### 3. Start with PM2

```bash
# Start the app
pm2 start ecosystem.config.js --env production

# Save PM2 process list
pm2 save

# Set up PM2 to start on boot
pm2 startup
# Follow the output's instructions

# Useful commands
pm2 status
pm2 logs lecbiotech-api
pm2 restart lecbiotech-api
pm2 stop lecbiotech-api
```

### 4. NGINX Reverse Proxy

Create `/etc/nginx/sites-available/lecbiotec`:

```nginx
server {
    listen 80;
    server_name api.lecbiotec.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        client_max_body_size 10M;
    }
}
```

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/lecbiotec /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 5. SSL with Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d api.lecbiotec.com
```

Certbot will automatically update NGINX to redirect HTTP to HTTPS.

### 6. MongoDB

**Option A: MongoDB Atlas (managed, recommended for production)**
1. Create a free cluster at https://www.mongodb.com/cloud/atlas
2. Add a database user with read/write access
3. Whitelist your server's IP
4. Copy the connection string into `MONGO_URI` in `.env`

**Option B: Self-hosted on same droplet**
```bash
# Add MongoDB repo
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt update
sudo apt install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

### 7. Backups

```bash
# MongoDB backup script
#!/bin/bash
BACKUP_DIR="/var/backups/mongodb"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR
mongodump --uri="$MONGO_URI" --out="$BACKUP_DIR/$TIMESTAMP"
# Keep only last 7 days
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} +
```

Add to crontab (`crontab -e`):
```
0 2 * * * /usr/local/bin/mongodb-backup.sh
```

### 8. Monitoring

```bash
# Install PM2 monitoring (optional)
pm2 plus

# Or basic monitoring with monit
sudo apt install monit
```

### 9. Updates / Deploys

```bash
# Pull latest code
git pull origin main

# Install new deps
npm ci --only=production

# Restart with zero downtime
pm2 reload ecosystem.config.js --env production
```

## Alternative: Docker Deployment

If you prefer Docker:

```bash
# On the server
git clone https://github.com/yourorg/lecbiotech.git
cd lecbiotech
cp .env.example .env
# Edit .env

docker compose up -d
```

Add NGINX in front as a reverse proxy to Docker containers, or use Traefik for automatic SSL.

## Health Check

Once deployed, verify with:
```bash
curl https://api.lecbiotec.com/api/v1/health
```

Should return:
```json
{
  "success": true,
  "env": "production",
  "uptime": 123.45,
  "timestamp": "2026-..."
}
```
