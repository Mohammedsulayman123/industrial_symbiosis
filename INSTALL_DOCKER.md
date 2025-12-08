# Docker Installation & Setup Guide

## Step 1: Install Docker Desktop

1. **Download Docker Desktop for Windows**:
   - Go to: https://www.docker.com/products/docker-desktop/
   - Click "Download for Windows"
   - The installer will download (`Docker Desktop Installer.exe`)

2. **Run the Installer**:
   - Double-click the downloaded installer
   - Follow the installation wizard
   - **Important**: Make sure "Use WSL 2 instead of Hyper-V" is checked (if available)
   - Click "Ok" when installation completes

3. **Restart Your Computer** (if prompted)

4. **Start Docker Desktop**:
   - Launch Docker Desktop from Start Menu
   - Wait for it to fully start (you'll see the Docker icon in system tray turn solid)
   - First startup may take a few minutes

---

## Step 2: Verify Docker is Working

Open PowerShell and run:

```powershell
docker --version
```

You should see something like: `Docker version 24.0.0, build ...`

---

## Step 3: Start PostgreSQL with Docker

Once Docker is running:

1. **Navigate to your project folder**:
   ```powershell
   cd "C:\Users\mdsul\OneDrive\Desktop\Industrial_Symbiosis_Prototype-main"
   ```

2. **Start PostgreSQL**:
   ```powershell
   docker compose up -d
   ```

   You should see:
   ```
   Creating network "industrial_symbiosis-prototype-main_default" ... done
   Creating volume "industrial_symbiosis-prototype-main_db_data" ... done
   Creating db ... done
   ```

3. **Verify PostgreSQL is running**:
   ```powershell
   docker compose ps
   ```

   You should see:
   ```
   NAME      COMMAND                  STATUS    PORTS
   db        "docker-entrypoint.s..." Up        0.0.0.0:5432->5432/tcp
   ```

---

## Step 4: Create .env File (if needed)

Create a `.env` file in your project root with:

```env
DATABASE_URL=host=localhost port=5432 user=postgres password=postgres dbname=industrial_symbiosis sslmode=disable
PORT=8080
UPLOAD_DIR=./uploads
PYTHON_WORKER_URL=http://localhost:5000
GEMINI_API_KEY=your_gemini_api_key_here
```

---

## Step 5: Restart Your Application

Now that PostgreSQL is running:

1. **Stop the current dev servers** (if running - press Ctrl+C in the terminal)

2. **Start everything again**:
   ```powershell
   npm run dev
   ```

You should now see:
- ✅ Backend: `Server starting on port 8080` (no database errors)
- ✅ Frontend: Running on `http://localhost:3002/` (or similar)

---

## Troubleshooting

### Docker Desktop Won't Start
- Make sure WSL 2 is installed (Windows 10/11)
- Check if virtualization is enabled in BIOS
- Restart Docker Desktop

### Port 5432 Already in Use
- Another PostgreSQL instance might be running
- Check Services app for PostgreSQL service
- Or check: `docker ps` to see running containers

### Connection Still Fails
- Wait a few seconds for PostgreSQL to fully initialize
- Check logs: `docker compose logs db`
- Verify `.env` file has correct DATABASE_URL

### Docker Compose Command Not Found
- Try: `docker-compose up -d` (with hyphen, older versions)
- Or: `docker compose up -d` (newer versions)
- Make sure Docker Desktop is fully started

---

## Quick Commands Reference

```powershell
# Start PostgreSQL
docker compose up -d

# Stop PostgreSQL
docker compose down

# View logs
docker compose logs db

# Check status
docker compose ps

# Restart PostgreSQL
docker compose restart

# Remove everything (including data)
docker compose down -v
```

---

## Need Help?

If you encounter issues:
1. Make sure Docker Desktop is running (check system tray)
2. Check Docker Desktop logs: Settings → Troubleshoot → View logs
3. Verify WSL 2 is installed: `wsl --version`

