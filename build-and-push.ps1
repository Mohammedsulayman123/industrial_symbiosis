#!/usr/bin/env pwsh
# Build and push Docker images to Docker Hub
# Usage: .\build-and-push.ps1 -Username johndoe -Tag latest

param(
    [Parameter(Mandatory = $true)]
    [string]$Username,
    
    [Parameter(Mandatory = $false)]
    [string]$Tag = "latest"
)

$ErrorActionPreference = "Stop"

Write-Host "🐋 Docker Build and Push Script" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Verify Docker is running
Write-Host "✓ Checking Docker installation..." -ForegroundColor Green
docker --version | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker is not installed or not running" -ForegroundColor Red
    exit 1
}

# Verify Docker login
Write-Host "✓ Verifying Docker Hub login..." -ForegroundColor Green
docker ps | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Not logged in to Docker Hub. Run: docker login" -ForegroundColor Red
    exit 1
}

# Build backend image
Write-Host ""
Write-Host "🔨 Building backend image..." -ForegroundColor Yellow
$backendImage = "$Username/industrial-symbiosis-backend:$Tag"
Write-Host "   Image: $backendImage" -ForegroundColor Cyan

docker build -t $backendImage -f Dockerfile .
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Backend build failed" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Backend image built successfully" -ForegroundColor Green

# Build worker image
Write-Host ""
Write-Host "🔨 Building worker image..." -ForegroundColor Yellow
$workerImage = "$Username/industrial-symbiosis-worker:$Tag"
Write-Host "   Image: $workerImage" -ForegroundColor Cyan

docker build -t $workerImage -f python_worker/Dockerfile .
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Worker build failed" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Worker image built successfully" -ForegroundColor Green

# Push backend image
Write-Host ""
Write-Host "📤 Pushing backend image to Docker Hub..." -ForegroundColor Yellow
Write-Host "   Repository: $backendImage" -ForegroundColor Cyan

docker push $backendImage
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Push failed" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Backend image pushed successfully" -ForegroundColor Green

# Push worker image
Write-Host ""
Write-Host "📤 Pushing worker image to Docker Hub..." -ForegroundColor Yellow
Write-Host "   Repository: $workerImage" -ForegroundColor Cyan

docker push $workerImage
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Push failed" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Worker image pushed successfully" -ForegroundColor Green

# Summary
Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "✅ Build and Push Complete!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📊 Images pushed:" -ForegroundColor Green
Write-Host "   Backend: $backendImage" -ForegroundColor Cyan
Write-Host "   Worker:  $workerImage" -ForegroundColor Cyan
Write-Host ""
Write-Host "📌 Next steps on EC2:" -ForegroundColor Yellow
Write-Host "   1. SSH into your EC2 instance"
Write-Host "   2. Run: docker login" -ForegroundColor Cyan
Write-Host "   3. Create .env with DB_PASSWORD and GEMINI_API_KEY"
Write-Host "   4. Run: docker-compose -f docker-compose.prod.yml up -d" -ForegroundColor Cyan
Write-Host ""
Write-Host "🔗 View on Docker Hub:" -ForegroundColor Cyan
Write-Host "   https://hub.docker.com/r/$Username"
Write-Host ""
