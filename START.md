# Quick Start Guide

## Run Everything with One Command! 🚀

Instead of running frontend and backend separately, you can now run both together:

### Development Mode (Recommended)

```bash
# From the project root
npm run dev
```

This will start:
- ✅ Go backend server on `http://localhost:8080`
- ✅ React frontend dev server on `http://localhost:5173` (Vite default)

**First time setup:**
```bash
# Install root dependencies (concurrently)
npm install

# Install frontend dependencies (if not already done)
cd frontend && npm install && cd ..
```

### Available Commands

```bash
# Run both frontend and backend in development
npm run dev

# Run only backend
npm run dev:backend

# Run only frontend
npm run dev:frontend

# Build everything for production
npm run build

# Install all dependencies
npm run install:all
```

### Prerequisites

1. **PostgreSQL** must be running (default: localhost:5432)
2. **Go 1.21+** installed
3. **Node.js 18+** installed
4. **Environment variables** set (see `.env.example`)

### Troubleshooting

- If you see port conflicts, make sure nothing else is using ports 8080 or 5173
- If backend fails, check PostgreSQL is running
- If frontend fails, make sure you've run `cd frontend && npm install`

---

## Production Deployment

For production, build the frontend and serve it from the backend:

```bash
# Build frontend
npm run build:frontend

# Build backend
npm run build:backend

# Run the backend (it will serve the frontend)
./industrial-symbiosis.exe
# or
go run .
```

The backend will automatically serve the frontend static files if `frontend/dist` exists.

