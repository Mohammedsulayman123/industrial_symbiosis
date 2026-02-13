# Environment Variables Reference

Complete guide to all environment variables used in the production deployment.

---

## Docker Hub / Registry Variables

### `DOCKER_USERNAME`
- **What it is**: Your Docker Hub username
- **Example**: `johndoe`
- **Where used**: docker-compose.prod.yml image names
- **Required for**: Pulling images from Docker Hub
- **How to get**: https://hub.docker.com → Account Settings

```yaml
# In docker-compose.prod.yml:
image: ${DOCKER_USERNAME}/industrial-symbiosis-backend:latest
```

---

## Database Variables

### `DB_PASSWORD`
- **What it is**: PostgreSQL password for `postgres` user
- **Example**: `MySecure!Pass123`
- **Minimum length**: 8 characters
- **Requirements**: Use special characters for security
- **Never**: Don't use default like `postgres`
- **Security**: Keep this secret, don't commit to Git

```bash
# Usage in docker-compose.prod.yml:
environment:
  POSTGRES_PASSWORD: ${DB_PASSWORD}
  DATABASE_URL: "host=db port=5432 user=postgres password=${DB_PASSWORD} ..."
```

---

## API & Authentication

### `GEMINI_API_KEY`
- **What it is**: Google Gemini API key for AI features
- **How to get**: 
  1. Go to https://makersuite.google.com/app/apikey
  2. Click "Create API Key"
  3. Copy the key
- **Format**: Usually starts with `AIza...`
- **Usage**: Extracted/classification/reasoning
- **Cost**: Free tier includes usage limits
- **Security**: Keep this secret, never share
- **Rotating**: Can generate new keys anytime

```bash
# Usage in docker-compose.prod.yml:
environment:
  GEMINI_API_KEY: ${GEMINI_API_KEY}
```

---

## Backend Configuration

### `PORT`
- **What it is**: Port the backend server listens on
- **Default**: `8080`
- **In Docker**: Should always be `8080` (internal container port)
- **Mapping**: Docker maps internal 8080 → external 80 (HTTP)

```yaml
# Internal port (inside container)
ports:
  - "80:8080"  # Maps external:internal

environment:
  PORT: 8080
```

### `DATABASE_URL`
- **What it is**: PostgreSQL connection string
- **Format**: `host=<hostname> port=<port> user=<user> password=<password> dbname=<database> sslmode=disable`
- **For Docker**: Use service name `db` instead of localhost

```
# Local development
DATABASE_URL=host=localhost port=5432 user=postgres password=postgres dbname=industrial_symbiosis sslmode=disable

# Docker
DATABASE_URL=host=db port=5432 user=postgres password=${DB_PASSWORD} dbname=industrial_symbiosis sslmode=disable
```

### `PYTHON_WORKER_URL`
- **What it is**: URL to reach Python worker service
- **Format**: `http://service-name:port`
- **For Docker**: Use service name `python-worker`
- **Port**: Flask default is `5000`

```
# Local development
PYTHON_WORKER_URL=http://localhost:5000

# Docker
PYTHON_WORKER_URL=http://python-worker:5000
```

### `UPLOAD_DIR`
- **What it is**: Directory to store uploaded files
- **Default**: `./uploads`
- **Note**: Shared volume across containers
- **Persistence**: Uses Docker volume `./uploads:/app/uploads`

```yaml
volumes:
  - ./uploads:/app/uploads
```

### `ENV`
- **What it is**: Application environment
- **Values**: `production` or `development`
- **Effects**: 
  - Production: Release mode, no debug logging
  - Development: Debug mode, detailed logging

```
ENV=production
```

### `GIN_MODE`
- **What it is**: Gin framework mode (Go backend)
- **Values**: `release` (production) or `debug`
- **Auto set** by `ENV` variable

```
# If not set explicitly, backend sets based on ENV
GIN_MODE=release  (if ENV=production)
GIN_MODE=debug    (if ENV=development)
```

---

## Python Worker Configuration

### `FLASK_ENV`
- **What it is**: Flask environment mode
- **Values**: `production` or `development`
- **In Production**: Always `production`

```yaml
environment:
  FLASK_ENV: production
```

### `FLASK_APP` (optional)
- **What it is**: Flask application module
- **Default**: Auto-detected as `app.py`
- **Usually not needed**

---

## Docker Compose Specific

### Environment File Location
```
# Docker Compose looks for .env in current directory
~/industrial-symbiosis/.env
```

### Format
```dotenv
# Each line: KEY=VALUE
DB_PASSWORD=MyPassword123
GEMINI_API_KEY=AIzaSyD...
DOCKER_USERNAME=johndoe

# Comments start with #
# Blank lines are ignored

# No quotes needed (usually)
DB_PASSWORD=Password123  ✓
DB_PASSWORD="Password123"  ✓ (also works)
```

### Usage
```bash
# Automatic (docker-compose reads .env file)
docker-compose -f docker-compose.prod.yml up -d

# Manual (set on command line)
docker-compose -f docker-compose.prod.yml up -d \
  -e DB_PASSWORD=MyPass123 \
  -e GEMINI_API_KEY=AIzaSy...

# From different file
docker-compose -f docker-compose.prod.yml --env-file .env.staging up -d
```

---

## Complete .env.production Example

```dotenv
# Docker Hub Configuration
DOCKER_USERNAME=johndoe

# Database
DB_PASSWORD=SecurePassword123!@#

# APIs
GEMINI_API_KEY=AIzaSyD1234567890ABCDEF_1234567890

# Backend
PORT=8080
PYTHON_WORKER_URL=http://python-worker:5000
UPLOAD_DIR=./uploads
ENV=production

# Optional
GIN_MODE=release
FLASK_ENV=production
```

---

## Step-by-Step Setup

### 1. On Your Local Machine

```powershell
# Navigate to project
cd c:\Users\thear\OneDrive\Documents\Desktop\industrial_symbiosis-main

# Create .env (if not exists)
# Copy from .env.example or create new

# Content:
# PORT=8080
# GIN_MODE=debug
# GEMINI_API_KEY=AIzaSyD...
```

### 2. Build and Push (Local)

```powershell
# Login to Docker Hub
docker login

# Build with your username
.\build-and-push.ps1 -Username YOUR_DOCKER_USERNAME
```

### 3. On EC2 After SSH

```bash
# Create .env for production
cat > ~/.env.production <<EOF
DOCKER_USERNAME=YOUR_USERNAME
DB_PASSWORD=SecurePassword123!
GEMINI_API_KEY=your-key-here
EOF

# Load variables
export $(cat ~/.env.production | xargs)

# Start services
docker-compose -f docker-compose.prod.yml up -d
```

---

## Secrets Management (Best Practices)

### Development (.env file)
```bash
# ✅ OK for development
DB_PASSWORD=dev123

# In .gitignore
echo ".env" >> .gitignore
```

### Production (AWS)

**Option 1: Environment File**
```bash
# Store .env.production outside of Git
# SSH copy to EC2
scp -i key.pem .env.production ubuntu@instance:/home/ubuntu/industrial-symbiosis/
```

**Option 2: AWS Secrets Manager** (more secure)
```bash
# Store in AWS Secrets Manager
aws secretsmanager create-secret --name industrial-symbiosis/db-password --secret-string "password"

# Retrieve
aws secretsmanager get-secret-value --secret-id industrial-symbiosis/db-password
```

**Option 3: Environment Variables** (via SSH)
```bash
# Set directly in container
docker-compose -f docker-compose.prod.yml up -d \
  -e DB_PASSWORD=${AWS_RETRIEVED_PASSWORD}
```

---

## Validation Checklist

Before running `docker-compose up -d`, verify:

- [ ] All variables in `.env` are set
- [ ] No empty values (e.g., `GEMINI_API_KEY=`)
- [ ] `DB_PASSWORD` is 8+ characters
- [ ] `DOCKER_USERNAME` matches your Docker Hub username
- [ ] `GEMINI_API_KEY` starts with `AIza`
- [ ] File permissions allow reading `.env`
- [ ] `.env` is in same directory as `docker-compose.prod.yml`
- [ ] Variables don't have trailing spaces

```bash
# Verify file exists and is readable
cat .env
echo $DOCKER_USERNAME
```

---

## Troubleshooting

### "Cannot find image: johndoe/industrial-symbiosis-backend"
- ❌ Wrong username in docker-compose.yml
- ✅ Fix: Update `${DOCKER_USERNAME}` in .env
- ✅ Fix: Ensure images exist on Docker Hub

### "database password authentication failed"
- ❌ Wrong `DB_PASSWORD` value
- ✅ Fix: Check `.env` matches docker-compose.prod.yml
- ✅ Fix: Regenerate containers: `docker-compose down -v && docker-compose up -d`

### "GEMINI_API_KEY not recognized"
- ❌ API key expired or wrong
- ✅ Fix: Generate new key at https://makersuite.google.com/app/apikey
- ✅ Fix: Update `.env` and restart container

### "PORT already in use"
- ❌ Another service using port 80
- ✅ Fix: Change port mapping in docker-compose.yml: `"8080:8080"`
- ✅ Fix: Stop other services using the port

---

## Environment Variable References

- [Docker Compose Environment Variables](https://docs.docker.com/compose/env-file/)
- [Gin Framework Environment](https://github.com/gin-gonic/gin#debug--release-mode)
- [Flask Configuration](https://flask.palletsprojects.com/en/latest/config/)
- [PostgreSQL Connection String](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNSTRING)
- [Google Gemini API](https://ai.google.dev/)
