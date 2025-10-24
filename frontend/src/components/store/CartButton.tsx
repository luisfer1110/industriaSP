"use client";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/components/store/CartProvider";
import { useState } from "react";
import CartDrawer from "./CartDrawer";

export default function CartButton() {
  const { items } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Abrir carrito"
        aria-expanded={open}
        aria-controls="cart-drawer"
        className="relative inline-flex items-center rounded-md border border-gray-300 dark:border-gray-700 px-3 py-1.5 hover:bg-gray-50 dark:hover:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
      >
        <ShoppingCart size={18} />
        {items.length > 0 && (
          <span className="absolute -top-1 -right-1 text-xs bg-blue-600 text-white rounded-full px-1">
            {items.length}
          </span>
        )}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <CartDrawer />
        </>
      )}
    </>
  );
}