"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function NavBar() {
  const [loggedIn, setLoggedIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    setLoggedIn(!!token);
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    setLoggedIn(false);
    router.push("/login");
  };

  return (
    <nav className="hidden md:flex items-center gap-4 text-sm">
      <Link href="/" className="hover:underline">Inicio</Link>
      <Link href="/dashboard" className="hover:underline">Panel</Link>
      <Link href="/categorias" className="hover:underline">Categorías</Link>
      <Link href="/productos" className="hover:underline">Productos</Link>
      {/* Puedes añadir más enlaces públicos como Contacto o Sobre Nosotros */}
      <span className="mx-2 text-gray-300 dark:text-gray-700">|</span>
      {loggedIn ? (
        <button onClick={logout} className="text-red-600 hover:underline">Cerrar sesión</button>
      ) : (
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-blue-600 hover:underline">Iniciar sesión</Link>
          <Link href="/register" className="inline-flex rounded-md bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700">Registrarse</Link>
        </div>
      )}
    </nav>
  );
}