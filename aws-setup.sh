#!/bin/bash
# Automated AWS EC2 Setup Script
# Run this on your EC2 instance after connecting

set -e

echo "🚀 Industrial Symbiosis - AWS EC2 Setup Script"
echo "=============================================="

# Step 1: Update system
echo "📦 Step 1: Updating system packages..."
sudo apt update
sudo apt upgrade -y

# Step 2: Install Docker
echo "🐋 Step 2: Installing Docker..."
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Step 3: Install Docker Compose
echo "📝 Step 3: Installing Docker Compose..."
sudo apt install -y docker-compose

# Step 4: Configure Docker permissions
echo "👤 Step 4: Configuring Docker permissions..."
sudo usermod -aG docker ubuntu
newgrp docker

# Step 5: Verify installations
echo "✅ Step 5: Verifying installations..."
docker --version
docker-compose --version

# Step 6: Create application directory
echo "📁 Step 6: Creating application directory..."
mkdir -p ~/industrial-symbiosis
cd ~/industrial-symbiosis

# Step 7: Create docker-compose.prod.yml
echo "⚙️  Step 7: Creating docker-compose.prod.yml..."
cat > docker-compose.prod.yml <<'DOCKER_EOF'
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
    image: ${DOCKER_USERNAME}/industrial-symbiosis-worker:latest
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
    image: ${DOCKER_USERNAME}/industrial-symbiosis-backend:latest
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
DOCKER_EOF

# Step 8: Instructions for .env file
echo ""
echo "=============================================="
echo "✅ Setup Complete!"
echo "=============================================="
echo ""
echo "📝 Next steps:"
echo ""
echo "1. Create .env file with your credentials:"
echo "   cat > .env <<EOF"
echo "   DOCKER_USERNAME=your_docker_hub_username"
echo "   DB_PASSWORD=YourSecurePassword123!"
echo "   GEMINI_API_KEY=your-gemini-api-key"
echo "   EOF"
echo ""
echo "2. Login to Docker Hub:"
echo "   docker login"
echo ""
echo "3. Start the application:"
echo "   source .env"
echo "   docker-compose -f docker-compose.prod.yml pull"
echo "   docker-compose -f docker-compose.prod.yml up -d"
echo ""
echo "4. Verify it's running:"
echo "   docker-compose -f docker-compose.prod.yml ps"
echo ""
echo "5. View logs:"
echo "   docker-compose -f docker-compose.prod.yml logs -f backend"
echo ""
