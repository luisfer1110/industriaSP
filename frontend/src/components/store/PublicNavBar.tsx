"use client";
import Link from "next/link";
import Image from "next/image";
// import ThemeToggle from "@/components/shared/ThemeToggle"; // eliminado para modo claro permanente
import CartButton from "./CartButton";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu } from "lucide-react";

export default function PublicNavBar() {
  const pathname = usePathname();
  const isHome = pathname === "/" || pathname?.startsWith("/bienvenido");
  const isStore = pathname?.startsWith("/tienda") || pathname?.startsWith("/cotizar");
  const isCompany = pathname?.startsWith("/empresa");
  const isContact = pathname?.startsWith("/contacto");
  const isLocation = pathname?.startsWith("/ubicacion");

  const [open, setOpen] = useState(false);

  return (
    <header className="navbar" role="banner">
      <div className="container" style={{ display: "flex", alignItems: "center", gap: "0.75rem", justifyContent: "space-between", paddingBlock: "0.75rem" }}>
        <Link href="/" className="flex items-center gap-2 focus:outline-none" aria-label="Inicio">
          <Image src="/redisenio/3.jpg" alt="IndustriaSP" width={36} height={36} className="rounded-full border-default" />
          <span className="font-semibold">IndustriaSP</span>
        </Link>
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-1 text-sm">
          <Link href="/" aria-current={isHome ? "page" : undefined} className="nav-link">Inicio</Link>
          <Link href="/tienda" aria-current={isStore ? "page" : undefined} className="nav-link">Tienda</Link>
          <Link href="/empresa" aria-current={isCompany ? "page" : undefined} className="nav-link">Empresa</Link>
          <Link href="/contacto" aria-current={isContact ? "page" : undefined} className="nav-link">Contacto</Link>
          <Link href="/ubicacion" aria-current={isLocation ? "page" : undefined} className="nav-link">Ubicación</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="btn btn-outline" aria-label="Iniciar sesión">Iniciar sesión</Link>
          <Link href="/register" className="btn btn-primary" aria-label="Registrarse">Registrarse</Link>
          <CartButton />
          <button
            className="md:hidden btn btn-outline"
            aria-label="Abrir menú"
            aria-controls="mobile-menu"
            aria-expanded={open ? "true" : "false"}
            onClick={() => setOpen((o) => !o)}
          >
            <Menu size={18} />
          </button>
        </div>
      </div>
      {/* Menú móvil */}
      {open && (
        <div id="mobile-menu" className="md:hidden border-t">
          <nav className="container py-2 flex flex-col gap-1 text-sm" aria-label="Menú móvil">
            <Link href="/" className="nav-link" onClick={() => setOpen(false)}>Inicio</Link>
            <Link href="/tienda" className="nav-link" onClick={() => setOpen(false)}>Tienda</Link>
            <Link href="/empresa" className="nav-link" onClick={() => setOpen(false)}>Empresa</Link>
            <Link href="/contacto" className="nav-link" onClick={() => setOpen(false)}>Contacto</Link>
            <Link href="/ubicacion" className="nav-link" onClick={() => setOpen(false)}>Ubicación</Link>
          </nav>
        </div>
      )}
    </header>
  );
}