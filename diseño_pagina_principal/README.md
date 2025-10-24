# Carpeta de diseño — Página principal y administración

Esta carpeta centraliza los recursos de diseño de la página principal y su administración para ${industrias}. Está pensada para ser usada por diseñadores y administradores con un flujo claro de versionado, feedback y previsualización.

## Estructura

- imagenes/ — Imágenes del diseño (JPG, PNG, SVG)
- logos/ — Versiones del logotipo (SVG, PNG) y variantes (horizontal, vertical, monocromo)
- assets/ — Otros recursos (fuentes, iconos, plantillas, archivos de diseño: AI, PSD)
- documentacion/ — Guías de estilo, mockups, especificaciones y scripts de soporte

Cada carpeta incluye un archivo `.gitkeep` para preservar la estructura en el repositorio.

## Formatos admitidos
- Imágenes: JPG, PNG, SVG
- Archivos de diseño: AI, PSD (almacenados con Git LFS)
- Fuentes: OTF, TTF, WOFF, WOFF2
- Iconos: SVG, PNG

## Convenciones de nombrado
Usa nombres descriptivos, fecha y estado:

```
<categoria>-<ubicacion>-v<major>.<minor>-<YYYYMMDD>-<estado>.<ext>
```

Ejemplos:
- hero-inicio-v1.2-20251024-aprobado.png
- logo-horizontal-v3.0-20251024-final.svg
- banner-contacto-v0.9-20251023-borrador.psd

Estados sugeridos: `borrador`, `aprobado`, `final`.

## Organización por versiones
- Incrementa `major` cuando haya cambios visuales disruptivos.
- Incrementa `minor` para ajustes menores y mejoras.
- Mantén versiones anteriores en la misma carpeta para auditoría.

## Accesibilidad del equipo
- Diseñadores: suben y actualizan recursos en `imagenes/`, `logos/`, `assets/`.
- Administradores: revisan, aprueban y mueven a `final` cuando corresponde.
- Usa Pull Requests para revisión y feedback.

## Versionado y archivos grandes
Este repositorio usa Git LFS para PSD/AI/PNG/JPG/SVG. Instala y configura:

```bash
# Una sola vez por máquina
git lfs install

# Ya tracking desde .gitattributes (en la raíz del repo)
# Al añadir nuevos archivos, se versionan automáticamente con LFS
```

## Feedback y comentarios
- Utiliza `documentacion/feedback.md` como plantilla para registrar comentarios por asset.
- Asocia el feedback al nombre de archivo y versión.

## Previsualización rápida
- Ejecuta el script de galería para generar `documentacion/preview/index.html`:

```bash
node diseño_pagina_principal/documentacion/scripts/generate_preview_gallery.mjs
```

- Abre el HTML en el navegador para ver miniaturas (JPG/PNG/SVG). PSD/AI se listan como archivos con enlace.

## Backups automáticos
- Ejecuta el script de respaldo para crear un ZIP con fecha y hora:

```powershell
# Windows PowerShell
powershell -ExecutionPolicy Bypass -File diseño_pagina_principal/documentacion/scripts/backup_design.ps1
```

- Recomiendo programarlo en el Programador de tareas (Task Scheduler) cada día.

## Control de acceso
- Usa reglas de CODEOWNERS (en raíz del repo) para requerir aprobación de cambios en esta carpeta.
- Mantén ramas protegidas: `main` y `design`.

## Historial de cambios
- Documenta grandes cambios en `documentacion/historial.md`.
- Complementa con el historial de Git (commits y PRs).