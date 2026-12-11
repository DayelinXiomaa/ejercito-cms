$ErrorActionPreference = "Stop"

$base = "c:\Proyectos\Interactivo\mvp_ejercito"
$screens = @("pantalla_1_timeline", "pantalla_2_armas", "pantalla_3_terrorismo", "pantalla_4_divisiones")

Write-Host "Limpiando videos pesados y respaldos de los proyectos..." -ForegroundColor Yellow

foreach ($s in $screens) {
    $screenDir = Join-Path $base $s
    
    # 1. Eliminar mp4, mov, avi, bak de public
    $publicDir = Join-Path $screenDir "public"
    if (Test-Path $publicDir) {
        Get-ChildItem -Path $publicDir -Include "*.mp4","*.mov","*.avi","*.bak","*.tmp" -Recurse | ForEach-Object {
            Write-Host "  Removiendo: $($_.FullName.Replace($base, ''))" -ForegroundColor Gray
            Remove-Item -Force $_.FullName
        }
    }

    # 2. Eliminar dist completo para recompilacion limpia
    $distDir = Join-Path $screenDir "dist"
    if (Test-Path $distDir) {
        Remove-Item -Recurse -Force $distDir
    }

    # 3. Eliminar mp4, mov, avi, bak de android assets
    $assetsDir = Join-Path $screenDir "android\app\src\main\assets\public"
    if (Test-Path $assetsDir) {
        Get-ChildItem -Path $assetsDir -Include "*.mp4","*.mov","*.avi","*.bak","*.tmp" -Recurse | ForEach-Object {
            Write-Host "  Removiendo asset Android: $($_.FullName.Replace($base, ''))" -ForegroundColor Gray
            Remove-Item -Force $_.FullName
        }
    }
}

Write-Host "Limpieza completada con exito." -ForegroundColor Green
