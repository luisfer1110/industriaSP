# Carpeta de imágenes para el rediseño

Esta carpeta está destinada a almacenar las imágenes que se utilizarán en el rediseño de la página web.

## Cómo usar las imágenes en Next.js
Coloca tus archivos (JPG, PNG, SVG, WEBP, etc.) dentro de esta carpeta. Luego, podrás referenciarlos desde el frontend así:

- Con la etiqueta `img`:
```
<img src="/redisenio/mi-imagen.webp" alt="Descripción de la imagen" />
```

- Con el componente `Image` de Next.js:
```
import Image from "next/image";

export default function Ejemplo() {
  return (
    <Image
      src="/redisenio/mi-imagen.webp"
      alt="Descripción de la imagen"
      width={1200}
      height={800}
      priority
    />
  );
}
```

## Sugerencias
- Usa formatos optimizados (preferentemente WEBP o AVIF) para mejor rendimiento.
- Nombra los archivos en minúsculas y sin espacios (usa guiones: `banner-principal.webp`).
- Si lo prefieres, podemos crear subcarpetas aquí mismo, por ejemplo: `logos/`, `banners/`, `productos/`.