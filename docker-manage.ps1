#!/usr/bin/env pwsh
# Docker management script for Industrial Symbiosis (Windows PowerShell)

param(
    [Parameter(Position = 0)]
    [ValidateSet("up", "down", "build", "logs", "restart", "clean", "ps", "db", "worker", "help")]
    [string]$Command = "help",
    
    [Parameter(Position = 1)]
    [ValidateSet("all", "backend", "worker", "db")]
    [string]$Service = "all"
)

function Print-Help {
    @"
Industrial Symbiosis - Docker Management Script (PowerShell)

USAGE:
    .\docker-manage.ps1 [command] [service]

COMMANDS:
    up              Start all services
    down            Stop all services
    build           Build Docker images
    logs            Show logs
    restart         Restart services
    clean           Remove containers and volumes
    ps              Show running containers
    db              Connect to database
    worker          Connect to Python worker
    help            Show this help message

SERVICES:
    all             All services (default)
    backend         Backend service
    worker          Python worker service
    db              Database service

EXAMPLES:
    .\docker-manage.ps1 up                   # Start all services
    .\docker-manage.ps1 logs backend         # View backend logs
    .\docker-manage.ps1 restart worker       # Restart Python worker
    .\docker-manage.ps1 db                   # Connect to database

"@
}

switch ($Command) {
    "up" {
        Write-Host "🚀 Starting all services..." -ForegroundColor Green
        docker-compose up -d
        docker-compose ps
        Write-Host "✅ Services started!" -ForegroundColor Green
        Write-Host "📍 Frontend/Backend: http://localhost:8080" -ForegroundColor Cyan
        Write-Host "📍 Python Worker: http://localhost:5000" -ForegroundColor Cyan
    }
    
    "down" {
        Write-Host "🛑 Stopping all services..." -ForegroundColor Yellow
        docker-compose down
        Write-Host "✅ Services stopped!" -ForegroundColor Green
    }
    
    "build" {
        Write-Host "🔨 Building Docker images..." -ForegroundColor Green
        if ($Service -eq "all") {
            docker-compose build --no-cache
        }
        else {
            docker-compose build --no-cache $Service
        }
        Write-Host "✅ Build completed!" -ForegroundColor Green
    }
    
    "logs" {
        Write-Host "📋 Showing logs..." -ForegroundColor Green
        if ($Service -eq "all") {
            docker-compose logs -f
        }
        else {
            docker-compose logs -f $Service
        }
    }
    
    "restart" {
        if ($Service -eq "all") {
            Write-Host "🔄 Restarting all services..." -ForegroundColor Yellow
            docker-compose restart
        }
        else {
            Write-Host "🔄 Restarting $Service..." -ForegroundColor Yellow
            docker-compose restart $Service
        }
        Write-Host "✅ Restart completed!" -ForegroundColor Green
    }
    
    "ps" {
        Write-Host "📊 Container Status:" -ForegroundColor Green
        docker-compose ps
    }
    
    "clean" {
        Write-Host "🗑️  Cleaning up containers and volumes..." -ForegroundColor Yellow
        docker-compose down -v
        Write-Host "✅ Cleanup completed!" -ForegroundColor Green
    }
    
    "db" {
        Write-Host "🗄️  Connecting to database..." -ForegroundColor Green
        docker-compose exec db psql -U postgres -d industrial_symbiosis
    }
    
    "worker" {
        Write-Host "🐍 Connecting to Python worker..." -ForegroundColor Green
        docker-compose exec python-worker cmd /c bash
    }
    
    default {
        Print-Help
    }
}
