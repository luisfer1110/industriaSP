"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import api from "@/lib/axios";
import { FileText, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { getUserIdFromToken as getUserIdFromJwt } from "@/lib/jwt";

type BackendProducto = {
  id: number;
  nombre: string;
  precio: number | string;
  imagen?: string | null;
  categoria?: { id: number; nombre: string } | null;
};

function CotizarContent() {
  const searchParams = useSearchParams();
  const productIdParam = searchParams.get("productId");
  const [producto, setProducto] = useState<BackendProducto | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [cantidad, setCantidad] = useState<number>(1);
  const [mensaje, setMensaje] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!productIdParam) return;
      setLoading(true);
      setError(null);
      try {
        const res = await api.get<BackendProducto>(`/productos/${Number(productIdParam)}`);
        setProducto(res.data);
      } catch (error: unknown) {
        const message = (error as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
        setError(Array.isArray(message) ? message[0] : (message ?? "No se pudo cargar el producto"));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [productIdParam]);

  const headerTitle = useMemo(() => producto?.nombre ?? "Solicitud de cotización", [producto]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const usuarioId = getUserIdFromJwt(typeof window !== "undefined" ? localStorage.getItem("token") : null);
    if (!usuarioId) {
      toast.error("Debes iniciar sesión para solicitar cotización");
      return;
    }
    if (!producto) {
      toast.error("Selecciona un producto para cotizar");
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const precio = typeof producto.precio === "string" ? Number(producto.precio) : producto.precio;
      await api.post("/cotizaciones", {
        usuarioId,
        detalles: [
          { productoId: producto.id, cantidad, precioUnitario: precio },
        ],
      });
      setSubmitted(true);
      toast.success("Tu solicitud de cotización fue enviada");
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message || "No pudimos enviar tu solicitud";
      setError(Array.isArray(message) ? message[0] : message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Encabezado */}
      <section aria-label="Cotización" className="rounded-2xl border border-gray-200 dark:border-gray-800 p-8 bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-950">
        <div className="flex items-start justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold">Cotizar{headerTitle ? `: ${headerTitle}` : ""}</h1>
            <p className="text-muted-foreground mt-2">Debes iniciar sesión para solicitar una cotización.</p>
          </div>
          <FileText aria-hidden className="w-10 h-10 text-blue-600" />
        </div>
      </section>

      {/* Contexto del producto */}
      {producto && (
        <section aria-label="Producto a cotizar" className="rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="text-lg font-semibold">Producto</h2>
          <p className="text-sm text-muted-foreground">{producto.nombre}</p>
          <p className="text-xs text-muted-foreground mt-1">Precio ref.: ${ (typeof producto.precio === "string" ? Number(producto.precio) : producto.precio).toFixed(2) }</p>
        </section>
      )}

      {/* Formulario */}
      <section aria-labelledby="form-title" className="rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <h2 id="form-title" className="text-lg font-semibold">Datos para la cotización</h2>

        {submitted ? (
          <div className="mt-4 flex items-center gap-2 text-green-700 dark:text-green-400">
            <CheckCircle2 size={18} />
            <span className="text-sm">Tu solicitud fue enviada. Puedes ver el estado en el panel de administración.</span>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-4 space-y-4" noValidate>
            {!getUserIdFromJwt(typeof window !== "undefined" ? localStorage.getItem("token") : null) && (
              <div className="rounded bg-yellow-50 text-yellow-800 p-3 text-sm">
                Debes <Link href="/login" className="underline">iniciar sesión</Link> para enviar una cotización.
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="quantity" className="block text-sm font-medium">Cantidad</label>
                <input id="quantity" type="number" min={1} className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-700 px-3 py-2" value={cantidad} onChange={(e) => setCantidad(Number(e.target.value))} />
              </div>
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium">Detalles adicionales</label>
              <textarea id="message" rows={4} className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-700 px-3 py-2" value={mensaje} onChange={(e) => setMensaje(e.target.value)} />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex items-center gap-3">
              <button type="submit" disabled={loading || !getUserIdFromJwt(typeof window !== "undefined" ? localStorage.getItem("token") : null)} className="inline-flex rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600">
                Enviar cotización
              </button>
              <Link href="/tienda" className="inline-flex rounded-md border border-gray-300 dark:border-gray-700 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-900">Volver a tienda</Link>
            </div>
          </form>
        )}
      </section>

      {/* Enlaces contextuales */}
      <section aria-label="Navegación" className="rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <div className="flex flex-wrap gap-3">
          <Link href="/empresa" className="inline-flex rounded-md border border-gray-300 dark:border-gray-700 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-900">Empresa</Link>
          <Link href="/contacto" className="inline-flex rounded-md border border-gray-300 dark:border-gray-700 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-900">Contacto</Link>
          <Link href="/ubicacion" className="inline-flex rounded-md border border-gray-300 dark:border-gray-700 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-900">Ubicación</Link>
        </div>
      </section>
    </div>
  );
}

export default function CotizarPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <CotizarContent />
    </Suspense>
  );
}