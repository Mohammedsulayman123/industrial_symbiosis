# Quick script to check if Docker is ready
Write-Host "Checking if Docker is ready..." -ForegroundColor Cyan

$maxAttempts = 12
$attempt = 0

while ($attempt -lt $maxAttempts) {
    $attempt++
    Write-Host "Attempt $attempt/$maxAttempts..." -ForegroundColor Yellow
    
    try {
        $result = docker ps 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "`n✅ Docker is ready! You can now run: docker compose up -d" -ForegroundColor Green
            exit 0
        }
    } catch {
        # Continue waiting
    }
    
    if ($attempt -lt $maxAttempts) {
        Write-Host "Docker is still starting... waiting 5 seconds" -ForegroundColor Yellow
        Start-Sleep -Seconds 5
    }
}

Write-Host "`n❌ Docker Desktop may not be running yet." -ForegroundColor Red
Write-Host "Please:" -ForegroundColor Yellow
Write-Host "1. Open Docker Desktop from Start Menu" -ForegroundColor Yellow
Write-Host "2. Wait until you see 'Docker Desktop is running'" -ForegroundColor Yellow
Write-Host "3. The Docker icon in system tray should be solid (not animating)" -ForegroundColor Yellow
Write-Host "4. Then run: docker compose up -d" -ForegroundColor Cyan

