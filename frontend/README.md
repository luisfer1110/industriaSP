This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Página de Inicio de Sesión (IndustriaSP)

La aplicación incluye una nueva página de inicio de sesión visualmente atractiva y funcional en `src/app/(public)/login/page.tsx` con:
- Maquetación responsiva y estética basada en las referencias.
- Animaciones sutiles (Framer Motion) y transiciones suaves.
- Validación con Zod + React Hook Form.
- Indicadores de estado (carga, error, éxito), opción "Recordar credenciales" y enlace de recuperación.

### Instalación

```bash
# en la carpeta frontend
npm install
```

### Configuración

Crea un archivo `.env.local` con las variables necesarias:

```env
# URL del backend (usar HTTPS en producción)
NEXT_PUBLIC_API_URL=https://tu-backend-seguro.com
# Habilitar envío de cookies/credenciales cuando el backend está en HTTPS mismo dominio/subdominio
NEXT_PUBLIC_WITH_CREDENTIALS=true
```

Requisitos de seguridad del backend para CSRF (recomendado):
- Emitir una cookie `csrfToken` con atributos `SameSite=Strict`, `Secure` y tiempo de vida corto.
- Validar el header `X-CSRF-Token` (double-submit cookie) que el frontend adjunta automáticamente.
- Todas las rutas sensibles deben exigir HTTPS.

### Ejecutar en desarrollo

```bash
npm run dev
# abrir http://localhost:3000/(public)/login
```

### Pruebas unitarias

Se usan Vitest y Testing Library. Ejecuta:

```bash
npm run test
```

Las pruebas principales están en `src/__tests__/login-page.test.tsx` y validan:
- Reglas del formulario.
- Interacción del checkbox "Recordar credenciales".
- Presencia del enlace de recuperación.

### Rendimiento y buenas prácticas
- Dependencias minimizadas (Tailwind v4, Framer Motion, RHF, Zod).
- Carga rápida y CSS optimizado con utilidades en `globals.css`.
- Prefers reduced motion respetado para accesibilidad.
- Evitamos guardar contraseñas; el token se guarda en `localStorage` sólo si el usuario marca "Recordar"; en caso contrario se usa `sessionStorage`.

### Despliegue

```bash
npm run build
npm start
```

Asegúrate de:
- Usar HTTPS end-to-end.
- Configurar correctamente `NEXT_PUBLIC_API_URL`.
- Backend con CORS restringido y cookies `Secure`.
