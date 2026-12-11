$ErrorActionPreference = "Stop"

$base = "c:\Proyectos\Interactivo\mvp_ejercito"
$tvDir = Join-Path $base "videos_para_tv"

$screens = @("pantalla_1_timeline", "pantalla_2_armas", "pantalla_3_terrorismo", "pantalla_4_divisiones")
foreach ($s in $screens) {
    $dir = Join-Path $tvDir $s
    if (!(Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
}

# 1. Pantalla 1
$p1Public = Join-Path $base "pantalla_1_timeline\public"
if (Test-Path $p1Public) {
    Get-ChildItem -Path $p1Public -Filter "*.mp4" -Recurse | ForEach-Object {
        Copy-Item -Force $_.FullName (Join-Path $tvDir "pantalla_1_timeline\$($_.Name)")
    }
}
$p1Backup = Join-Path $base "backups_videos\pantalla_1_timeline"
if (Test-Path $p1Backup) {
    Get-ChildItem -Path $p1Backup -Filter "*.mp4" | ForEach-Object {
        Copy-Item -Force $_.FullName (Join-Path $tvDir "pantalla_1_timeline\$($_.Name)")
    }
}

# 2. Pantalla 2
$p2Public = Join-Path $base "pantalla_2_armas\public"
if (Test-Path $p2Public) {
    Get-ChildItem -Path $p2Public -Filter "*.mp4" -Recurse | ForEach-Object {
        Copy-Item -Force $_.FullName (Join-Path $tvDir "pantalla_2_armas\$($_.Name)")
    }
}

# 3. Pantalla 3
$p3Public = Join-Path $base "pantalla_3_terrorismo\public"
if (Test-Path $p3Public) {
    Get-ChildItem -Path $p3Public -Filter "*.mp4" -Recurse | ForEach-Object {
        Copy-Item -Force $_.FullName (Join-Path $tvDir "pantalla_3_terrorismo\$($_.Name)")
    }
}

# 4. Pantalla 4
$p4Public = Join-Path $base "pantalla_4_divisiones\public"
if (Test-Path $p4Public) {
    Get-ChildItem -Path $p4Public -Filter "*.mp4" -Recurse | ForEach-Object {
        Copy-Item -Force $_.FullName (Join-Path $tvDir "pantalla_4_divisiones\$($_.Name)")
    }
}

Write-Host "VIDEOS COPIADOS A videos_para_tv:" -ForegroundColor Cyan
Get-ChildItem -Path $tvDir -Recurse -Filter "*.mp4" | ForEach-Object {
    [PSCustomObject]@{
        Carpeta = $_.Directory.Name
        Archivo = $_.Name
        Tam_MB = [math]::round($_.Length / 1MB, 2)
    }
} | Format-Table -AutoSize
