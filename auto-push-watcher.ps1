$repoDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $repoDir

Write-Host "===============================================" -ForegroundColor Cyan
Write-Host " ShopKart Auto-Push Watcher Started" -ForegroundColor Cyan
Write-Host " Watching: $repoDir" -ForegroundColor Gray
Write-Host " Checks every 10 seconds. Keep this window open." -ForegroundColor Gray
Write-Host "===============================================" -ForegroundColor Cyan

while ($true) {
    try {
        $changes = git status --porcelain
        if ($changes) {
            $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
            Write-Host "[$timestamp] Changes detected. Committing & pushing..." -ForegroundColor Yellow
            git add .
            git commit -m "Auto update ShopKart ($timestamp)"
            git push origin main
            if ($LASTEXITCODE -eq 0) {
                Write-Host "[$timestamp] Pushed to GitHub successfully!" -ForegroundColor Green
            } else {
                Write-Host "[$timestamp] Push failed (check error above)." -ForegroundColor Red
            }
        } else {
            $ahead = git rev-list --count origin/main..HEAD 2>$null
            if ($ahead -and [int]$ahead -gt 0) {
                $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
                Write-Host "[$timestamp] Found $ahead unpushed commit(s). Pushing..." -ForegroundColor Yellow
                git push origin main
                if ($LASTEXITCODE -eq 0) {
                    Write-Host "[$timestamp] Pushed to GitHub successfully!" -ForegroundColor Green
                }
            }
        }
    } catch {
        Write-Host "Error: $_" -ForegroundColor Red
    }
    Start-Sleep -Seconds 10
}
