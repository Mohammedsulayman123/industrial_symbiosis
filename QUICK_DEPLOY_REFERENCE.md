# 🚀 Quick Deployment Reference Card

Print this out or bookmark it!

---

## The 5-Step Deployment Process

### Step 1️⃣ Docker Hub Setup (5 min)
```
1. Go to https://hub.docker.com
2. Create account → verify email
3. Create 2 repos:
   - industrial-symbiosis-backend
   - industrial-symbiosis-worker
4. Save your username
```

### Step 2️⃣ Build & Push (10 min)
```powershell
# Windows PowerShell in project directory
docker login
.\build-and-push.ps1 -Username YOUR_USERNAME
# or manually:
docker build -t YOUR_USERNAME/industrial-symbiosis-backend:latest -f Dockerfile .
docker push YOUR_USERNAME/industrial-symbiosis-backend:latest
docker build -t YOUR_USERNAME/industrial-symbiosis-worker:latest -f python_worker/Dockerfile .
docker push YOUR_USERNAME/industrial-symbiosis-worker:latest
```

### Step 3️⃣ EC2 Setup (10 min)
```
1. AWS Console → EC2 → Launch Instances
2. Choose: Ubuntu 24.04 LTS, t2.micro, 30GB storage
3. Create key pair: prod-key.pem
4. Create security group: Allow SSH, HTTP, HTTPS
5. Launch → Wait for "running"
6. Copy Public IP
```

### Step 4️⃣ Install Docker (5 min)
```bash
# SSH into EC2 (Windows PowerShell)
ssh -i prod-key.pem ubuntu@YOUR_PUBLIC_IP

# On EC2 (paste this):
sudo apt update && sudo apt install -y docker.io docker-compose
sudo usermod -aG docker ubuntu
newgrp docker
```

### Step 5️⃣ Deploy App (5 min)
```bash
# On EC2, create directory
mkdir -p ~/industrial-symbiosis
cd ~/industrial-symbiosis

# Create .env
cat > .env <<EOF
DOCKER_USERNAME=YOUR_USERNAME
DB_PASSWORD=YourSecurePassword123!
GEMINI_API_KEY=your-gemini-key
EOF

# Login and start
docker login
docker-compose -f docker-compose.prod.yml pull
docker-compose -f docker-compose.prod.yml up -d

# Verify
docker-compose -f docker-compose.prod.yml ps
```

---

## Essential Commands

### Local Machine
```powershell
# Build & Push
.\build-and-push.ps1 -Username YOUR_USERNAME

# Or manually build
docker build -t YOUR_USERNAME/industrial-symbiosis-backend:latest -f Dockerfile .
docker push YOUR_USERNAME/industrial-symbiosis-backend:latest
```

### On EC2
```bash
# Connect
ssh -i prod-key.pem ubuntu@YOUR_IP

# Status
docker-compose -f docker-compose.prod.yml ps

# Logs
docker-compose -f docker-compose.prod.yml logs -f backend

# Restart
docker-compose -f docker-compose.prod.yml restart backend

# Stop
docker-compose -f docker-compose.prod.yml down

# Database
docker-compose -f docker-compose.prod.yml exec db psql -U postgres
```

---

## Environment Variables (.env)

```bash
# Required
DOCKER_USERNAME=your_username              # Docker Hub username
DB_PASSWORD=SecurePassword123!             # PostgreSQL password (8+ chars)
GEMINI_API_KEY=AIzaSyD1234...              # Google Gemini API key

# Auto-configured
PYTHON_WORKER_URL=http://python-worker:5000
DATABASE_URL=host=db port=5432 user=postgres password=${DB_PASSWORD} ...
UPLOAD_DIR=./uploads
PORT=8080
ENV=production
```

---

## Access Points

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend/Backend | `http://YOUR_EC2_IP` | Main application |
| API Health | `http://YOUR_EC2_IP/health` | Backend status |
| Worker Health | `http://YOUR_EC2_IP:5000/health` | Worker status |
| Database | Connect via SSH | PostgreSQL 5432 |

---

## File Structure

```
industrial-symbiosis/
├── Dockerfile                    # Backend multi-stage build
├── python_worker/
│   └── Dockerfile               # Worker build
├── docker-compose.yml            # Local development
├── .env.docker                   # Docker env template
├── AWS_DEPLOYMENT.md             # Full guide
├── DEPLOYMENT_CHECKLIST.md       # Step-by-step
├── DOCKER_SETUP.md              # Docker reference
└── ENV_VARIABLES.md             # Variable reference

# On EC2:
~/industrial-symbiosis/
├── docker-compose.prod.yml      # Production compose (auto-created)
└── .env                         # Secrets (created manually)
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Container exited" | `docker-compose logs backend` |
| "Can't connect to database" | `docker-compose restart db` |
| "Image not found" | Check `${DOCKER_USERNAME}` in .env |
| "Port already in use" | Change docker-compose.yml ports |
| "Permission denied" | `sudo usermod -aG docker ubuntu` |
| "Docker not running" | Restart Docker or EC2 instance |

---

## Update Deployment

```powershell
# 1. Make changes locally
# 2. Test: npm run dev
# 3. Rebuild and push:
.\build-and-push.ps1 -Username YOUR_USERNAME

# 4. On EC2:
ssh -i prod-key.pem ubuntu@YOUR_IP
cd ~/industrial-symbiosis
docker-compose -f docker-compose.prod.yml pull
docker-compose -f docker-symbiosis-main down
docker-compose -f docker-compose.prod.yml up -d
```

---

## Quick Facts

- **Cost**: Free for 12 months (AWS free tier)
- **After**: ~$11/month (t2.micro)
- **Build time**: ~5-10 minutes
- **Deployment time**: ~2-3 minutes
- **Downtime**: ~30 seconds on updates

---

## Helpful Links

- 📖 Docker Hub: https://hub.docker.com
- ☁️ AWS Console: https://console.aws.amazon.com
- 🔑 Gemini API: https://makersuite.google.com/app/apikey
- 📚 Full Guide: See `AWS_DEPLOYMENT.md`
- ✅ Checklist: See `DEPLOYMENT_CHECKLIST.md`

---

## Support Commands

```bash
# EC2 Info
uname -a                          # OS info
df -h                             # Disk space
docker stats                      # Resource usage
systemctl status docker           # Docker service status

# Database
docker-compose exec db psql -U postgres -d industrial_symbiosis
SELECT * FROM users LIMIT 1;
\dt                               # List tables
\q                                # Exit

# Logs (troubleshoot)
docker-compose logs --tail=50 backend     # Last 50 lines
docker-compose logs -f python-worker      # Follow mode
tail -f ~/.docker/containers/.../output   # Raw logs
```

---

🎉 **You're ready to deploy!**

Start with the DEPLOYMENT_CHECKLIST.md for step-by-step instructions.
