"use client";
import React, { useEffect, useMemo, useState } from "react";
import api from "@/lib/axios";
import ProductCard from "@/components/store/ProductCard";
import { getMonitoringSocket } from "@/lib/socket";

type BackendProducto = {
  id: number;
  nombre: string;
  descripcion?: string | null;
  precio: number | string;
  stock: number;
  imagen?: string | null;
  categoriaId: number;
  categoria?: { id: number; nombre: string } | null;
};

export default function TiendaPage() {
  const [products, setProducts] = useState<BackendProducto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<string>("Todas");
  const [q, setQ] = useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<BackendProducto[]>("/productos", { params: q ? { q } : {} });
      setProducts(res.data);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      setError(Array.isArray(message) ? message[0] : (message ?? "Error al cargar productos"));
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const t = setTimeout(() => { load(); }, 300);
    return () => clearTimeout(t);
  }, [q, load]);

  // Actualización en tiempo real cuando el admin crea/edita/elimina productos
  useEffect(() => {
    const socket = getMonitoringSocket();
    const refresh = () => { load(); };
    const events = ["producto:created", "producto:updated", "producto:deleted"] as const;
    for (const ev of events) socket.on(ev, refresh);
    return () => {
      for (const ev of events) socket.off(ev, refresh);
    };
  }, [load]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    set.add("Todas");
    products.forEach((p) => { const name = p.categoria?.nombre || "General"; set.add(name); });
    return Array.from(set);
  }, [products]);

  const filtered = useMemo(() => {
    const list = category === "Todas" ? products : products.filter((p) => (p.categoria?.nombre || "General") === category);
    return list.map((p) => ({
      id: p.id,
      name: p.nombre,
      price: typeof p.precio === "string" ? Number(p.precio) : p.precio,
      image: p.imagen || undefined,
      category: p.categoria?.nombre || "General",
    }));
  }, [products, category]);

  return (
    <div className="space-y-6">
      <section className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">Tienda</h2>
        <div className="flex-1 max-w-md">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar productos..."
            className="w-full rounded-md border px-3 py-1.5 text-sm bg-transparent"
          />
        </div>
        <div className="flex items-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-md border px-3 py-1 text-sm ${category === c ? "bg-blue-600 text-white border-blue-600" : "hover:bg-gray-50 dark:hover:bg-gray-900"}`}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      {error && <div className="text-sm text-red-600">{error}</div>}
      {loading ? (
        <p>Cargando productos...</p>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full text-sm text-muted-foreground">No hay productos para mostrar.</div>
          )}
        </section>
      )}
    </div>
  );
}