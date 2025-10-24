"use client";
import React, { useEffect, useState } from "react";
import api from "@/lib/axios";

interface ProductoRef {
  id: number;
  nombre?: string;
  stock?: number;
}

type InventarioEstado = "DISPONIBLE" | "RESERVADO" | "AGOTADO";

interface InventarioItem {
  id: number;
  productoId: number;
  stockActual: number;
  ubicacion?: string | null;
  estado: InventarioEstado;
  updatedAt: string;
  producto?: ProductoRef | null;
}

export default function InventarioPage() {
  const [items, setItems] = useState<InventarioItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Inline edit state per productoId
  const [editMap, setEditMap] = useState<Record<number, { stockActual: string; ubicacion: string; estado: InventarioEstado }>>({});

  // Ajuste rápido
  const [ajusteProductoId, setAjusteProductoId] = useState<string>("");
  const [ajusteDelta, setAjusteDelta] = useState<string>("0");

  const estados: InventarioEstado[] = ["DISPONIBLE", "RESERVADO", "AGOTADO"];

  const cargarInventario = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<InventarioItem[]>("/inventario");
      const data = res.data;
      setItems(data);
      // Initialize edit map with current values
      const initial: Record<number, { stockActual: string; ubicacion: string; estado: InventarioEstado }> = {};
      data.forEach((it) => {
        initial[it.productoId] = {
          stockActual: String(it.stockActual ?? 0),
          ubicacion: it.ubicacion ?? "",
          estado: it.estado ?? "DISPONIBLE",
        };
      });
      setEditMap(initial);
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al cargar inventario");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarInventario();
  }, []);

  const handleEditChange = (productoId: number, field: "stockActual" | "ubicacion" | "estado", value: string) => {
    setEditMap((prev) => ({
      ...prev,
      [productoId]: {
        ...(prev[productoId] ?? { stockActual: "0", ubicacion: "", estado: "DISPONIBLE" }),
        [field]: value,
      },
    }));
  };

  const guardarFila = async (productoId: number) => {
    const edit = editMap[productoId];
    if (!edit) return;
    const stock = Number(edit.stockActual);
    if (isNaN(stock) || stock < 0) {
      setError("Stock debe ser un número >= 0");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const payload: { stockActual: number; ubicacion?: string; estado: InventarioEstado } = {
        stockActual: stock,
        ubicacion: edit.ubicacion?.trim() || undefined,
        estado: edit.estado,
      };
      const res = await api.put<InventarioItem>(`/inventario/${productoId}`, payload);
      setItems((prev) => prev.map((it) => (it.productoId === productoId ? res.data : it)));
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al guardar inventario");
      setError(message);
    } finally {
      setLoading(false);
    }
   };

  const ajustarStock = async (e: React.FormEvent) => {
    e.preventDefault();
    const pid = Number(ajusteProductoId);
    const delta = Number(ajusteDelta);
    if (!pid || isNaN(delta)) {
      setError("Completa Producto ID y delta");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.patch(`/inventario/${pid}/ajustar`, { delta });
      // After adjusting, refresh current list
      await cargarInventario();
      setAjusteProductoId("");
      setAjusteDelta("0");
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al ajustar stock");
      setError(message);
    } finally {
      setLoading(false);
    }
   };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Inventario</h1>

      <form onSubmit={ajustarStock} className="space-y-3 max-w-md">
        {error && (
          <div className="rounded bg-red-50 text-red-700 p-3 text-sm" role="alert">{error}</div>
        )}
        <div className="flex flex-col gap-2">
          <label className="text-sm" htmlFor="ajusteProductoId">Producto ID</label>
          <input
            id="ajusteProductoId"
            type="number"
            min={1}
            value={ajusteProductoId}
            onChange={(e) => setAjusteProductoId(e.target.value)}
            className="border rounded px-3 py-2"
            placeholder="Ej: 1"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm" htmlFor="ajusteDelta">Delta</label>
          <input
            id="ajusteDelta"
            type="number"
            value={ajusteDelta}
            onChange={(e) => setAjusteDelta(e.target.value)}
            className="border rounded px-3 py-2"
            placeholder="Ej: -3 o 5"
          />
        </div>
        <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50">
          {loading ? "Procesando..." : "Ajustar stock"}
        </button>
      </form>

      <div className="space-y-2">
        <h2 className="text-xl font-medium">Listado</h2>
        {loading && items.length === 0 ? (
          <p>Cargando...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-gray-600">No hay inventario cargado.</p>
        ) : (
          <table className="min-w-full border rounded overflow-hidden">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left p-2 border">Producto</th>
                <th className="text-left p-2 border">Stock Producto</th>
                <th className="text-left p-2 border">Stock Actual</th>
                <th className="text-left p-2 border">Ubicación</th>
                <th className="text-left p-2 border">Estado</th>
                <th className="text-left p-2 border">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => {
                const edit = editMap[it.productoId] ?? { stockActual: String(it.stockActual ?? 0), ubicacion: it.ubicacion ?? "", estado: it.estado };
                return (
                  <tr key={it.id} className="border-t">
                    <td className="p-2 border">{it.producto?.nombre ? `${it.producto.nombre} (#${it.producto.id})` : `#${it.productoId}`}</td>
                    <td className="p-2 border">{it.producto?.stock ?? "-"}</td>
                    <td className="p-2 border">
                      <input
                        type="number"
                        min={0}
                        value={edit.stockActual}
                        onChange={(e) => handleEditChange(it.productoId, "stockActual", e.target.value)}
                        className="border rounded px-2 py-1 w-24"
                      />
                    </td>
                    <td className="p-2 border">
                      <input
                        type="text"
                        value={edit.ubicacion}
                        onChange={(e) => handleEditChange(it.productoId, "ubicacion", e.target.value)}
                        className="border rounded px-2 py-1"
                        placeholder="Ej: Depósito A"
                      />
                    </td>
                    <td className="p-2 border">
                      <select
                        value={edit.estado}
                        onChange={(e) => handleEditChange(it.productoId, "estado", e.target.value)}
                        className="border rounded px-2 py-1"
                      >
                        {estados.map((es) => (
                          <option key={es} value={es}>{es}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-2 border">
                      <button onClick={() => guardarFila(it.productoId)} className="text-sm border px-3 py-1 rounded">Guardar</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

type AxiosErrorLike = {
  response?: {
    data?: {
      message?: unknown;
    };
  };
  message?: string;
};