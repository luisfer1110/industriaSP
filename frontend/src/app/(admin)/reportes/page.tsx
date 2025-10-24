"use client";
import React, { useEffect, useState } from "react";
import api from "@/lib/axios";

type AxiosErrorLike = { response?: { data?: { message?: string | string[] } } };

interface UsuarioRef {
  id: number;
  nombre?: string;
  email?: string;
}

interface PedidoRef {
  id: number;
  estado?: string;
}

interface Reporte {
  id: number;
  fecha: string;
  avance: number;
  observaciones?: string | null;
  usuarioId: number;
  pedidoId: number;
  usuario?: UsuarioRef | null;
  pedido?: PedidoRef | null;
}

export default function ReportesPage() {
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [pedidoId, setPedidoId] = useState<string>("");
  const [usuarioId, setUsuarioId] = useState<string>("");
  const [avance, setAvance] = useState<string>("0");
  const [observaciones, setObservaciones] = useState<string>("");
  const [editing, setEditing] = useState<Reporte | null>(null);

  const cargarReportes = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<Reporte[]>("/reportes");
      setReportes(res.data);
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike)?.response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al cargar reportes");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarReportes();
  }, []);

  const resetForm = () => {
    setPedidoId("");
    setUsuarioId("");
    setAvance("0");
    setObservaciones("");
    setEditing(null);
  };

  const crearReporte = async (e: React.FormEvent) => {
    e.preventDefault();
    const pid = Number(pedidoId);
    const uid = Number(usuarioId);
    const av = Number(avance);
    if (!pid || !uid || isNaN(av) || av < 0 || av > 100) {
      setError("Completa Pedido ID, Usuario ID y un avance entre 0 y 100");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.post<Reporte>("/reportes", {
        pedidoId: pid,
        usuarioId: uid,
        avance: av,
        observaciones: observaciones.trim() || undefined,
      });
      setReportes((prev) => [res.data, ...prev]);
      resetForm();
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike)?.response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al crear reporte");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const iniciarEdicion = (r: Reporte) => {
    setEditing(r);
    setPedidoId(String(r.pedidoId));
    setUsuarioId(String(r.usuarioId));
    setAvance(String(r.avance));
    setObservaciones(r.observaciones ?? "");
  };

  const cancelarEdicion = () => {
    resetForm();
  };

  const actualizarReporte = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const pid = Number(pedidoId);
    const uid = Number(usuarioId);
    const av = Number(avance);
    if (!pid || !uid || isNaN(av) || av < 0 || av > 100) {
      setError("Completa Pedido ID, Usuario ID y un avance entre 0 y 100");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.put<Reporte>(`/reportes/${editing.id}`, {
        pedidoId: pid,
        usuarioId: uid,
        avance: av,
        observaciones: observaciones.trim() || undefined,
      });
      setReportes((prev) => prev.map((r) => (r.id === editing.id ? res.data : r)));
      cancelarEdicion();
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike)?.response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al actualizar reporte");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const eliminarReporte = async (id: number) => {
    if (!confirm("¿Eliminar este reporte?")) return;
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/reportes/${id}`);
      setReportes((prev) => prev.filter((r) => r.id !== id));
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike)?.response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al eliminar reporte");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Reportes de Producción</h1>

      <form onSubmit={editing ? actualizarReporte : crearReporte} className="space-y-4 max-w-md">
        {error && (
          <div className="rounded bg-red-50 text-red-700 p-3 text-sm" role="alert">{error}</div>
        )}
        <div className="flex flex-col gap-2">
          <label className="text-sm" htmlFor="pedidoId">Pedido ID</label>
          <input
            id="pedidoId"
            type="number"
            min={1}
            value={pedidoId}
            onChange={(e) => setPedidoId(e.target.value)}
            className="border rounded px-3 py-2"
            placeholder="Ej: 1"
          />
        </div>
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
        <div className="flex flex-col gap-2">
          <label className="text-sm" htmlFor="avance">Avance (0-100)</label>
          <input
            id="avance"
            type="number"
            min={0}
            max={100}
            value={avance}
            onChange={(e) => setAvance(e.target.value)}
            className="border rounded px-3 py-2"
            placeholder="Ej: 50"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm" htmlFor="observaciones">Observaciones</label>
          <textarea
            id="observaciones"
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            className="border rounded px-3 py-2"
            placeholder="Opcional"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {loading ? "Procesando..." : editing ? "Actualizar" : "Crear reporte"}
          </button>
          {editing && (
            <button type="button" onClick={cancelarEdicion} className="border px-4 py-2 rounded">
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="space-y-2">
        <h2 className="text-xl font-medium">Listado</h2>
        {loading && reportes.length === 0 ? (
          <p>Cargando...</p>
        ) : reportes.length === 0 ? (
          <p className="text-sm text-gray-600">No hay reportes.</p>
        ) : (
          <table className="min-w-full border rounded overflow-hidden">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left p-2 border">ID</th>
                <th className="text-left p-2 border">Fecha</th>
                <th className="text-left p-2 border">Avance</th>
                <th className="text-left p-2 border">Observaciones</th>
                <th className="text-left p-2 border">Usuario</th>
                <th className="text-left p-2 border">Pedido</th>
                <th className="text-left p-2 border">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {reportes.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="p-2 border">{r.id}</td>
                  <td className="p-2 border">{new Date(r.fecha).toLocaleString()}</td>
                  <td className="p-2 border">{r.avance}%</td>
                  <td className="p-2 border">{r.observaciones || "-"}</td>
                  <td className="p-2 border">{r.usuario?.nombre ? `${r.usuario.nombre} (#${r.usuario.id})` : `#${r.usuarioId}`}</td>
                  <td className="p-2 border">{r.pedido?.estado ? `${r.pedido.estado} (#${r.pedido.id})` : `#${r.pedidoId}`}</td>
                  <td className="p-2 border">
                    <div className="flex items-center gap-2">
                      <button onClick={() => iniciarEdicion(r)} className="text-sm border px-3 py-1 rounded">Editar</button>
                      <button onClick={() => eliminarReporte(r.id)} className="text-sm border px-3 py-1 rounded">Eliminar</button>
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