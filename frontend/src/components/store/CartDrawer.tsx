"use client";
import { useCart } from "@/components/store/CartProvider";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import api from "@/lib/axios";
import { getUserIdFromToken as getUserIdFromJwt } from "@/lib/jwt";

export default function CartDrawer() {
  const { items, removeItem, updateQty, total, clear } = useCart();
  const [processing, setProcessing] = useState(false);

  const checkout = async () => {
    const usuarioId = getUserIdFromJwt(typeof window !== "undefined" ? localStorage.getItem("token") : null);
    if (!usuarioId) {
      toast.error("Debes iniciar sesión para comprar");
      return;
    }
    if (items.length === 0) return;
    try {
      setProcessing(true);
      const payload = {
        usuarioId,
        detalles: items.map((i) => ({ productoId: Number(i.id), cantidad: i.quantity })),
      };
      await api.post("/pedidos", payload);
      toast.success("Compra realizada correctamente");
      clear();
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message || "No fue posible procesar la compra";
      toast.error(Array.isArray(message) ? message[0] : message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      id="cart-drawer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="carrito-titulo"
      className="fixed right-0 top-0 h-full w-full sm:w-[420px] bg-white dark:bg-gray-950 border-l border-gray-200 dark:border-gray-800 shadow-xl z-50 p-4 overflow-y-auto"
    >
      <h3 id="carrito-titulo" className="text-lg font-semibold mb-3">Tu carrito</h3>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aún no agregaste productos.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 rounded-md border border-gray-200 dark:border-gray-800 p-2">
              <div className="relative w-14 h-14 bg-gray-50 dark:bg-gray-900 rounded">
                <Image src={item.image || "/next.svg"} alt={item.name} fill className="object-contain p-2" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm">{item.name}</span>
                  <button onClick={() => removeItem(item.id)} className="text-red-600 hover:underline text-xs flex items-center gap-1">
                    <Trash2 size={14} /> Quitar
                  </button>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQty(item.id, item.quantity - 1)} className="rounded border px-2" aria-label="Disminuir cantidad">-</button>
                    <span className="text-sm" aria-live="polite">{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, item.quantity + 1)} className="rounded border px-2" aria-label="Aumentar cantidad">+</button>
                  </div>
                  <span className="text-sm font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-800">
            <span className="font-semibold">Total</span>
            <span className="font-bold">${total.toFixed(2)}</span>
          </div>

          <button
            onClick={checkout}
            disabled={processing || items.length === 0}
            className="w-full inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
          >
            {processing ? "Procesando..." : "Comprar ahora"}
          </button>
        </div>
      )}
    </div>
  );
}