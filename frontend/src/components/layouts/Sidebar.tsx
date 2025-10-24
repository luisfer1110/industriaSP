import Link from "next/link";
import { LayoutDashboard, Package, ListTree, ClipboardList, HandCoins, Users, Boxes, BarChart2 } from "lucide-react";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/productos", label: "Productos", icon: Package },
  { href: "/categorias", label: "Categorías", icon: ListTree },
  { href: "/pedidos", label: "Pedidos", icon: ClipboardList },
  { href: "/cotizaciones", label: "Cotizaciones", icon: HandCoins },
  { href: "/usuarios", label: "Usuarios", icon: Users },
  { href: "/inventario", label: "Inventario", icon: Boxes },
  { href: "/reportes", label: "Reportes", icon: BarChart2 },
];

export default function Sidebar() {
  return (
    <aside className="w-60 shrink-0 border-r border-gray-200 dark:border-gray-800 h-[calc(100vh-56px)] sticky top-[56px]">
      <nav className="p-3 space-y-1">
        {nav.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-900"
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}