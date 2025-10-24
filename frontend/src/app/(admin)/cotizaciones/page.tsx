"use client";
import React, { useEffect, useState } from "react";
import api from "@/lib/axios";
import { getMonitoringSocket } from "@/lib/socket";

type CotizacionEstado = "PENDIENTE" | "ENVIADA" | "APROBADA" | "RECHAZADA";

interface UsuarioRef { id: number; nombre?: string; email?: string }

interface Cotizacion {
  id: number;
  fecha: string;
  estado: CotizacionEstado;
  totalEstimado: string | number;
  usuarioId: number;
  usuario?: UsuarioRef | null;
}

interface DetalleInput { productoId: string; cantidad: string; precioUnitario: string }

export default function CotizacionesPage() {
  const [cots, setCots] = useState<Cotizacion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Crear
  const [usuarioId, setUsuarioId] = useState<string>("");
  const [detalles, setDetalles] = useState<DetalleInput[]>([{ productoId: "", cantidad: "", precioUnitario: "" }]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [wsConnected, setWsConnected] = useState<boolean>(false);

  const cargar = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<Cotizacion[]>("/cotizaciones");
      setCots(res.data);
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al cargar cotizaciones");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  // Real-time sincronización por WebSocket
  useEffect(() => {
    const socket = getMonitoringSocket();
    const onConnect = () => setWsConnected(true);
    const onDisconnect = () => setWsConnected(false);
    const onCreated = (payload: unknown) => {
      if (payload && typeof payload === "object" && "id" in payload) {
        setCots((prev) => [payload as Cotizacion, ...prev]);
      }
    };
    const onUpdated = (payload: unknown) => {
      if (payload && typeof payload === "object" && "id" in payload) {
        setCots((prev) => prev.map((c) => (c.id === (payload as Cotizacion).id ? (payload as Cotizacion) : c)));
      }
    };
    const onDeleted = (payload: unknown) => {
      if (payload && typeof payload === "object" && "id" in payload) {
        setCots((prev) => prev.filter((c) => c.id !== (payload as Cotizacion).id));
      }
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("cotizacion:created", onCreated);
    socket.on("cotizacion:updated", onUpdated);
    socket.on("cotizacion:deleted", onDeleted);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("cotizacion:created", onCreated);
      socket.off("cotizacion:updated", onUpdated);
      socket.off("cotizacion:deleted", onDeleted);
    };
  }, []);

  const addDetalle = () => {
    setDetalles((prev) => [...prev, { productoId: "", cantidad: "", precioUnitario: "" }]);
  };

  const removeDetalle = (idx: number) => {
    setDetalles((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateDetalle = (idx: number, field: keyof DetalleInput, value: string) => {
    setDetalles((prev) => prev.map((d, i) => (i === idx ? { ...d, [field]: value } : d)));
  };

  const resetForm = () => {
    setUsuarioId("");
    setDetalles([{ productoId: "", cantidad: "", precioUnitario: "" }]);
    setEditingId(null);
  };

  const submitCotizacion = async (e: React.FormEvent) => {
    e.preventDefault();
    const uid = Number(usuarioId);
    const dets = detalles
      .map((d) => ({ productoId: Number(d.productoId), cantidad: Number(d.cantidad), precioUnitario: Number(d.precioUnitario) }))
      .filter((d) => d.productoId && d.cantidad && d.precioUnitario >= 0);

    if (!uid || dets.length === 0) {
      setError("Completa Usuario ID y al menos un detalle válido");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (editingId) {
        const res = await api.put(`/cotizaciones/${editingId}`, { usuarioId: uid, detalles: dets });
        setCots((prev) => prev.map((c) => (c.id === editingId ? res.data : c)));
      } else {
        const res = await api.post<Cotizacion>("/cotizaciones", { usuarioId: uid, detalles: dets });
        setCots((prev) => [res.data, ...prev]);
      }
      resetForm();
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al guardar cotización");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const editar = (c: Cotizacion) => {
    setEditingId(c.id);
    setUsuarioId(String(c.usuarioId));
    // For editing, require user to re-enter detalles
    setDetalles([{ productoId: "", cantidad: "", precioUnitario: "" }]);
  };

  const eliminar = async (id: number) => {
    if (!confirm("¿Eliminar cotización?")) return;
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/cotizaciones/${id}`);
      setCots((prev) => prev.filter((c) => c.id !== id));
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al eliminar cotización");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Cotizaciones</h1>
        <span className={`text-xs px-2 py-1 rounded ${wsConnected ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>WS {wsConnected ? 'Conectado' : 'Desconectado'}</span>
      </div>

      <form onSubmit={submitCotizacion} className="space-y-4 max-w-xl">
        {error && (<div className="rounded bg-red-50 text-red-700 p-3 text-sm" role="alert">{error}</div>)}
        <div className="flex flex-col gap-2">
          <label className="text-sm" htmlFor="usuarioId">Usuario ID</label>
          <input
            id="usuarioId"
            type="number"
            min={1}
            value={usuarioId}
            onChange={(e) => setUsuarioId(e.target.value)}
            className="border rounded px-3 py-2"
            placeholder="Ej: 1"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Detalles</span>
            <button type="button" onClick={addDetalle} className="text-sm border px-3 py-1 rounded">Añadir detalle</button>
          </div>
          {detalles.map((d, idx) => (
            <div key={idx} className="grid grid-cols-3 gap-2 items-end">
              <div className="flex flex-col gap-1">
                <label className="text-xs">Producto ID</label>
                <input type="number" min={1} value={d.productoId} onChange={(e) => updateDetalle(idx, "productoId", e.target.value)} className="border rounded px-2 py-1" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs">Cantidad</label>
                <input type="number" min={1} value={d.cantidad} onChange={(e) => updateDetalle(idx, "cantidad", e.target.value)} className="border rounded px-2 py-1" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs">Precio unitario</label>
                <input type="number" min={0} step="0.01" value={d.precioUnitario} onChange={(e) => updateDetalle(idx, "precioUnitario", e.target.value)} className="border rounded px-2 py-1" />
              </div>
              <div className="col-span-3">
                <button type="button" onClick={() => removeDetalle(idx)} className="text-xs border px-2 py-1 rounded">Quitar</button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50">
            {loading ? "Procesando..." : editingId ? "Actualizar" : "Crear cotización"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="border px-4 py-2 rounded">Cancelar</button>
          )}
        </div>
      </form>

      <div className="space-y-2">
        <h2 className="text-xl font-medium">Listado</h2>
        {loading && cots.length === 0 ? (
          <p>Cargando...</p>
        ) : cots.length === 0 ? (
          <p className="text-sm text-gray-600">No hay cotizaciones.</p>
        ) : (
          <table className="min-w-full border rounded overflow-hidden">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left p-2 border">ID</th>
                <th className="text-left p-2 border">Fecha</th>
                <th className="text-left p-2 border">Estado</th>
                <th className="text-left p-2 border">Total estimado</th>
                <th className="text-left p-2 border">Usuario</th>
                <th className="text-left p-2 border">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cots.map((c) => (
                <tr key={c.id} className="border-t">
                  <td className="p-2 border">{c.id}</td>
                  <td className="p-2 border">{new Date(c.fecha).toLocaleString()}</td>
                  <td className="p-2 border">{c.estado}</td>
                  <td className="p-2 border">{typeof c.totalEstimado === "string" ? c.totalEstimado : Number(c.totalEstimado).toFixed(2)}</td>
                  <td className="p-2 border">{c.usuario?.nombre ? `${c.usuario.nombre} (#${c.usuario.id})` : `#${c.usuarioId}`}</td>
                  <td className="p-2 border">
                    <div className="flex items-center gap-2">
                      <button onClick={() => editar(c)} className="text-sm border px-3 py-1 rounded">Editar</button>
                      <button onClick={() => eliminar(c.id)} className="text-sm border px-3 py-1 rounded">Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}


// Define a narrow Axios-like error shape used for message extraction in catch blocks
type AxiosErrorLike = {
  response?: {
    data?: {
      message?: unknown;
    };
  };
  message?: string;
};