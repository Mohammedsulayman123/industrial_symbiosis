# AWS EC2 Deployment Guide

Complete guide to deploy Industrial Symbiosis to AWS EC2 using Docker Hub.

## Architecture

```
GitHub Repo
    ↓
Local Machine (docker build & push)
    ↓
Docker Hub Registry (image storage)
    ↓
AWS EC2 Instance (docker pull & run)
    ↓
Application Live! 🚀
```

## Prerequisites

- AWS Account (free tier eligible)
- Docker installed locally
- Docker Hub account (free at docker.com)
- AWS CLI installed (optional but helpful)
- PuTTY or SSH client for Windows

## Step 1: Create Docker Hub Account & Repository

### 1.1 Create Docker Hub Account
1. Go to https://hub.docker.com
2. Sign up for a free account
3. Verify email

### 1.2 Create Repositories
1. Click "Create Repository" 
2. Repository name: `industrial-symbiosis-backend`
   - Visibility: Public (for free tier)
3. Create another: `industrial-symbiosis-worker`

### 1.3 Login from Local Machine

```powershell
# Login to Docker Hub
docker login

# Enter:
# Username: your_docker_hub_username
# Password: your_docker_hub_password
```

## Step 2: Build and Push Docker Images

### 2.1 Build Backend Image

```powershell
# Navigate to project root
cd c:\Users\thear\OneDrive\Documents\Desktop\industrial_symbiosis-main

# Build backend image (replace USERNAME with your Docker Hub username)
docker build -t YOUR_USERNAME/industrial-symbiosis-backend:latest -f Dockerfile .

# Example:
docker build -t johndoe/industrial-symbiosis-backend:latest -f Dockerfile .
```

### 2.2 Build Python Worker Image

```powershell
docker build -t YOUR_USERNAME/industrial-symbiosis-worker:latest -f python_worker/Dockerfile .

# Example:
docker build -t johndoe/industrial-symbiosis-worker:latest -f python_worker/Dockerfile .
```

### 2.3 Push to Docker Hub

```powershell
# Push backend
docker push YOUR_USERNAME/industrial-symbiosis-backend:latest

# Push worker
docker push YOUR_USERNAME/industrial-symbiosis-worker:latest
```

**Verify on Docker Hub**: Visit https://hub.docker.com/repositories

---

## Step 3: Create AWS EC2 Instance

### 3.1 Launch Instance

1. Go to https://console.aws.amazon.com
2. Navigate to **EC2 Dashboard**
3. Click **Launch Instances**

### 3.2 Configure Instance

| Setting | Value |
|---------|-------|
| **Name** | industrial-symbiosis-prod |
| **AMI** | Ubuntu Server 24.04 LTS (Free tier) |
| **Instance Type** | t2.micro (Free tier eligible) |
| **Key Pair** | Create new: `prod-key` (saves as .pem file) |
| **Security Group** | Create new: `industrial-symbiosis-sg` |
| **Storage** | 30 GB (free tier) |

### 3.3 Security Group Rules

After creating security group, add inbound rules:

| Type | Protocol | Port | Source |
|------|----------|------|--------|
| SSH | TCP | 22 | Your IP (for management) |
| HTTP | TCP | 80 | 0.0.0.0/0 (anyone) |
| HTTPS | TCP | 443 | 0.0.0.0/0 (anyone) |
| PostgreSQL | TCP | 5432 | Custom: Security Group (internal only) |

**Note**: For production, use security groups to restrict PostgreSQL to backend only

### 3.4 Launch & Connect

1. Click **Launch Instance**
2. Wait for "running" status
3. Click on instance → **Connect**
4. Use EC2 Instance Connect or download key pair

---

## Step 4: Setup Docker on EC2

### 4.1 Connect to Instance

**Using EC2 Instance Connect (easiest)**:
- Instance Dashboard → Click instance → Connect tab → Click "Connect"

**Using SSH/PuTTY**:
```powershell
# On Windows PowerShell
ssh -i "prod-key.pem" ubuntu@your-instance-public-ip

# Or with PuTTY (convert .pem to .ppk first)
```

### 4.2 Install Docker

```bash
# Update system
sudo apt update
sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add ubuntu user to docker group (so you don't need sudo)
sudo usermod -aG docker ubuntu
newgrp docker

# Install Docker Compose
sudo apt install -y docker-compose

# Verify installation
docker --version
docker-compose --version
```

### 4.3 Login to Docker Hub

```bash
docker login
# Enter Docker Hub credentials
```

---

## Step 5: Deploy Application

### 5.1 Create docker-compose.prod.yml

```bash
cd ~
mkdir industrial-symbiosis
cd industrial-symbiosis
```

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    container_name: industrial-symbiosis-db
    restart: always
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: industrial_symbiosis
    volumes:
      - db_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - app-network

  python-worker:
    image: YOUR_USERNAME/industrial-symbiosis-worker:latest
    container_name: industrial-symbiosis-worker
    restart: always
    environment:
      FLASK_ENV: production
      PORT: 5000
    depends_on:
      db:
        condition: service_healthy
    networks:
      - app-network
    volumes:
      - ./uploads:/app/uploads

  backend:
    image: YOUR_USERNAME/industrial-symbiosis-backend:latest
    container_name: industrial-symbiosis-backend
    restart: always
    ports:
      - "80:8080"
    environment:
      PORT: 8080
      DATABASE_URL: "host=db port=5432 user=postgres password=${DB_PASSWORD} dbname=industrial_symbiosis sslmode=disable"
      PYTHON_WORKER_URL: "http://python-worker:5000"
      UPLOAD_DIR: "./uploads"
      GEMINI_API_KEY: "${GEMINI_API_KEY}"
      ENV: production
    depends_on:
      db:
        condition: service_healthy
      python-worker:
        condition: service_started
    networks:
      - app-network
    volumes:
      - ./uploads:/app/uploads

volumes:
  db_data:

networks:
  app-network:
    driver: bridge
```

### 5.2 Create .env File

```bash
# On EC2, create .env file
cat > .env <<EOF
DB_PASSWORD=YourSecurePasswordHere123!
GEMINI_API_KEY=your-gemini-api-key-here
EOF
```

**⚠️ Security Note**: In production, use AWS Secrets Manager instead of .env files.

### 5.3 Start Application

```bash
# Pull latest images
docker-compose -f docker-compose.prod.yml pull

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Check status
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f backend
```

---

## Step 6: Configure Domain & SSL (Optional)

### 6.1 Point Domain to EC2

1. Get EC2 **Public IP** or **Elastic IP**
2. Go to your domain registrar (GoDaddy, Namecheap, etc.)
3. Update A record to point to EC2 public IP

### 6.2 Setup SSL Certificate (Free with Let's Encrypt)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --standalone -d your-domain.com

# Update docker-compose to bind to HTTPS if using reverse proxy
```

### 6.3 Setup Nginx Reverse Proxy (Recommended)

```bash
# Install Nginx
sudo apt install -y nginx

# Create config file
sudo nano /etc/nginx/sites-available/default
```

Add this configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# If using HTTPS:
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

Then:
```bash
# Test Nginx config
sudo nginx -t

# Enable and restart
sudo systemctl restart nginx
sudo systemctl enable nginx
```

---

## Step 7: Monitoring & Maintenance

### 7.1 Check Application Status

```bash
# SSH into EC2
ssh -i prod-key.pem ubuntu@your-instance-ip

# Check running containers
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f python-worker
docker-compose -f docker-compose.prod.yml logs -f db
```

### 7.2 Update Application

When you make changes locally:

```powershell
# On your local machine
# 1. Make code changes
# 2. Test locally with: npm run dev

# 3. Rebuild Docker images
docker build -t YOUR_USERNAME/industrial-symbiosis-backend:latest -f Dockerfile .
docker build -t YOUR_USERNAME/industrial-symbiosis-worker:latest -f python_worker/Dockerfile .

# 4. Push to Docker Hub
docker push YOUR_USERNAME/industrial-symbiosis-backend:latest
docker push YOUR_USERNAME/industrial-symbiosis-worker:latest

# 5. SSH into EC2 and pull latest
ssh -i prod-key.pem ubuntu@your-instance-ip
cd industrial-symbiosis
docker-compose -f docker-compose.prod.yml pull
docker-compose -f docker-compose.prod.yml up -d
```

### 7.3 Backup Database

```bash
# On EC2
docker-compose -f docker-compose.prod.yml exec db pg_dump -U postgres industrial_symbiosis > backup_$(date +%Y%m%d_%H%M%S).sql
```

### 7.4 Scale Resources

If you need more capacity:
1. **Stop application**: `docker-compose -f docker-compose.prod.yml down`
2. **Stop instance**: AWS Console → Stop Instance
3. **Change instance type**: Right-click → Instance Settings → Change Instance Type
4. **Start and resume**: Select t2.medium or larger
5. **Start services**: `docker-compose -f docker-compose.prod.yml up -d`

---

## Troubleshooting

### Backend can't connect to database

```bash
docker-compose -f docker-compose.prod.yml logs db
docker-compose -f docker-compose.prod.yml ps
```

**Solution**: Make sure `depends_on` has `service_healthy` condition

### Container exits immediately

```bash
# Check logs
docker-compose -f docker-compose.prod.yml logs backend

# Restart
docker-compose -f docker-compose.prod.yml restart backend
```

### Port already in use

```bash
# Find what's using port 80
sudo lsof -i :80

# Or for Docker
docker ps
docker stop container-id
```

### Out of storage

```bash
# Check disk usage
df -h

# Clean up Docker
docker system prune -a --volumes

# Or expand EBS volume via AWS Console
```

---

## Cost Estimation (AWS Free Tier)

- **EC2 t2.micro**: Free for 12 months (750 hours/month)
- **RDS**: Not needed (using Docker PostgreSQL)
- **Data transfer**: Free (within AWS)
- **Elastic IP**: Free if associated with running instance

**After free tier**: ~$10-15/month

---

## Production Best Practices Checklist

- [ ] Use AWS Secrets Manager for sensitive data (not .env files)
- [ ] Enable CloudWatch monitoring
- [ ] Setup auto-restart for containers
- [ ] Configure daily backups
- [ ] Use Elastic IP so IP doesn't change on restart
- [ ] Setup security groups properly (least privilege)
- [ ] Enable AWS VPC flow logs
- [ ] Use CloudFront CDN for static files
- [ ] Setup health checks and alerts
- [ ] Document deployment process
- [ ] Practice disaster recovery/restore

---

## Quick Reference Commands

```bash
# SSH into instance
ssh -i prod-key.pem ubuntu@your-instance-ip

# Docker management
docker-compose -f docker-compose.prod.yml up -d    # Start
docker-compose -f docker-compose.prod.yml down     # Stop
docker-compose -f docker-compose.prod.yml ps       # Status
docker-compose -f docker-compose.prod.yml logs -f  # Logs

# Database access
docker-compose -f docker-compose.prod.yml exec db psql -U postgres

# View specific service
docker-compose -f docker-compose.prod.yml logs backend
```

---

## Next Steps

1. ✅ Create Docker Hub account
2. ✅ Build and push images
3. ✅ Create EC2 instance
4. ✅ SSH into EC2 and install Docker
5. ✅ Deploy application
6. ✅ Test application
7. ✅ Setup domain/SSL (optional)
8. ✅ Monitor and maintain

**Need help?** Check AWS documentation or reply with specific errors!
