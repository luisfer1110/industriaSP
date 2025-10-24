"use client";
import { Building2, ShieldCheck, Handshake, Users } from "lucide-react";
import Link from "next/link";

export default function EmpresaPage() {
  return (
    <div className="space-y-12">
      {/* Hero Empresa */}
      <section aria-label="Presentación de la empresa" className="rounded-2xl border border-gray-200 dark:border-gray-800 p-8 bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-950">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-semibold leading-tight">IndustriaSP</h1>
            <p className="text-muted-foreground text-lg">
              Soluciones industriales confiables para tus operaciones. Calidad, seguridad y soporte, enfocados en resultados.
            </p>
            <div className="flex gap-3">
              <Link href="/contacto" className="inline-flex rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600">Contactar</Link>
              <Link href="/ubicacion" className="inline-flex rounded-md border border-gray-300 dark:border-gray-700 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-900 focus:outline-none focus:ring-2">Ubicación</Link>
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-6 bg-white/50 dark:bg-gray-900/50">
            <ul className="space-y-2" role="list" aria-label="Puntos destacados">
              <li className="flex items-center gap-2"><Building2 size={18} /><span className="text-sm">Experiencia en el sector</span></li>
              <li className="flex items-center gap-2"><ShieldCheck size={18} /><span className="text-sm">Compromiso con la calidad</span></li>
              <li className="flex items-center gap-2"><Handshake size={18} /><span className="text-sm">Relaciones de largo plazo</span></li>
            </ul>
          </div>
        </div>
      </section>

      {/* Información corporativa */}
      <section aria-labelledby="valores-titulo" className="space-y-4">
        <h2 id="valores-titulo" className="text-xl font-semibold">Nuestra propuesta</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4">
            <div className="flex items-center gap-2"><Building2 size={18} /><span className="font-medium">Operaciones</span></div>
            <p className="text-sm text-muted-foreground mt-1">Procesos eficientes y cumplimiento de estándares.</p>
          </div>
          <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4">
            <div className="flex items-center gap-2"><ShieldCheck size={18} /><span className="font-medium">Calidad</span></div>
            <p className="text-sm text-muted-foreground mt-1">Enfoque en seguridad y confiabilidad.</p>
          </div>
          <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4">
            <div className="flex items-center gap-2"><Handshake size={18} /><span className="font-medium">Compromiso</span></div>
            <p className="text-sm text-muted-foreground mt-1">Acompañamiento durante todo el ciclo de compra.</p>
          </div>
          <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4">
            <div className="flex items-center gap-2"><Users size={18} /><span className="font-medium">Equipo</span></div>
            <p className="text-sm text-muted-foreground mt-1">Profesionales que te asesoran en cada paso.</p>
          </div>
        </div>
      </section>

      {/* Navegación contextual */}
      <section aria-label="Navegación entre páginas" className="rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <div className="flex flex-wrap gap-3">
          <Link href="/contacto" className="inline-flex rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600">Ir a Contacto</Link>
          <Link href="/ubicacion" className="inline-flex rounded-md border border-gray-300 dark:border-gray-700 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-900 focus:outline-none focus:ring-2">Ver Ubicación</Link>
        </div>
      </section>
    </div>
  );
}