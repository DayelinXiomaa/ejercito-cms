# Script para iniciar el servidor CMS y las 4 pantallas del Kiosko
$root = $PSScriptRoot

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  INICIANDO SERVIDOR CMS Y LAS 4 PANTALLAS EN MODO DEV    " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Servidor CMS
Write-Host "`n[1/5] Iniciando Servidor CMS..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root'; Write-Host '--- SERVIDOR CMS (Puerto 4500) ---' -ForegroundColor Green; node cms_server.mjs"
Start-Sleep -Seconds 2

# 2. Pantalla 1
Write-Host "[2/5] Iniciando Pantalla 1 - Línea del Tiempo (Puerto 5181)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\pantalla_1_timeline'; Write-Host '--- PANTALLA 1: TIMELINE (Puerto 5181) ---' -ForegroundColor Green; npm run dev"

# 3. Pantalla 2
Write-Host "[3/5] Iniciando Pantalla 2 - Armas y Servicios (Puerto 5182)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\pantalla_2_armas'; Write-Host '--- PANTALLA 2: ARMAS (Puerto 5182) ---' -ForegroundColor Green; npm run dev"

# 4. Pantalla 3
Write-Host "[4/5] Iniciando Pantalla 3 - Terrorismo y Pacificación (Puerto 5183)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\pantalla_3_terrorismo'; Write-Host '--- PANTALLA 3: TERRORISMO (Puerto 5183) ---' -ForegroundColor Green; npm run dev"

# 5. Pantalla 4
Write-Host "[5/5] Iniciando Pantalla 4 - Divisiones del Ejército (Puerto 5184)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\pantalla_4_divisiones'; Write-Host '--- PANTALLA 4: DIVISIONES (Puerto 5184) ---' -ForegroundColor Green; npm run dev"

Write-Host "`n==========================================================" -ForegroundColor Green
Write-Host "  TODO INICIADO CORRECTAMENTE EN TU NAVEGADOR:            " -ForegroundColor Green
Write-Host "  - Servidor CMS: http://localhost:4500                   " -ForegroundColor White
Write-Host "  - Pantalla 1:   http://localhost:5181                   " -ForegroundColor White
Write-Host "  - Pantalla 2:   http://localhost:5182                   " -ForegroundColor White
Write-Host "  - Pantalla 3:   http://localhost:5183                   " -ForegroundColor White
Write-Host "  - Pantalla 4:   http://localhost:5184                   " -ForegroundColor White
Write-Host "==========================================================" -ForegroundColor Green
