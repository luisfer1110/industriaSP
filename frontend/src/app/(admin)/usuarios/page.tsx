"use client";
import React, { useEffect, useMemo, useState } from "react";
import api from "@/lib/axios";

interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: "ADMIN" | "USER";
  createdAt: string;
  updatedAt: string;
}

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState<Usuario["rol"]>("USER");

  const canSubmit = useMemo(() => {
    return nombre.trim().length > 0 && /.+@.+\..+/.test(email) && password.length >= 6;
  }, [nombre, email, password]);

  const cargarUsuarios = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<Usuario[]>("/usuarios");
      setUsuarios(res.data);
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al cargar usuarios");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const crearUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) {
      setError("Completa nombre, email válido y contraseña de al menos 6 caracteres");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.post<Usuario>("/usuarios", {
        nombre: nombre.trim(),
        email: email.trim(),
        password,
        rol,
      });
      setUsuarios((prev) => [res.data, ...prev]);
      setNombre("");
      setEmail("");
      setPassword("");
      setRol("USER");
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al crear usuario");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const eliminarUsuario = async (id: number) => {
    if (!confirm("¿Eliminar este usuario?")) return;
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/usuarios/${id}`);
      setUsuarios((prev) => prev.filter((u) => u.id !== id));
    } catch (err: unknown) {
      const axiosMessage = (err as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (err instanceof Error ? err.message : "Error al eliminar usuario");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Usuarios</h1>

      <form onSubmit={crearUsuario} className="space-y-4 max-w-md">
        {error && <div className="rounded bg-red-50 text-red-700 p-3 text-sm" role="alert">{error}</div>}
        <div className="flex flex-col gap-2">
          <label className="text-sm" htmlFor="nombre">Nombre</label>
          <input id="nombre" type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} className="border rounded px-3 py-2" />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm" htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="border rounded px-3 py-2" />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm" htmlFor="password">Contraseña</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="border rounded px-3 py-2" />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm" htmlFor="rol">Rol</label>
          <select id="rol" value={rol} onChange={(e) => setRol(e.target.value as Usuario["rol"]) } className="border rounded px-3 py-2">
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>
        <button type="submit" disabled={loading || !canSubmit} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50">
          {loading ? "Procesando..." : "Crear usuario"}
        </button>
      </form>

      <div className="space-y-2">
        <h2 className="text-xl font-medium">Listado</h2>
        {loading && usuarios.length === 0 ? (
          <p>Cargando...</p>
        ) : usuarios.length === 0 ? (
          <p className="text-sm text-gray-600">No hay usuarios.</p>
        ) : (
          <table className="min-w-full border rounded overflow-hidden">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left p-2 border">ID</th>
                <th className="text-left p-2 border">Nombre</th>
                <th className="text-left p-2 border">Email</th>
                <th className="text-left p-2 border">Rol</th>
                <th className="text-left p-2 border">Creado</th>
                <th className="text-left p-2 border">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id} className="border-t">
                  <td className="p-2 border">{u.id}</td>
                  <td className="p-2 border">{u.nombre}</td>
                  <td className="p-2 border">{u.email}</td>
                  <td className="p-2 border">{u.rol}</td>
                  <td className="p-2 border">{new Date(u.createdAt).toLocaleString()}</td>
                  <td className="p-2 border">
                    <button onClick={() => eliminarUsuario(u.id)} className="text-sm border px-3 py-1 rounded">Eliminar</button>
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


// Define a narrow Axios-like error shape to avoid using `any` in catch blocks
type AxiosErrorLike = {
  response?: {
    data?: {
      message?: unknown;
    };
  };
  message?: string;
};