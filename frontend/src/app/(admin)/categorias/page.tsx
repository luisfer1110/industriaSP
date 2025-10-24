"use client";
import React, { useEffect, useState } from "react";
import api from "@/lib/axios";

interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Categoria | null>(null);

  const cargarCategorias = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<Categoria[]>("/categorias");
      setCategorias(res.data);
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al cargar categorías");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarCategorias();
  }, []);

  const crearCategoria = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setError("El nombre es obligatorio");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.post<Categoria>("/categorias", {
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || undefined,
      });
      setCategorias((prev) => [res.data, ...prev]);
      setNombre("");
      setDescripcion("");
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al crear categoría");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const iniciarEdicion = (c: Categoria) => {
    setEditing(c);
    setNombre(c.nombre);
    setDescripcion(c.descripcion ?? "");
  };

  const cancelarEdicion = () => {
    setEditing(null);
    setNombre("");
    setDescripcion("");
  };

  const actualizarCategoria = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!nombre.trim()) {
      setError("El nombre es obligatorio");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.put<Categoria>(`/categorias/${editing.id}`, {
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || undefined,
      });
      setCategorias((prev) => prev.map((c) => (c.id === editing.id ? res.data : c)));
      cancelarEdicion();
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al actualizar categoría");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const eliminarCategoria = async (id: number) => {
    if (!confirm("¿Eliminar esta categoría?")) return;
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/categorias/${id}`);
      setCategorias((prev) => prev.filter((c) => c.id !== id));
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al eliminar categoría");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Categorías</h1>

      <form onSubmit={editing ? actualizarCategoria : crearCategoria} className="space-y-4 max-w-md">
        {error && (
          <div className="rounded bg-red-50 text-red-700 p-3 text-sm" role="alert">{error}</div>
        )}
        <div className="flex flex-col gap-2">
          <label className="text-sm" htmlFor="nombre">Nombre</label>
          <input
            id="nombre"
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="border rounded px-3 py-2"
            placeholder="Ej: Metales"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm" htmlFor="descripcion">Descripción</label>
          <input
            id="descripcion"
            type="text"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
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
            {loading ? "Procesando..." : editing ? "Actualizar" : "Crear categoría"}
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
        {loading && categorias.length === 0 ? (
          <p>Cargando...</p>
        ) : categorias.length === 0 ? (
          <p className="text-sm text-gray-600">No hay categorías.</p>
        ) : (
          <ul className="divide-y" role="list" aria-label="Listado de categorías">
            {categorias.map((c) => (
              <li key={c.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-medium">{c.nombre}</p>
                  {c.descripcion && (
                    <p className="text-sm text-gray-600">{c.descripcion}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => iniciarEdicion(c)} className="text-sm border px-3 py-1 rounded">Editar</button>
                  <button onClick={() => eliminarCategoria(c.id)} className="text-sm border px-3 py-1 rounded">Eliminar</button>
                  <span className="text-xs text-gray-500">{new Date(c.createdAt).toLocaleString()}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// Narrow Axios-like error shape to safely read response.data.message without using `any`
type AxiosErrorLike = {
  response?: {
    data?: {
      message?: unknown;
    };
  };
  message?: string;
};