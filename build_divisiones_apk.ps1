# Script para compilar el APK de Pantalla 4: Divisiones
$ErrorActionPreference = "Stop"

$baseDir = "c:\Proyectos\Interactivo\mvp_ejercito"
$apksDir = Join-Path $baseDir "apks"
if (!(Test-Path $apksDir)) {
    New-Item -ItemType Directory -Path $apksDir -Force | Out-Null
}

$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "C:\Users\coord\AppData\Local\Android\Sdk"
$env:PATH = "$env:JAVA_HOME\bin;" + $env:PATH

$screenDir = Join-Path $baseDir "pantalla_4_divisiones"
$androidDir = Join-Path $screenDir "android"
$targetApk = Join-Path $apksDir "pantalla_4_divisiones.apk"
$rootApk = "c:\Proyectos\Interactivo\pantalla_4_divisiones.apk"

Write-Host "================================================" -ForegroundColor Cyan
Write-Host " INICIANDO COMPILACION DE PANTALLA 4 DIVISIONES " -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

Write-Host "`n>>> [1/3] Compilando bundle Web..." -ForegroundColor Yellow
Set-Location $screenDir
npm run build

Write-Host "`n>>> [2/3] Sincronizando Capacitor con Android..." -ForegroundColor Yellow
npx cap sync android

Write-Host "`n>>> [3/3] Compilando APK con Gradle assembleDebug..." -ForegroundColor Yellow
Set-Location $androidDir
.\gradlew.bat assembleDebug

$builtApk = Join-Path $androidDir "app\build\outputs\apk\debug\app-debug.apk"
if (Test-Path $builtApk) {
    Copy-Item -Force $builtApk $targetApk
    Copy-Item -Force $builtApk $rootApk
    $sizeMB = [math]::round((Get-Item $targetApk).Length / 1MB, 2)
    Write-Host "`n================================================" -ForegroundColor Green
    Write-Host " EXITO: APK generado correctamente ($sizeMB MB)" -ForegroundColor Green
    Write-Host " - $targetApk" -ForegroundColor Green
    Write-Host " - $rootApk" -ForegroundColor Green
    Write-Host "================================================" -ForegroundColor Green
} else {
    Write-Host "`nERROR: No se encontro el archivo APK generado en $builtApk" -ForegroundColor Red
    exit 1
}
