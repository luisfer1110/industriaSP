# Sistema de diseño — ${industrias}

Este documento describe los fundamentos del sistema de diseño aplicado al frontend para reforzar la identidad visual de ${industrias}, asegurar accesibilidad AA (WCAG 2.1) y rendimiento fluido.

## 1. Paleta de color (5–7 principales)

Colores base y complementarios definidos como variables CSS:

- Primary: `--primary: #1f6cf6` (azul marca)
  - Hover: `--primary-hover: #1755c8`
  - Active: `--primary-active: #1246a7`
- Complementarios:
  - `--brand-cyan: #00c2ff`
  - `--brand-green: #00d27a`
  - `--brand-orange: #ff7a00`
  - `--brand-violet: #7c3aed`
  - `--brand-pink: #ff3d71`
- Superficies claras:
  - `--surface: #f5faff`
  - `--surface-contrast: #e9f0ff`

Contraste: los textos usan `--foreground: #0a0a0a` sobre fondos claros, con ratio >= 4.5:1. Los botones primarios utilizan texto blanco (#fff) sobre azul `--primary`, con ratio > 4.5:1.

## 2. Tipografía

Fuentes integradas con next/font:
- Encabezados: Poppins (600–700) → variable `--font-heading`
- Cuerpo: Inter (400–600) → variable `--font-body`
- Mono: Geist Mono → `--font-geist-mono`

Jerarquía y tamaños mínimos:
- Body: 16px, line-height 1.6
- H1: clamp(2rem, 2.4vw, 2.75rem), peso 700
- H2: clamp(1.5rem, 2vw, 2rem), peso 600
- H3: clamp(1.25rem, 1.6vw, 1.5rem), peso 600

## 3. Componentes y estados

- Botón primario: `background: var(--primary)`, texto blanco, hover/active definidos, micro-interacción de elevación (transform + sombra)
- Botón outline: borde `--border`, hover sobre `--surface`
- Tarjetas y secciones: fondo claro (gradiente `#fff → --surface`), eliminación de cajas negras
- Hero: imagen de marca con overlay claro (0.75–0.92), sin fondos oscuros

## 4. Animaciones y micro-interacciones

- Transiciones de página: AnimatePresence + motion en `(public)/layout.tsx` con duración 350ms, easeOut
- Hover en botones y navegación: transform translateY(-1px) y sombra leve (<= shadow-md)
- Rendimiento: animaciones basadas en transform/opacidad para 60fps, `will-change: transform` en `.btn`
- Accesibilidad: respeta `prefers-reduced-motion`, desactiva animaciones cuando está activo

## 5. Accesibilidad

- Tamaño de fuente mínimo 16px
- Foco visible: outline 2px azul
- Contraste AA en botones y textos
- Enlace “Saltar al contenido” y roles semánticos de layout

## 6. Compatibilidad cross-browser

- Uso de `backdrop-filter` con prefijo `-webkit-` en navegación
- Dependencia mínima de propiedades experimentales
- Tailwind + PostCSS (autoprefixer) durante build

## 7. Uso de variables (tokens)

Ejemplos:

```css
.btn-primary { background: var(--primary); color: #fff; }
.section { background: linear-gradient(180deg, #fff, var(--surface)); }
.nav-link[aria-current="page"] { background: var(--surface); border: 1px solid var(--surface-contrast); }
```

## 8. Pruebas y validación

- Previsualizar en `http://localhost:3000/`
- Verificar contraste con extensiones (Accessibility Insights, Axe)
- Comprobar animaciones en dispositivos de gama media para estabilidad a 60fps

## 9. Futuras extensiones

- Modo alto contraste (HC)
- Tema oscuro opcional con equivalencias de tokens
- Componentes adicionales: banners, alerts, chips