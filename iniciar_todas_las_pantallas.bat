@echo off
title Lanzador General - Kioskos Ejercito del Peru
color 0A

echo ==========================================================
echo   INICIANDO SERVIDOR CMS Y LAS 4 PANTALLAS EN MODO DEV
echo ==========================================================
echo.

cd /d "%~dp0"

echo [1/5] Iniciando Servidor CMS (Puerto 4500)...
start "CMS Server (Puerto 4500)" cmd /k "node cms_server.mjs"
timeout /t 2 /nobreak >nul

echo [2/5] Iniciando Pantalla 1 - Linea del Tiempo (Puerto 5181)...
start "Pantalla 1 - Timeline (5181)" cmd /k "cd /d "%~dp0pantalla_1_timeline" && npm run dev"

echo [3/5] Iniciando Pantalla 2 - Armas y Servicios (Puerto 5182)...
start "Pantalla 2 - Armas (5182)" cmd /k "cd /d "%~dp0pantalla_2_armas" && npm run dev"

echo [4/5] Iniciando Pantalla 3 - Terrorismo (Puerto 5183)...
start "Pantalla 3 - Terrorismo (5183)" cmd /k "cd /d "%~dp0pantalla_3_terrorismo" && npm run dev"

echo [5/5] Iniciando Pantalla 4 - Divisiones (Puerto 5184)...
start "Pantalla 4 - Divisiones (5184)" cmd /k "cd /d "%~dp0pantalla_4_divisiones" && npm run dev"

echo.
echo ==========================================================
echo   TODAS LAS PANTALLAS HAN SIDO INICIADAS CON EXITO:
echo   - Servidor CMS: http://localhost:4500
echo   - Pantalla 1:   http://localhost:5181
echo   - Pantalla 2:   http://localhost:5182
echo   - Pantalla 3:   http://localhost:5183
echo   - Pantalla 4:   http://localhost:5184
echo ==========================================================
echo.
pause
