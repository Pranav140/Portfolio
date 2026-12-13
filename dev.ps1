# dev.ps1 — start everything with hot reload
# Usage: .\dev.ps1
# Runs: Next.js dev server (port 3000) + backend with nodemon (port 8080)
# Hot reload: edit any file → both servers reload automatically

$env:NODE_ENV = ""
Write-Host "Starting Mission Control dev servers..." -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Green
Write-Host "Backend:  http://localhost:8080" -ForegroundColor Yellow
Write-Host "Press Ctrl+C to stop both`n" -ForegroundColor Gray

npm run dev:all
