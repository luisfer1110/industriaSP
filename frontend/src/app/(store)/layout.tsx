"use client";
import PublicNavBar from "@/components/store/PublicNavBar";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Enlace para saltar al contenido principal (mejora de accesibilidad) */}
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 bg-blue-600 text-white px-3 py-1 rounded-md"
      >
        Saltar al contenido
      </a>
      {/* El Navbar y el CartProvider ahora están en el layout raíz */}
      <main id="contenido-principal" tabIndex={-1} className="max-w-6xl mx-auto px-4 py-6">
        {children}
      </main>
    </>
  );
}