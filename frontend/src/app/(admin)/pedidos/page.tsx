"use client";
import React, { useEffect, useState } from "react";
import api from "@/lib/axios";

interface UsuarioRef { id: number; nombre?: string; email?: string }
interface ProductoRef { id: number; nombre?: string; precio?: string | number }
interface Detalle { id: number; cantidad: number; subtotal: string | number; productoId: number; producto?: ProductoRef | null }

type PedidoEstado = "PENDIENTE" | "EN_PROCESO" | "COMPLETADO" | "CANCELADO";

interface Pedido {
  id: number;
  fecha: string;
  estado: PedidoEstado;
  total: string | number;
  usuarioId: number;
  usuario?: UsuarioRef | null;
  detalles: Detalle[];
}

export default function PedidosPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openDetails, setOpenDetails] = useState<Record<number, boolean>>({});
  const [estadoMap, setEstadoMap] = useState<Record<number, PedidoEstado>>({});

  const estados: PedidoEstado[] = ["PENDIENTE", "EN_PROCESO", "COMPLETADO", "CANCELADO"];

  const cargarPedidos = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<Pedido[]>("/pedidos");
      const data = res.data;
      setPedidos(data);
      const initEstado: Record<number, PedidoEstado> = {};
      data.forEach((p) => { initEstado[p.id] = p.estado; });
      setEstadoMap(initEstado);
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al cargar pedidos");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargarPedidos(); }, []);

  const toggleDetails = (id: number) => {
    setOpenDetails((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleEstadoChange = (id: number, estado: PedidoEstado) => {
    setEstadoMap((prev) => ({ ...prev, [id]: estado }));
  };

  const guardarEstado = async (id: number) => {
    const nuevo = estadoMap[id];
    if (!nuevo) return;
    setLoading(true);
    setError(null);
    try {
      await api.put(`/pedidos/${id}/estado`, { estado: nuevo });
      setPedidos((prev) => prev.map((p) => (p.id === id ? { ...p, estado: nuevo } : p)));
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al actualizar estado");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const eliminarPedido = async (id: number) => {
    if (!confirm("¿Eliminar pedido?")) return;
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/pedidos/${id}`);
      setPedidos((prev) => prev.filter((p) => p.id !== id));
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al eliminar pedido");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Pedidos</h1>
      {error && (<div className="rounded bg-red-50 text-red-700 p-3 text-sm" role="alert">{error}</div>)}
      <div className="space-y-2">
        <h2 className="text-xl font-medium">Listado</h2>
        {loading && pedidos.length === 0 ? (
          <p>Cargando...</p>
        ) : pedidos.length === 0 ? (
          <p className="text-sm text-gray-600">No hay pedidos.</p>
        ) : (
          <table className="min-w-full border rounded overflow-hidden">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left p-2 border">ID</th>
                <th className="text-left p-2 border">Fecha</th>
                <th className="text-left p-2 border">Usuario</th>
                <th className="text-left p-2 border">Estado</th>
                <th className="text-left p-2 border">Total</th>
                <th className="text-left p-2 border">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map((p) => (
                <React.Fragment key={p.id}>
                  <tr className="border-t">
                    <td className="p-2 border">{p.id}</td>
                    <td className="p-2 border">{new Date(p.fecha).toLocaleString()}</td>
                    <td className="p-2 border">{p.usuario?.nombre ? `${p.usuario.nombre} (#${p.usuario.id})` : `#${p.usuarioId}`}</td>
                    <td className="p-2 border">
                      <div className="flex items-center gap-2">
                        <select value={estadoMap[p.id]} onChange={(e) => handleEstadoChange(p.id, e.target.value as PedidoEstado)} className="border rounded px-2 py-1">
                          {estados.map((es) => (<option key={es} value={es}>{es}</option>))}
                        </select>
                        <button onClick={() => guardarEstado(p.id)} className="text-sm border px-3 py-1 rounded">Guardar estado</button>
                      </div>
                    </td>
                    <td className="p-2 border">{typeof p.total === "string" ? p.total : Number(p.total).toFixed(2)}</td>
                    <td className="p-2 border">
                      <div className="flex items-center gap-2">
                        <button onClick={() => toggleDetails(p.id)} className="text-sm border px-3 py-1 rounded">{openDetails[p.id] ? "Ocultar" : "Ver detalles"}</button>
                        <button onClick={() => eliminarPedido(p.id)} className="text-sm border px-3 py-1 rounded">Eliminar</button>
                      </div>
                    </td>
                  </tr>
                  {openDetails[p.id] && (
                    <tr>
                      <td colSpan={6} className="p-2 border bg-gray-50">
                        <table className="min-w-full">
                          <thead>
                            <tr>
                              <th className="text-left p-2">Producto</th>
                              <th className="text-left p-2">Cantidad</th>
                              <th className="text-left p-2">Subtotal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {p.detalles.map((d) => (
                              <tr key={d.id}>
                                <td className="p-2">{d.producto?.nombre ? `${d.producto.nombre} (#${d.producto.id})` : `#${d.productoId}`}</td>
                                <td className="p-2">{d.cantidad}</td>
                                <td className="p-2">{typeof d.subtotal === "string" ? d.subtotal : Number(d.subtotal).toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// Define a narrow Axios-like error shape for safe error handling without `any`
type AxiosErrorLike = {
  response?: {
    data?: {
      message?: unknown;
    };
  };
  message?: string;
};