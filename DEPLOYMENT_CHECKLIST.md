# 🚀 Deployment Checklist - Step by Step

Complete deployment of Industrial Symbiosis to AWS EC2 in 5 phases.

---

## Phase 1: Prepare Docker Hub (5 minutes)

- [ ] Go to https://hub.docker.com
- [ ] Create free account (or login)
- [ ] Verify email
- [ ] Create 2 repositories:
  - [ ] `industrial-symbiosis-backend` (public)
  - [ ] `industrial-symbiosis-worker` (public)
- [ ] Note your Docker Hub username for later

**Example**: `username/industrial-symbiosis-backend`

---

## Phase 2: Build and Push Images (10 minutes)

On your **local Windows machine**:

```powershell
# Step 1: Open PowerShell in project directory
cd c:\Users\thear\OneDrive\Documents\Desktop\industrial_symbiosis-main

# Step 2: Login to Docker Hub
docker login
# Enter your Docker Hub username and password/token

# Step 3: Build and push (replace USERNAME)
.\build-and-push.ps1 -Username YOUR_DOCKER_USERNAME

# Example:
.\build-and-push.ps1 -Username johndoe
```

**What happens**:
- ✅ Backend image built and pushed
- ✅ Worker image built and pushed
- ✅ All available on Docker Hub

**Verify**: Visit `https://hub.docker.com/r/YOUR_USERNAME`

---

## Phase 3: Create AWS EC2 Instance (10 minutes)

### 3.1 Launch Instance

```
1. Go to AWS Console: https://console.aws.amazon.com
2. Search for "EC2" → click EC2
3. Click "Instances" → "Launch Instances"
```

### 3.2 Configure

| Setting | Value |
|---------|-------|
| Name | industrial-symbiosis-prod |
| AMI | Ubuntu Server 24.04 LTS |
| Instance Type | t2.micro (free tier) |
| Key Pair | Create new → `prod-key` |
| Storage | 30 GB |

### 3.3 Security Group

Click "Edit" next to security group:

```
Inbound Rules:
- SSH (22):      0.0.0.0/0  (restrict to your IP for security)
- HTTP (80):     0.0.0.0/0
- HTTPS (443):   0.0.0.0/0
```

### 3.4 Launch

- [ ] Click **Launch Instance**
- [ ] ⏳ Wait for "running" status (1-2 minutes)
- [ ] Note the **Public IP** (e.g., `54.123.456.789`)

---

## Phase 4: Setup Docker on EC2 (5 minutes)

### 4.1 Connect to Instance

**Option A** (Easiest - Web Browser):
1. Click on your instance
2. Click "Connect" tab
3. Click "EC2 Instance Connect" → "Connect"

**Option B** (SSH):
```powershell
# Windows PowerShell
ssh -i C:\path\to\prod-key.pem ubuntu@YOUR_PUBLIC_IP
```

### 4.2 Run Setup Script

```bash
# Paste this single command in the EC2 terminal:

curl -fsSL https://raw.githubusercontent.com/yourusername/industrial-symbiosis/main/aws-setup.sh | bash

# OR manually:
sudo apt update && sudo apt install -y docker.io docker-compose
sudo usermod -aG docker ubuntu
newgrp docker
```

**Wait for**: ✅ Docker and Docker Compose installed

---

## Phase 5: Deploy Application (5 minutes)

On the **EC2 instance** (in the terminal):

### 5.1 Create Configuration

```bash
# Move to app directory
mkdir -p ~/industrial-symbiosis
cd ~/industrial-symbiosis

# Create docker-compose file (copy from AWS_DEPLOYMENT.md)
# Or if setup script created it, verify it exists:
ls -la docker-compose.prod.yml
```

### 5.2 Create .env File

```bash
# Create .env with your credentials
cat > .env <<EOF
DOCKER_USERNAME=YOUR_DOCKER_USERNAME
DB_PASSWORD=YourSecurePassword123!
GEMINI_API_KEY=your-gemini-api-key-here
EOF

# Verify it was created
cat .env
```

**Important**: Replace with your actual values!

### 5.3 Login to Docker Hub

```bash
docker login
# Enter Docker Hub username and password/token
```

### 5.4 Start Application

```bash
# Pull latest images
docker-compose -f docker-compose.prod.yml pull

# Start all services
docker-compose -f docker-compose.prod.yml up -d

# Verify all containers running
docker-compose -f docker-compose.prod.yml ps

# Should show:
# NAME                                    STATUS
# industrial-symbiosis-db                 Up (healthy)
# industrial-symbiosis-worker             Up (healthy)
# industrial-symbiosis-backend            Up (healthy)
```

### 5.5 Test Application

```bash
# Test from EC2 machine
curl http://localhost:8080/health

# Should return:
# {"status":"healthy"}
```

---

## Phase 6: Post-Deployment Verification

### 6.1 Access Application

In your browser:
```
http://YOUR_EC2_PUBLIC_IP
```

**Expected**: See Industrial Symbiosis login page

### 6.2 Check Logs

```bash
# Backend logs
docker-compose -f docker-compose.prod.yml logs backend

# Worker logs
docker-compose -f docker-compose.prod.yml logs python-worker

# Database logs
docker-compose -f docker-compose.prod.yml logs db
```

### 6.3 Verify Database

```bash
# Connect to database
docker-compose -f docker-compose.prod.yml exec db psql -U postgres -d industrial_symbiosis

# Run query
SELECT * FROM users LIMIT 1;
\q  # to exit
```

---

## Troubleshooting

### "Container exited with error"

```bash
# View logs
docker-compose -f docker-compose.prod.yml logs backend

# Restart container
docker-compose -f docker-compose.prod.yml restart backend
```

### "Cannot connect to database"

```bash
# Check if database is healthy
docker-compose -f docker-compose.prod.yml ps
# Look for "Up (healthy)" status

# If not healthy, check logs
docker-compose -f docker-compose.prod.yml logs db

# Restart database
docker-compose -f docker-compose.prod.yml restart db
sleep 10
docker-compose -f docker-compose.prod.yml restart backend
```

### "Permission denied" errors

```bash
# Add ubuntu to docker group
sudo usermod -aG docker ubuntu

# Apply new group
newgrp docker

# Verify
docker ps
```

### "Images not found"

```bash
# Make sure you're using correct image names
# Check your docker-compose.prod.yml has:
# image: YOUR_USERNAME/industrial-symbiosis-backend:latest

# Also verify images exist on Docker Hub:
# https://hub.docker.com/r/YOUR_USERNAME
```

---

## Update Application

When you make code changes and want to deploy:

**On local machine**:
```powershell
# Make code changes
# Test locally: npm run dev
# Build and push
.\build-and-push.ps1 -Username YOUR_USERNAME
```

**On EC2**:
```bash
cd ~/industrial-symbiosis

# Pull latest images
docker-compose -f docker-compose.prod.yml pull

# Restart services
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d

# Verify
docker-compose -f docker-compose.prod.yml ps
```

---

## Cost Tracking

**First 12 months (Free Tier)**:
- EC2 t2.micro: FREE (750 hours/month)
- Data transfer: FREE
- Total: **$0**

**After 12 months**:
- EC2 t2.micro: ~$10/month
- Data transfer: ~$1/month
- Total: **~$11/month**

To reduce costs:
- Stop instance when not using (saves $)
- Use t2.micro (cheapest)
- Delete unused volumes

---

## Security Checklist

- [ ] Changed database password from default
- [ ] Set GEMINI_API_KEY from environment
- [ ] Security group allows SSH only from your IP
- [ ] Don't commit .env to Git
- [ ] Enable CloudWatch monitoring
- [ ] Backup database regularly
- [ ] Use HTTPS with SSL certificate (Let's Encrypt)
- [ ] Enable VPC Flow Logs
- [ ] Keep Docker images updated

---

## Helpful Commands

```bash
# SSH into EC2
ssh -i prod-key.pem ubuntu@YOUR_IP

# View container status
docker-compose -f docker-compose.prod.yml ps

# View logs (follow mode)
docker-compose -f docker-compose.prod.yml logs -f

# Restart specific service
docker-compose -f docker-compose.prod.yml restart backend

# Stop everything
docker-compose -f docker-compose.prod.yml down

# Remove all data (warning: deletes database!)
docker-compose -f docker-compose.prod.yml down -v

# Backup database
docker-compose -f docker-compose.prod.yml exec db pg_dump -U postgres industrial_symbiosis > backup.sql

# Monitor resource usage
docker stats
```

---

## Need Help?

- 📖 Full guide: See `AWS_DEPLOYMENT.md`
- 🐛 Debug: Check `docker-compose -f docker-compose.prod.yml logs`
- 💬 Docker Help: https://docs.docker.com/
- ☁️ AWS Help: https://docs.aws.amazon.com/

---

## Summary Timing

| Phase | Time | Status |
|-------|------|--------|
| Prepare Docker Hub | 5 min | ✅ |
| Build & Push Images | 10 min | ⏳ |
| Create EC2 Instance | 10 min | ⏳ |
| Setup Docker | 5 min | ⏳ |
| Deploy App | 5 min | ⏳ |
| **Total** | **~35 min** | ⏳ |

**You're ready to go! 🚀**
