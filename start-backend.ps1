# ============================================================
#  ParcelBox — Start Backend (Terminal 1)
# ============================================================
Set-Location "$PSScriptRoot\backend"
Write-Host "Starting Spring Boot backend..." -ForegroundColor Cyan
Write-Host "API will be available at: http://localhost:8080/api" -ForegroundColor Green
Write-Host "Swagger UI:               http://localhost:8080/api/swagger-ui.html" -ForegroundColor Green
Write-Host ""
mvn spring-boot:run
