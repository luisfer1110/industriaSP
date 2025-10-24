$ErrorActionPreference = "Stop"

# Ruta de la carpeta de diseño y de destino
$root = Join-Path (Get-Location) "diseño_pagina_principal"
$backupDir = Join-Path $root "documentacion\backups"

# Crear carpeta de backups si no existe
if (!(Test-Path -Path $backupDir)) {
  New-Item -ItemType Directory -Path $backupDir | Out-Null
}

# Nombre con timestamp
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$zipPath = Join-Path $backupDir ("design_backup_" + $timestamp + ".zip")

# Comprimir carpeta completa
Compress-Archive -Path $root -DestinationPath $zipPath -Force

Write-Host "Backup creado:" $zipPath