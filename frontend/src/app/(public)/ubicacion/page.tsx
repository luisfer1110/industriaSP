"use client";
import { MapPin } from "lucide-react";
import Link from "next/link";

// Personaliza con tus coordenadas o dirección
const MAP_QUERY = "-34.603722,-58.381592"; // Coordenadas de ejemplo (Buenos Aires)
const MAP_EMBED_SRC = `https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`;

export default function UbicacionPage() {
  return (
    <div className="space-y-12">
      {/* Encabezado */}
      <section aria-label="Ubicación" className="rounded-2xl border border-gray-200 dark:border-gray-800 p-8 bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-950">
        <h1 className="text-3xl md:text-4xl font-semibold">Ubicación</h1>
        <p className="text-muted-foreground mt-2">Encuéntranos en nuestra dirección comercial. Actualiza estas coordenadas con tu ubicación exacta.</p>
      </section>

      {/* Dirección y mapa */}
      <section aria-labelledby="ubicacion-titulo" className="space-y-4">
        <h2 id="ubicacion-titulo" className="text-xl font-semibold">Cómo llegar</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4">
            <div className="flex items-center gap-2"><MapPin size={18} /><span className="font-medium">Dirección</span></div>
            <p className="text-sm text-muted-foreground mt-1">Av. Industria 123, Ciudad, País</p>
            <p className="text-xs text-muted-foreground">Actualiza estas coordenadas para tu ubicación exacta.</p>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm">Ver en Google Maps</a>
          </div>
          <div className="rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
            <iframe title="Mapa de ubicación" aria-label="Mapa de ubicación" src={MAP_EMBED_SRC} className="w-full h-64 md:h-80" loading="lazy" allowFullScreen />
          </div>
        </div>
      </section>

      {/* Navegación contextual */}
      <section aria-label="Navegación entre páginas" className="rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <div className="flex flex-wrap gap-3">
          <Link href="/empresa" className="inline-flex rounded-md border border-gray-300 dark:border-gray-700 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-900 focus:outline-none focus:ring-2">Volver a Empresa</Link>
          <Link href="/contacto" className="inline-flex rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600">Ir a Contacto</Link>
        </div>
      </section>
    </div>
  );
}