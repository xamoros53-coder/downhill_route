# Copia (NO mueve ni borra nada) tus recursos del proyecto antiguo a la estructura nueva.
# Uso, desde esta carpeta (PowerShell):
#   powershell -ExecutionPolicy Bypass -File .\reorganizar.ps1 -Old "C:\ruta\a\tu\proyecto\antiguo"
param([Parameter(Mandatory = $true)][string]$Old)
$ErrorActionPreference = 'Stop'

function Copiar($rel, $dest) {
    $src = Join-Path $Old $rel
    if (Test-Path $src -PathType Container) {
        New-Item -ItemType Directory -Force -Path $dest | Out-Null
        Get-ChildItem -Force $src | Copy-Item -Destination $dest -Recurse -Force
        Write-Host "  ok    $rel\  ->  $dest\"
    } elseif (Test-Path $src -PathType Leaf) {
        New-Item -ItemType Directory -Force -Path (Split-Path $dest -Parent) -ErrorAction SilentlyContinue | Out-Null
        Copy-Item $src $dest -Force
        Write-Host "  ok    $rel  ->  $dest"
    } else {
        Write-Host "  FALTA $rel (se omite)"
    }
}

Copiar 'lib' 'lib'
Copiar 'icons' 'icons'
Copiar 'manifest.webmanifest' 'manifest.webmanifest'
Copiar 'generador\salida' 'data'          # datos precalculados: antes generador\salida

New-Item -ItemType Directory -Force -Path 'tools\generador' | Out-Null
$gen = Join-Path $Old 'generador'
if (Test-Path $gen) {
    Get-ChildItem -Force $gen | Where-Object { $_.Name -ne 'salida' } |
        ForEach-Object { Copy-Item $_.FullName 'tools\generador' -Recurse -Force; Write-Host "  ok    generador\$($_.Name)  ->  tools\generador\" }
}

Write-Host ""
Write-Host "Hecho. Pendiente a mano:"
Write-Host "  1) En tools\generador\ (generar.py), cambia la carpeta de salida a ..\..\data"
Write-Host "  2) Prueba:  py -m http.server 8000   y abre http://localhost:8000"
