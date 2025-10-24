"use client";
import Link from "next/link";
import { Mail, Phone, MapPin, Facebook, Instagram, Linkedin, Youtube } from "lucide-react";

export default function Footer() {
  return (
    <footer role="contentinfo" className="mt-12" aria-label="Pie de página">
      <div className="container">
        <div className="grid-3 items-start">
          <div className="card p-4">
            <h3 className="text-lg font-semibold mb-2">IndustriaSP</h3>
            <p className="text-sm text-secondary">Soluciones industriales y suministro confiable de productos.</p>
            <div className="mt-3 flex items-center gap-2 text-sm">
              <MapPin size={16} /> Av. Industria 123, Ciudad, País
            </div>
          </div>
          <div className="card p-4">
            <h3 className="text-lg font-semibold mb-2">Enlaces</h3>
            <nav className="flex flex-col gap-1 text-sm" aria-label="Enlaces del sitio">
              <Link href="/" className="nav-link">Inicio</Link>
              <Link href="/tienda" className="nav-link">Tienda</Link>
              <Link href="/empresa" className="nav-link">Empresa</Link>
              <Link href="/contacto" className="nav-link">Contacto</Link>
              <Link href="/ubicacion" className="nav-link">Ubicación</Link>
            </nav>
          </div>
          <div className="card p-4">
            <h3 className="text-lg font-semibold mb-2">Contacto</h3>
            <ul className="space-y-2 text-sm" aria-label="Datos de contacto">
              <li className="flex items-center gap-2"><Phone size={16} /> <a href="tel:+541100000000" className="hover:underline">+54 11 0000-0000</a></li>
              <li className="flex items-center gap-2"><Mail size={16} /> <a href="mailto:ventas@industriasp.com" className="hover:underline">ventas@industriasp.com</a></li>
            </ul>
            <div className="mt-3 flex items-center gap-3" aria-label="Redes sociales">
              <Link href="#" aria-label="Facebook" className="btn btn-outline"><Facebook size={16} /></Link>
              <Link href="#" aria-label="Instagram" className="btn btn-outline"><Instagram size={16} /></Link>
              <Link href="#" aria-label="LinkedIn" className="btn btn-outline"><Linkedin size={16} /></Link>
              <Link href="#" aria-label="YouTube" className="btn btn-outline"><Youtube size={16} /></Link>
            </div>
          </div>
        </div>
        <div className="text-xs text-secondary mt-4 py-3 border-t">© {new Date().getFullYear()} IndustriaSP. Todos los derechos reservados.</div>
      </div>
    </footer>
  );
}