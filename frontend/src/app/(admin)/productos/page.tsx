"use client";

import React, { useEffect, useMemo, useState } from "react";
import api from "@/lib/axios";

type AxiosErrorLike = { response?: { data?: { message?: string | string[] } } };

type Categoria = {
  id: number;
  nombre: string;
  descripcion?: string | null;
};

type Producto = {
  id: number;
  nombre: string;
  descripcion?: string | null;
  precio: number | string; // Prisma.Decimal may serialize as string
  stock: number;
  imagen?: string | null;
  categoriaId: number;
  categoria?: Categoria;
};

export default function ProductosAdminPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [q, setQ] = useState("");
  const [filterCategoriaId, setFilterCategoriaId] = useState<number | "">("");
  const [priceMin, setPriceMin] = useState<string>("");
  const [priceMax, setPriceMax] = useState<string>("");
  const [stockMin, setStockMin] = useState<string>("");
  const [stockMax, setStockMax] = useState<string>("");

  // Form state
  const initialForm = {
    id: undefined as number | undefined,
    nombre: "",
    descripcion: "",
    precio: "",
    stock: "",
    imagen: "",
    categoriaId: "" as number | "",
  };
  const [form, setForm] = useState(initialForm);
  const [imagenFile, setImagenFile] = useState<File | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [prodsRes, catsRes] = await Promise.all([
          api.get<Producto[]>("/productos"),
          api.get<Categoria[]>("/categorias"),
        ]);
        setProductos(prodsRes.data);
        setCategorias(catsRes.data);
      } catch (e: unknown) {
        const axiosMessage = (e as AxiosErrorLike)?.response?.data?.message;
        const message = Array.isArray(axiosMessage)
          ? axiosMessage[0]
          : axiosMessage ?? (e instanceof Error ? e.message : "Error al cargar productos");
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const precioNumber = (p: number | string | undefined) => (p === undefined ? 0 : typeof p === "string" ? Number(p) : p);

  const filtered = useMemo(() => {
    let list = [...productos];
    if (q.trim()) {
      const t = q.toLowerCase();
      list = list.filter((p) =>
        p.nombre.toLowerCase().includes(t) || (p.descripcion || "").toLowerCase().includes(t)
      );
    }
    if (filterCategoriaId !== "") {
      list = list.filter((p) => p.categoriaId === Number(filterCategoriaId));
    }
    if (priceMin) {
      const min = Number(priceMin);
      list = list.filter((p) => precioNumber(p.precio) >= min);
    }
    if (priceMax) {
      const max = Number(priceMax);
      list = list.filter((p) => precioNumber(p.precio) <= max);
    }
    if (stockMin) {
      const minS = Number(stockMin);
      list = list.filter((p) => p.stock >= minS);
    }
    if (stockMax) {
      const maxS = Number(stockMax);
      list = list.filter((p) => p.stock <= maxS);
    }
    return list;
  }, [productos, q, filterCategoriaId, priceMin, priceMax, stockMin, stockMax]);

  const validateForm = () => {
    const errs: Record<string, string> = {};
    const nombre = form.nombre.trim();
    if (!nombre) errs.nombre = "Nombre es requerido";
    if (nombre.length > 100) errs.nombre = "Máximo 100 caracteres";

    const precio = Number(form.precio);
    if (Number.isNaN(precio)) errs.precio = "Precio inválido";
    else if (precio < 0) errs.precio = "Precio debe ser ≥ 0";

    const stock = Number(form.stock);
    if (!Number.isInteger(stock)) errs.stock = "Stock debe ser entero";
    else if (stock < 0) errs.stock = "Stock debe ser ≥ 0";

    if (form.descripcion && form.descripcion.length > 255) errs.descripcion = "Máximo 255 caracteres";

    if (form.categoriaId === "") errs.categoriaId = "Categoría es requerida";

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const resetForm = () => {
    setForm(initialForm);
    setImagenFile(null);
    setFormErrors({});
  };

  const uploadImagenSiNecesario = async (): Promise<string | undefined> => {
    if (!imagenFile) return form.imagen?.trim() || undefined;
    const fd = new FormData();
    fd.append("file", imagenFile);
    const res = await api.post<{ url: string }>("/productos/imagen", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data?.url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);
    setError(null);
    try {
      const imagenUrl = await uploadImagenSiNecesario();
      const payload = {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion?.trim() || undefined,
        precio: Number(form.precio),
        stock: Number(form.stock),
        imagen: imagenUrl,
        categoriaId: Number(form.categoriaId),
      };
      if (form.id) {
        const res = await api.put<Producto>(`/productos/${form.id}`, payload);
        setProductos((prev) => prev.map((p) => (p.id === form.id ? res.data : p)));
      } else {
        const res = await api.post<Producto>("/productos", payload);
        setProductos((prev) => [res.data, ...prev]);
      }
      resetForm();
    } catch (e: unknown) {
      const axiosMessage = (e as AxiosErrorLike)?.response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (e instanceof Error ? e.message : "Error al guardar producto");
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (p: Producto) => {
    setForm({
      id: p.id,
      nombre: p.nombre || "",
      descripcion: p.descripcion || "",
      precio: String(precioNumber(p.precio)),
      stock: String(p.stock ?? 0),
      imagen: p.imagen || "",
      categoriaId: p.categoriaId ?? "",
    });
    setImagenFile(null);
    setFormErrors({});
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Eliminar este producto?")) return;
    setError(null);
    try {
      await api.delete(`/productos/${id}`);
      setProductos((prev) => prev.filter((p) => p.id !== id));
      if (form.id === id) resetForm();
    } catch (e: unknown) {
      const axiosMessage = (e as AxiosErrorLike)?.response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (e instanceof Error ? e.message : "Error al eliminar producto");
      setError(message);
    }
  };

  return (
    <div className="p-4 space-y-6">
      <h1 className="text-xl font-semibold">Gestión de Productos</h1>

      {/* Filtros */}
      <section className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md p-3">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="md:col-span-2 lg:col-span-3">
            <label className="text-xs text-gray-600 dark:text-gray-400">Buscar</label>
            <input
              className="mt-1 w-full rounded-md border px-2 py-1 text-sm bg-transparent"
              placeholder="Nombre o descripción"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 dark:text-gray-400">Categoría</label>
            <select
              className="mt-1 w-full rounded-md border px-2 py-1 text-sm bg-transparent"
              value={filterCategoriaId}
              onChange={(e) => setFilterCategoriaId(e.target.value ? Number(e.target.value) : "")}
            >
              <option value="">Todas</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-600 dark:text-gray-400">Precio mín</label>
            <input
              type="number"
              min={0}
              step="0.01"
              className="mt-1 w-full rounded-md border px-2 py-1 text-sm bg-transparent"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 dark:text-gray-400">Precio máx</label>
            <input
              type="number"
              min={0}
              step="0.01"
              className="mt-1 w-full rounded-md border px-2 py-1 text-sm bg-transparent"
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 dark:text-gray-400">Stock mín</label>
            <input
              type="number"
              min={0}
              step="1"
              className="mt-1 w-full rounded-md border px-2 py-1 text-sm bg-transparent"
              value={stockMin}
              onChange={(e) => setStockMin(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 dark:text-gray-400">Stock máx</label>
            <input
              type="number"
              min={0}
              step="1"
              className="mt-1 w-full rounded-md border px-2 py-1 text-sm bg-transparent"
              value={stockMax}
              onChange={(e) => setStockMax(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Formulario Crear/Editar */}
      <section className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md p-3">
        <h2 className="text-sm font-medium mb-2">{form.id ? "Editar Producto" : "Agregar Producto"}</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-gray-600 dark:text-gray-400">Nombre</label>
            <input
              className="mt-1 w-full rounded-md border px-2 py-1 text-sm bg-transparent"
              value={form.nombre}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
              maxLength={100}
              required
            />
            {formErrors.nombre && <p className="text-red-600 text-xs mt-1">{formErrors.nombre}</p>}
          </div>
          <div>
            <label className="text-xs text-gray-600 dark:text-gray-400">Descripción</label>
            <input
              className="mt-1 w-full rounded-md border px-2 py-1 text-sm bg-transparent"
              value={form.descripcion}
              onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
              maxLength={255}
            />
            {formErrors.descripcion && <p className="text-red-600 text-xs mt-1">{formErrors.descripcion}</p>}
          </div>
          <div>
            <label className="text-xs text-gray-600 dark:text-gray-400">Precio</label>
            <input
              type="number"
              min={0}
              step="0.01"
              className="mt-1 w-full rounded-md border px-2 py-1 text-sm bg-transparent"
              value={form.precio}
              onChange={(e) => setForm((f) => ({ ...f, precio: e.target.value }))}
              required
            />
            {formErrors.precio && <p className="text-red-600 text-xs mt-1">{formErrors.precio}</p>}
          </div>
          <div>
            <label className="text-xs text-gray-600 dark:text-gray-400">Stock</label>
            <input
              type="number"
              min={0}
              step="1"
              className="mt-1 w-full rounded-md border px-2 py-1 text-sm bg-transparent"
              value={form.stock}
              onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
              required
            />
            {formErrors.stock && <p className="text-red-600 text-xs mt-1">{formErrors.stock}</p>}
          </div>
          <div>
            <label className="text-xs text-gray-600 dark:text-gray-400">Imagen (URL)</label>
            <input
              className="mt-1 w-full rounded-md border px-2 py-1 text-sm bg-transparent"
              value={form.imagen}
              onChange={(e) => setForm((f) => ({ ...f, imagen: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 dark:text-gray-400">Imagen (archivo)</label>
            <input
              type="file"
              accept="image/*"
              className="mt-1 w-full rounded-md border px-2 py-1 text-sm bg-transparent"
              onChange={(e) => setImagenFile(e.target.files?.[0] ?? null)}
            />
            <p className="text-[10px] text-gray-500 mt-1">Si subes un archivo, se usará en lugar de la URL.</p>
          </div>
          <div>
            <label className="text-xs text-gray-600 dark:text-gray-400">Categoría</label>
            <select
              className="mt-1 w-full rounded-md border px-2 py-1 text-sm bg-transparent"
              value={form.categoriaId}
              onChange={(e) => setForm((f) => ({ ...f, categoriaId: e.target.value ? Number(e.target.value) : "" }))}
              required
            >
              <option value="">Seleccionar...</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
            {formErrors.categoriaId && <p className="text-red-600 text-xs mt-1">{formErrors.categoriaId}</p>}
          </div>

          <div className="md:col-span-2 lg:col-span-3 flex items-center gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-3 py-2 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? "Guardando..." : form.id ? "Actualizar" : "Agregar"}
            </button>
            {form.id && (
              <button
                type="button"
                onClick={resetForm}
                className="px-3 py-2 text-sm rounded-md border"
              >
                Cancelar edición
              </button>
            )}
          </div>
        </form>
        {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
      </section>

      {/* Listado */}
      <section className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md p-3">
        <div className="overflow-x-auto">
          {loading ? (
            <p className="text-sm">Cargando productos...</p>
          ) : (
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left border-b">
                  <th className="px-2 py-2">ID</th>
                  <th className="px-2 py-2">Nombre</th>
                  <th className="px-2 py-2">Descripción</th>
                  <th className="px-2 py-2">Precio</th>
                  <th className="px-2 py-2">Stock</th>
                  <th className="px-2 py-2">Categoría</th>
                  <th className="px-2 py-2">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="border-b">
                    <td className="px-2 py-1">{p.id}</td>
                    <td className="px-2 py-1 flex items-center gap-2">
                      {p.imagen ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.imagen} alt="img" className="w-8 h-8 object-cover rounded" />
                      ) : null}
                      <span>{p.nombre}</span>
                    </td>
                    <td className="px-2 py-1">{p.descripcion}</td>
                    <td className="px-2 py-1">${precioNumber(p.precio).toFixed(2)}</td>
                    <td className="px-2 py-1">{p.stock}</td>
                    <td className="px-2 py-1">{p.categoria?.nombre ?? categorias.find((c) => c.id === p.categoriaId)?.nombre ?? "-"}</td>
                    <td className="px-2 py-1">
                      <div className="flex gap-2">
                        <button
                          className="px-2 py-1 rounded-md border"
                          onClick={() => startEdit(p)}
                        >
                          Editar
                        </button>
                        <button
                          className="px-2 py-1 rounded-md border border-red-600 text-red-600"
                          onClick={() => handleDelete(p.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-2 py-4 text-center text-gray-500">No hay productos coincidentes</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}