# Database Setup Guide

## Problem
The backend needs PostgreSQL to be running. The error you see is:
```
Failed to initialize database:dial tcp [::1]:5432: connectex: No connection could be made because the target machine actively refused it.
```

## Solution Options

### Option 1: Use Docker (Recommended - Easiest)

1. **Install Docker Desktop** (if not already installed):
   - Download from: https://www.docker.com/products/docker-desktop/
   - Install and start Docker Desktop

2. **Start PostgreSQL with Docker**:
   ```powershell
   docker compose up -d
   ```

3. **Verify it's running**:
   ```powershell
   docker compose ps
   ```

4. **Now restart your servers**:
   ```powershell
   npm run dev
   ```

---

### Option 2: Install PostgreSQL Locally

1. **Download and Install PostgreSQL**:
   - Download from: https://www.postgresql.org/download/windows/
   - Install with default settings
   - Remember the password you set for the `postgres` user

2. **Start PostgreSQL Service** (Windows):
   - Open **Services** app (Win + R, type `services.msc`)
   - Find **postgresql-x64-XX** service
   - Right-click → **Start**

   OR use PowerShell (as Administrator):
   ```powershell
   Start-Service postgresql-x64-15  # Adjust version number if different
   ```

3. **Create the database** (if needed):
   ```powershell
   psql -U postgres
   # Then in psql:
   CREATE DATABASE industrial_symbiosis;
   \q
   ```

4. **Create `.env` file** in project root:
   ```env
   DATABASE_URL=host=localhost port=5432 user=postgres password=YOUR_PASSWORD dbname=industrial_symbiosis sslmode=disable
   PORT=8080
   UPLOAD_DIR=./uploads
   PYTHON_WORKER_URL=http://localhost:5000
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

---

### Option 3: Use Docker Compose (If Docker is Already Installed)

If you have Docker installed but the command didn't work, try:

```powershell
# Check if Docker is in your PATH
docker --version

# If Docker works, try:
docker compose up -d

# Check status
docker compose ps

# View logs if needed
docker compose logs db
```

---

## Verify Database Connection

After starting PostgreSQL, test the connection:

```powershell
# Test with curl
curl http://localhost:8080/health

# Or test PostgreSQL directly
psql "host=localhost port=5432 user=postgres password=postgres dbname=industrial_symbiosis"
```

---

## Quick Start (After Database is Running)

Once PostgreSQL is running:

1. **Stop the current dev servers** (Ctrl+C)

2. **Start everything again**:
   ```powershell
   npm run dev
   ```

You should now see:
- ✅ Backend: `Server starting on port 8080`
- ✅ Frontend: Running on `http://localhost:3002/` (or similar)

---

## Troubleshooting

### Port 5432 Already in Use
If you get "port already in use" error:
- PostgreSQL might already be running
- Check: `Get-Process | Where-Object {$_.ProcessName -like "*postgres*"}`
- Or check Services app

### Connection Refused
- Make sure PostgreSQL service is running
- Check firewall isn't blocking port 5432
- Verify connection string in `.env` file

### Docker Issues
- Make sure Docker Desktop is running
- Check: `docker ps` should show running containers
- If containers fail: `docker compose logs db`

