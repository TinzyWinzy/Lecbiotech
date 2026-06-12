# Render Deployment Guide

## Backend API Service

### Service Configuration
- **Type:** Web Service
- **Name:** lecbiotec-api
- **Runtime:** Node
- **Build Command:** `npm install`
- **Start Command:** `node server.js`
- **Plan:** Starter (or Free for testing)

### Environment Variables (Set in Render Dashboard)
```
NODE_ENV=production
PORT=10000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/lecbiotec?retryWrites=true&w=majority
JWT_SECRET=<generate-strong-secret>
JWT_EXPIRE=30d
JWT_COOKIE_EXPIRE=30
CORS_ORIGINS=https://your-frontend.vercel.app
FILE_UPLOAD_PATH=./public/uploads
MAX_FILE_UPLOAD=1000000
SMTP_HOST=<your-smtp-host>
SMTP_PORT=<your-smtp-port>
SMTP_EMAIL=<your-smtp-email>
SMTP_PASSWORD=<your-smtp-password>
FROM_EMAIL=noreply@lecbiotec.com
FROM_NAME=LECBiotec
PAYNOW_INTEGRATION_ID=<your-paynow-id>
PAYNOW_INTEGRATION_KEY=<your-paynow-key>
PAYNOW_RETURN_URL=https://your-frontend.vercel.app/order/success
PAYNOW_RESULT_URL=https://your-backend.onrender.com/api/v1/orders/paynow/update
LOG_LEVEL=info
```

### Health Check Configuration
- **Health Check Path:** `/api/v1/health/ready`
- **Auto Deploy:** Yes (on push to main)

### Disk (for uploads)
- **Mount Path:** `/opt/render/project/public/uploads`
- **Size:** 1 GB (free tier)

---

## Frontend Service

### Vercel Configuration
1. Connect GitHub repository
2. Framework Preset: Next.js
3. Build Command: `npm run build`
4. Output Directory: `.next`
5. Install Command: `npm install`

### Environment Variables
```
NEXT_PUBLIC_API_URL=https://your-backend.onrender.com/api/v1
```

### Domain Configuration
1. Add custom domain in Vercel dashboard
2. Update DNS records as instructed
3. SSL is automatic

---

## Database (MongoDB Atlas)

### Free Tier Setup (M0)
1. Create account at mongodb.com/atlas
2. Create M0 cluster (512 MB storage)
3. Create database user
4. Whitelist IPs: `0.0.0.0/0` (all IPs - for Render's dynamic IPs)
5. Get connection string: `mongodb+srv://<user>:<pass>@cluster.mongodb.net/lecbiotec`

---

## Post-Deployment Checklist

- [ ] Verify backend health check returns 200
- [ ] Verify frontend loads and connects to API
- [ ] Test user registration and login
- [ ] Test product listing and search
- [ ] Test order creation flow
- [ ] Verify file uploads work (need persistent disk)
- [ ] Check Sentry for errors
- [ ] Monitor Render metrics for performance
