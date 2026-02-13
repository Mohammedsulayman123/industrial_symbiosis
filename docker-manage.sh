#!/bin/bash
# Docker management script for Industrial Symbiosis

set -e

command="${1:-help}"
service="${2:-all}"

print_help() {
    cat <<EOF
Industrial Symbiosis - Docker Management Script

USAGE:
    ./docker-manage.sh [command] [service]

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
    ./docker-manage.sh up                   # Start all services
    ./docker-manage.sh logs backend         # View backend logs
    ./docker-manage.sh restart worker       # Restart Python worker
    ./docker-manage.sh db                   # Connect to database

EOF
}

case $command in
    up)
        echo "🚀 Starting all services..."
        docker-compose up -d
        docker-compose ps
        echo "✅ Services started!"
        echo "📍 Frontend/Backend: http://localhost:8080"
        echo "📍 Python Worker: http://localhost:5000"
        ;;
    
    down)
        echo "🛑 Stopping all services..."
        docker-compose down
        echo "✅ Services stopped!"
        ;;
    
    build)
        echo "🔨 Building Docker images..."
        if [ "$service" = "all" ]; then
            docker-compose build --no-cache
        else
            docker-compose build --no-cache $service
        fi
        echo "✅ Build completed!"
        ;;
    
    logs)
        echo "📋 Showing logs..."
        if [ "$service" = "all" ]; then
            docker-compose logs -f
        else
            docker-compose logs -f $service
        fi
        ;;
    
    restart)
        if [ "$service" = "all" ]; then
            echo "🔄 Restarting all services..."
            docker-compose restart
        else
            echo "🔄 Restarting $service..."
            docker-compose restart $service
        fi
        echo "✅ Restart completed!"
        ;;
    
    ps)
        echo "📊 Container Status:"
        docker-compose ps
        ;;
    
    clean)
        echo "🗑️  Cleaning up containers and volumes..."
        docker-compose down -v
        echo "✅ Cleanup completed!"
        ;;
    
    db)
        echo "🗄️  Connecting to database..."
        docker-compose exec db psql -U postgres -d industrial_symbiosis
        ;;
    
    worker)
        echo "🐍 Connecting to Python worker..."
        docker-compose exec python-worker /bin/bash
        ;;
    
    *)
        print_help
        ;;
esac
