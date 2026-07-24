# ============================================================
#  ParcelBox — MySQL Setup & Application Bootstrap Script
#  Run this ONCE after installing MySQL Server on Windows
#  Usage:  .\setup.ps1
# ============================================================

param(
    [string]$MySQLRootPassword = "",
    [string]$MySQLBin = ""
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  ParcelBox International Couriers Setup   " -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# ── 1. Find mysql.exe ────────────────────────────────────────
if ($MySQLBin -eq "") {
    $candidates = @(
        "C:\Program Files\MySQL\MySQL Server 8.0\bin",
        "C:\Program Files\MySQL\MySQL Server 8.4\bin",
        "C:\Program Files\MySQL\MySQL Server 8.3\bin",
        "C:\Program Files\MySQL\MySQL Server 8.2\bin",
        "C:\Program Files\MySQL\MySQL Server 8.1\bin",
        "C:\xampp\mysql\bin",
        "C:\wamp64\bin\mysql\mysql8.0.31\bin",
        "C:\laragon\bin\mysql\mysql-8.0.30-winx64\bin"
    )
    foreach ($c in $candidates) {
        if (Test-Path "$c\mysql.exe") { $MySQLBin = $c; break }
    }
}

if ($MySQLBin -eq "" -or !(Test-Path "$MySQLBin\mysql.exe")) {
    Write-Host "ERROR: Could not find mysql.exe." -ForegroundColor Red
    Write-Host "Please pass the MySQL bin directory:" -ForegroundColor Yellow
    Write-Host '  .\setup.ps1 -MySQLBin "C:\Program Files\MySQL\MySQL Server 8.0\bin"' -ForegroundColor Yellow
    exit 1
}

$mysql = "$MySQLBin\mysql.exe"
Write-Host "✔ MySQL found at: $MySQLBin" -ForegroundColor Green

# ── 2. Get root password ─────────────────────────────────────
if ($MySQLRootPassword -eq "") {
    $secpwd = Read-Host "Enter your MySQL root password" -AsSecureString
    $cred = New-Object System.Management.Automation.PSCredential("root", $secpwd)
    $MySQLRootPassword = $cred.GetNetworkCredential().Password
}

# Test connection
Write-Host "Testing MySQL connection..." -ForegroundColor Yellow
$testResult = & $mysql -u root -p"$MySQLRootPassword" -e "SELECT 1;" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Cannot connect to MySQL. Check your root password." -ForegroundColor Red
    Write-Host $testResult
    exit 1
}
Write-Host "✔ MySQL connection successful" -ForegroundColor Green

# ── 3. Create database & user ────────────────────────────────
Write-Host "Creating database and user..." -ForegroundColor Yellow

$sql = @"
CREATE DATABASE IF NOT EXISTS parcelbox_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'parcelbox_user'@'localhost'
  IDENTIFIED BY 'parcelbox_pass';

GRANT ALL PRIVILEGES ON parcelbox_db.* TO 'parcelbox_user'@'localhost';

FLUSH PRIVILEGES;

SELECT 'Database setup complete!' AS Status;
"@

$sql | & $mysql -u root -p"$MySQLRootPassword" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Database creation failed." -ForegroundColor Red
    exit 1
}
Write-Host "✔ Database 'parcelbox_db' created" -ForegroundColor Green
Write-Host "✔ User 'parcelbox_user' created with password 'parcelbox_pass'" -ForegroundColor Green

# ── 4. Verify application.yml ────────────────────────────────
$ymlPath = "$PSScriptRoot\backend\src\main\resources\application.yml"
if (Test-Path $ymlPath) {
    Write-Host "✔ application.yml found" -ForegroundColor Green
} else {
    Write-Host "WARNING: application.yml not found at $ymlPath" -ForegroundColor Yellow
}

# ── 5. Install frontend dependencies ─────────────────────────
Write-Host ""
Write-Host "Installing frontend npm packages..." -ForegroundColor Yellow
Push-Location "$PSScriptRoot\frontend"
npm install --silent
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: npm install failed." -ForegroundColor Red
    Pop-Location; exit 1
}
Write-Host "✔ Frontend dependencies installed" -ForegroundColor Green
Pop-Location

# ── 6. Done ──────────────────────────────────────────────────
Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "  Setup Complete! Next steps:              " -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Start BACKEND (Terminal 1):" -ForegroundColor Cyan
Write-Host "    cd backend" -ForegroundColor White
Write-Host "    mvn spring-boot:run" -ForegroundColor White
Write-Host ""
Write-Host "  Start FRONTEND (Terminal 2):" -ForegroundColor Cyan
Write-Host "    cd frontend" -ForegroundColor White
Write-Host "    npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "  URLs:" -ForegroundColor Cyan
Write-Host "    Frontend  → http://localhost:5173" -ForegroundColor White
Write-Host "    Backend   → http://localhost:8080/api" -ForegroundColor White
Write-Host "    Swagger   → http://localhost:8080/api/swagger-ui.html" -ForegroundColor White
Write-Host ""
Write-Host "  Admin login: admin@parcelbox.com / Admin@123" -ForegroundColor Yellow
Write-Host ""
