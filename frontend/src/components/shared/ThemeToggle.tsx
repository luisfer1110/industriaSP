"use client";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  // next-themes ya persiste el tema en localStorage (clave "theme") y aplica la clase
  // "dark" al elemento raíz cuando corresponde. Aquí sólo usamos su API.
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Evita el desajuste entre SSR y CSR
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const isDark = resolvedTheme === "dark" || theme === "dark";
  const currentLabel = isDark ? "Oscuro" : "Claro"; // Muestra estado actual
  const nextLabel = isDark ? "claro" : "oscuro"; // Para accesibilidad en title/aria-label

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      // Accesibilidad: se comporta como un interruptor
      role="switch"
      aria-label={`Cambiar a modo ${nextLabel}`}
      aria-checked={isDark}
      title={`Tema actual: ${currentLabel}. Click para cambiar a ${nextLabel}.`}
      className="inline-flex items-center gap-2 rounded-md border border-gray-200 dark:border-gray-800 px-3 py-1 text-sm hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors duration-200"
    >
      {/* Los íconos heredan currentColor y cambian suavemente gracias a transition-colors */}
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
      <span>{currentLabel}</span>
    </button>
  );
}