# Docker Setup Guide

## Overview

This project is containerized with Docker for easy deployment. The setup includes:
- **Backend (Go)**: Multi-stage build with embedded frontend
- **Python Worker**: Document parser service
- **PostgreSQL**: Database service
- **Networking**: Services communicate via Docker network

## Prerequisites

- Docker 20.10+
- Docker Compose 2.0+

## Quick Start

### 1. Set Up Environment Variables

```bash
# Copy and customize the Docker environment file
cp .env.docker .env
```

**Important**: Edit `.env` and replace `GEMINI_API_KEY` with your actual API key.

### 2. Build and Run All Services

```bash
# Build images and start all services
docker-compose up -d

# Check if all services are running
docker-compose ps

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs backend
docker-compose logs python-worker
docker-compose logs db
```

### 3. Access the Application

- **Frontend/Backend**: http://localhost:8080
- **API Documentation**: http://localhost:8080/api (depends on your backend setup)
- **Python Worker Health**: http://localhost:5000/health

## Building Docker Images

### Build Specific Images

```bash
# Build backend image only
docker build -t industrial-symbiosis:backend -f Dockerfile .

# Build Python worker image only
docker build -t industrial-symbiosis:worker -f python_worker/Dockerfile .

# Build with custom tags
docker build -t industrial-symbiosis:backend-v1.0 -f Dockerfile .
```

### Build All Images via Docker Compose

```bash
# Build without caching (clean build)
docker-compose build --no-cache

# Build specific service
docker-compose build backend
docker-compose build python-worker
```

## Deployment

### Production Checklist

- [ ] Set `GEMINI_API_KEY` in `.env`
- [ ] Update any production-specific environment variables
- [ ] Ensure PostgreSQL password is changed from default (`postgres`)
- [ ] Use a production database (not sqlite)
- [ ] Configure proper logging
- [ ] Set up health checks monitoring
- [ ] Configure backup strategy for `db_data` volume

### Docker Secrets (for Production)

For sensitive data in production, use Docker secrets instead of .env:

```bash
# Create secret
echo "your-gemini-api-key" | docker secret create gemini_key -

# Update docker-compose.yml to use secrets
```

### Production docker-compose Override

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'
services:
  backend:
    restart: always
    environment:
      GIN_MODE: release
  python-worker:
    restart: always
  db:
    restart: always
```

Run with:
```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## Container Management

### Stop Services

```bash
# Stop all services (keeps data)
docker-compose down

# Stop and remove all data
docker-compose down -v
```

### View Logs

```bash
# All logs
docker-compose logs

# Follow logs from all services
docker-compose logs -f

# Last 50 lines from backend
docker-compose logs -f --tail=50 backend

# Real-time logs
docker-compose logs -f
```

### Execute Commands in Containers

```bash
# Run command in backend container
docker-compose exec backend /bin/sh

# Run command in Python worker
docker-compose exec python-worker /bin/bash

# Run command in database
docker-compose exec db psql -U postgres -d industrial_symbiosis
```

### Database Access

```bash
# Connect to PostgreSQL
docker-compose exec db psql -U postgres -d industrial_symbiosis

# Useful commands:
# \dt                          - List all tables
# \d+ industry_profiles        - Describe table
# SELECT * FROM users LIMIT 5; - Query data
# \q                           - Quit psql
```

## Troubleshooting

### Backend Can't Connect to Database

```bash
# Check if database is healthy
docker-compose exec db pg_isready -U postgres

# View database logs
docker-compose logs db

# Restart database
docker-compose restart db
```

### Python Worker Connection Issues

```bash
# Check worker logs
docker-compose logs python-worker

# Test worker health
curl http://localhost:5000/health

# Restart worker
docker-compose restart python-worker
```

### Port Already in Use

```bash
# Change port mappings in docker-compose.yml
# Or kill process using the port:

# On Windows PowerShell:
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# On Linux/Mac:
lsof -i :8080
kill -9 <PID>
```

### Build Issues

```bash
# Clear Docker cache
docker system prune -a

# Rebuild without cache
docker-compose build --no-cache

# Check disk space
docker system df
```

### Volume Permissions

```bash
# If uploads directory has permission issues:
docker-compose exec backend chmod -R 755 ./uploads
```

## Network Communication

Services communicate via the `app-network` bridge:

```
docker network ls
docker network inspect industrial_symbiosis-main_app-network
```

## Performance Optimization

### Reduce Image Size

1. **Backend**: Multi-stage build (already implemented)
   - Builder stage: ~2GB (discarded)
   - Runtime stage: ~10MB

2. **Python Worker**: Use slim base image
   - Current: `python:3.11-slim` (~170MB)
   - Alternative: `python:3.11-alpine` (~50MB) - requires system dependencies

### Build Optimization

```dockerfile
# Leverage layer caching
COPY go.mod go.sum ./
RUN go mod download
COPY . .
```

## Development vs Production

### Development Mode
```yaml
# Use volumes for hot reload
volumes:
  - ./:/app
# Lower resource limits
resources:
  limits:
    cpus: '0.5'
```

### Production Mode
```yaml
# No volumes (immutable containers)
# Higher resource limits
# Proper restart policies
# Monitoring and logging
```

## References

- [Docker Compose Documentation](https://docs.docker.com/compose/compose-file/)
- [Go Docker Best Practices](https://docs.docker.com/language/golang/build-images/)
- [Python Docker Best Practices](https://docs.docker.com/language/python/)
- [PostgreSQL Docker Image](https://hub.docker.com/_/postgres)

## Additional Resources

- `.dockerignore` - Excludes unnecessary files from build context
- `Dockerfile` - Backend multi-stage build
- `python_worker/Dockerfile` - Python worker container
- `docker-compose.yml` - Orchestration configuration
- `.env.docker` - Docker environment template
