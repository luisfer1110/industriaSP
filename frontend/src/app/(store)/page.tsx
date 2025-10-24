"use client";
import Link from "next/link";
import Image from "next/image";
import { useMemo, useState, useEffect } from "react";
import ProductCard from "@/components/store/ProductCard";
import { Building2, ShieldCheck, Handshake, Phone, Mail, MapPin, Clock } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "sonner";
import { getUserIdFromToken } from "@/lib/jwt";
import { motion } from "framer-motion";
import HeroCarousel from "@/components/shared/HeroCarousel";

// Tipado para productos del backend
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

export default function StoreHome() {
  const [query, setQuery] = useState("");

  // Estado para productos reales desde el backend
  const [products, setProducts] = useState<BackendProducto[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar productos reales
  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .get("/productos")
      .then((res) => setProducts(res.data || []))
      .catch(() => setError("No se pudo cargar los productos"))
      .finally(() => setLoading(false));
  }, []);

  // Tomar los 8 más recientes como destacados
  const featured = useMemo(() => {
    const list = Array.isArray(products) ? products : [];
    return list.slice(0, 8).map((p) => ({
      id: p.id,
      name: p.nombre,
      price: typeof p.precio === "string" ? Number(p.precio) : p.precio,
      image: p.imagen || undefined,
      category: p.categoria?.nombre,
    }));
  }, [products]);

  // Filtrar por búsqueda
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return featured;
    return featured.filter(
      (p) => p.name.toLowerCase().includes(q) || (p.category ?? "").toLowerCase().includes(q)
    );
  }, [query, featured]);

  // Datos para reportes de producción
  type PedidoOption = { id: number; descripcion: string };
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [pedidos, setPedidos] = useState<PedidoOption[]>([]);
  const [pedidoId, setPedidoId] = useState<number | "">("");
  const [avance, setAvance] = useState<number>(0);
  const [observaciones, setObservaciones] = useState<string>("");
  const [sending, setSending] = useState<boolean>(false);
  const [pedidosLoading, setPedidosLoading] = useState<boolean>(false);
  const [pedidosError, setPedidosError] = useState<string | null>(null);

  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    setToken(t);
    setUserId(getUserIdFromToken(t));
  }, []);

  useEffect(() => {
    if (!token) return;
    setPedidosLoading(true);
    setPedidosError(null);
    api
      .get("/pedidos")
      .then((res) => {
        type BackendPedido = { id: number; descripcion?: string | null };
        const opts = (res.data ?? []).map((p: BackendPedido) => ({
          id: p.id,
          descripcion: p.descripcion ?? `Pedido #${p.id}`,
        }));
        setPedidos(opts);
      })
      .catch((e) => {
        console.error("Error al listar pedidos", e);
        setPedidosError("No se pudo cargar los pedidos. Intenta nuevamente.");
      })
      .finally(() => {
        setPedidosLoading(false);
      });
  }, [token]);

  const submitReporte = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      toast.error("Debes iniciar sesión para enviar reportes");
      return;
    }
    if (!pedidoId) {
      toast.error("Selecciona un pedido");
      return;
    }
    setSending(true);
    try {
      await api.post("/reportes", {
        avance: Math.max(0, Math.min(100, Math.round(avance))),
        observaciones: observaciones.trim() || undefined,
        pedidoId: Number(pedidoId),
        usuarioId: userId,
      });
      toast.success("Reporte enviado");
      setAvance(0);
      setObservaciones("");
      setPedidoId("");
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message || "Error al enviar reporte";
      toast.error(Array.isArray(message) ? message[0] : message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* Hero visual con recursos del rediseño */}
      <section aria-label="Presentación" className="hero" data-aos="fade-up">
        <div className="hero-content container" style={{ paddingBlock: "2rem" }}>
          <HeroCarousel />
          <div className="grid-2 items-center">
            {/* Columna texto */}
            <motion.div className="space-y-4" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
              <div className="flex items-center gap-3">
                <FallbackImage srcWebp="/diseno/logos/imagotipo.webp" src="/diseno/logos/imagotipo.png" alt="Industrias SP" width={180} height={48} sizes="(max-width: 768px) 60vw, 180px" priority />
              </div>
              <motion.h1 className="text-4xl md:text-5xl font-semibold leading-tight" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05, duration: 0.5 }}>
                Soluciones y productos para tu industria
              </motion.h1>
              <motion.p className="text-lg text-secondary" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15, duration: 0.5 }}>
                Explora nuestro catálogo y agrega al carrito. El registro solo te lo pediremos cuando decidas comprar.
              </motion.p>
              <motion.div className="flex flex-wrap gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.4 }}>
                <Link href="/tienda" className="btn btn-primary">Explorar tienda</Link>
                <Link href="#destacados" className="btn btn-outline">Ver destacados</Link>
              </motion.div>
              {/* Mini-grid de categorías: Frío, Calor, Neutro */}
              <div id="categorias" className="grid-3" style={{ marginTop: "1rem" }}>
                <motion.div className="card p-3 flex items-center gap-3 hover:shadow-card" title="Categoría Frío" initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 0.5 }}>
                  <FallbackImage srcWebp="/diseno/icons/016-industria-40.webp" src="/diseno/icons/016-industria-40.png" alt="Frío" width={36} height={36} />
                  <div>
                    <p className="text-sm font-medium">Frío</p>
                    <p className="text-xs text-secondary">Climatización y refrigeración</p>
                  </div>
                </motion.div>
                <motion.div className="card p-3 flex items-center gap-3 hover:shadow-card" title="Categoría Calor" initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 0.5, delay: 0.05 }}>
                  <FallbackImage srcWebp="/diseno/icons/008-mantenimiento.webp" src="/diseno/icons/008-mantenimiento.png" alt="Calor" width={36} height={36} />
                  <div>
                    <p className="text-sm font-medium">Calor</p>
                    <p className="text-xs text-secondary">Procesos térmicos</p>
                  </div>
                </motion.div>
                <motion.div className="card p-3 flex items-center gap-3 hover:shadow-card" title="Categoría Neutro" initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 0.5, delay: 0.1 }}>
                  <FallbackImage srcWebp="/diseno/icons/001-fabrica.webp" src="/diseno/icons/001-fabrica.png" alt="Neutro" width={36} height={36} />
                  <div>
                    <p className="text-sm font-medium">Neutro</p>
                    <p className="text-xs text-secondary">Suministro general</p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
            {/* Columna beneficios/brand */}
            <motion.div className="section" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}>
              <ul className="space-y-2" role="list" aria-label="Beneficios">
                <li className="flex items-center gap-2">
                  <span className="inline-block w-2 h-2 rounded-full" style={{ background: "var(--primary)" }} aria-hidden="true" />
                  <span className="text-sm">Compra simple y rápida</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="inline-block w-2 h-2 rounded-full" style={{ background: "var(--primary)" }} aria-hidden="true" />
                  <span className="text-sm">Carrito persistente</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="inline-block w-2 h-2 rounded-full" style={{ background: "var(--primary)" }} aria-hidden="true" />
                  <span className="text-sm">Registro sólo al comprar</span>
                </li>
                <div className="flex items-center gap-3 pt-3">
                  <FallbackImage srcWebp="/diseno/logos/isologo.webp" src="/diseno/logos/isologo.png" alt="Marca" width={42} height={42} />
                  <FallbackImage srcWebp="/diseno/logos/logo.webp" src="/diseno/logos/logo.png" alt="Logo" width={110} height={32} />
                </div>
              </ul>
              {/* Contacto rápido */}
              <div className="mt-4 flex flex-wrap gap-2" aria-label="Contacto rápido">
                <a href="tel:+541100000000" className="badge"><span className="icon">📞</span> Llamar</a>
                <a href="https://wa.me/541100000000" target="_blank" rel="noopener" className="badge"><span className="icon">🟢</span> WhatsApp</a>
                <a href="mailto:ventas@industriasp.com" className="badge"><span className="icon">✉️</span> Correo</a>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Buscador */}
      <section aria-labelledby="buscador" role="search" className="section container" data-aos="fade-up">
        <h2 id="buscador" className="text-xl font-semibold">Buscar productos</h2>
        <div className="flex items-center gap-2">
          <label htmlFor="buscar" className="sr-only">Buscar productos</label>
          <input
            id="buscar"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre o categoría..."
            className="input"
            aria-describedby="resultados"
            aria-controls="destacados-grid"
          />
        </div>
        <p id="resultados" className="text-sm text-secondary" aria-live="polite">
          {loading ? "Cargando..." : `${filtered.length} resultados`}
        </p>
      </section>

      {/* Destacados */}
      <section id="destacados" aria-labelledby="destacados-titulo" className="container" data-aos="fade-up">
        <h2 id="destacados-titulo" className="text-xl font-semibold">Productos destacados</h2>
        {error && <p className="text-sm" style={{ color: "var(--danger)" }}>{error}</p>}
        <div id="destacados-grid" className="grid-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-48 rounded-card section-muted animate-pulse" />
              ))
            : filtered.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        <div className="flex">
          <Link href="/tienda" className="ml-auto btn btn-outline">Ver todo</Link>
        </div>
      </section>

      {/* Promociones del mes */}
      <section id="promociones" aria-labelledby="promos-titulo" className="section container" data-aos="fade-up">
        <h2 id="promos-titulo" className="text-xl font-semibold">Promociones del mes</h2>
        <div className="grid-3">
          <div className="promo-card">
            <Image src="/redisenio/3.jpg" alt="Promo 1" width={600} height={400} className="responsive-image" />
            <div className="promo-caption">Descuento en equipos de frío</div>
          </div>
          <div className="promo-card">
            <Image src="/redisenio/4.jpg" alt="Promo 2" width={600} height={400} className="responsive-image" />
            <div className="promo-caption">Oferta en sistemas de calor</div>
          </div>
          <div className="promo-card">
            <Image src="/280452-P6KFKJ-998.jpg" alt="Promo 3" width={600} height={400} className="responsive-image" />
            <div className="promo-caption">Paquetes neutros especiales</div>
          </div>
        </div>
      </section>

      {/* Empresa */}
      <section id="empresa" aria-labelledby="empresa-titulo" className="section container" data-aos="fade-up">
        <h2 id="empresa-titulo" className="text-xl font-semibold">Sobre la empresa</h2>
        <p className="text-sm text-secondary">
          Enfocados en soluciones industriales y suministro confiable de productos, priorizamos la calidad, la seguridad y el soporte a nuestros clientes.
        </p>
        <div className="grid-3">
          <div className="card p-4 card-hover">
            <div className="flex items-center gap-2"><Building2 size={18} /><span className="font-medium">Experiencia</span></div>
            <p className="text-sm text-secondary mt-1">Operamos con procesos eficientes y estándares modernos.</p>
          </div>
          <div className="card p-4 card-hover">
            <div className="flex items-center gap-2"><ShieldCheck size={18} /><span className="font-medium">Calidad</span></div>
            <p className="text-sm text-secondary mt-1">Productos y servicios con foco en seguridad y cumplimiento.</p>
          </div>
          <div className="card p-4 card-hover">
            <div className="flex items-center gap-2"><Handshake size={18} /><span className="font-medium">Compromiso</span></div>
            <p className="text-sm text-secondary mt-1">Acompañamiento cercano durante todo el proceso de compra.</p>
          </div>
        </div>
      </section>

      {/* Contacto */}
      <section id="contacto" aria-labelledby="contacto-titulo" className="section container" data-aos="fade-up">
        <h2 id="contacto-titulo" className="text-xl font-semibold">Datos de contacto</h2>
        <div className="grid-3">
          <div className="card p-4">
            <div className="flex items-center gap-2"><Mail size={18} /><span className="font-medium">Correo</span></div>
            <p className="text-sm text-secondary mt-1">
              <a href="mailto:ventas@industriasp.com" className="text-blue-700 hover:underline">ventas@industriasp.com</a>
            </p>
          </div>
          <div className="card p-4">
            <div className="flex items-center gap-2"><Phone size={18} /><span className="font-medium">Teléfono</span></div>
            <p className="text-sm text-secondary mt-1">
              <a href="tel:+541100000000" className="hover:underline">+54 11 0000-0000</a>
            </p>
          </div>
          <div className="card p-4">
            <div className="flex items-center gap-2"><Clock size={18} /><span className="font-medium">Horario</span></div>
            <p className="text-sm text-secondary mt-1">Lunes a Viernes, 9:00–18:00 (GMT-3)</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link href="/tienda" className="btn btn-primary">Ir a tienda</Link>
          <a href="mailto:ventas@industriasp.com" className="btn btn-outline">Escríbenos</a>
        </div>
      </section>

      {/* Ubicación */}
      <section id="ubicacion" aria-labelledby="ubicacion-titulo" className="section container" data-aos="fade-up">
        <h2 id="ubicacion-titulo" className="text-xl font-semibold">Ubicación</h2>
        <div className="grid-2 items-start">
          <div className="card p-4">
            <div className="flex items-center gap-2"><MapPin size={18} /><span className="font-medium">Dirección</span></div>
            <p className="text-sm text-secondary mt-1">Av. Industria 123, Ciudad, País</p>
            <p className="text-xs text-secondary">Actualiza estos datos cuando tengas tu dirección definitiva.</p>
          </div>
          <div className="card overflow-hidden">
            <Image src="/diseno/background/fondo-2.jpg" alt="Instalaciones de la empresa" width={800} height={600} className="responsive-image" unoptimized sizes="(max-width: 768px) 100vw, 800px" />
          </div>
        </div>
      </section>

      {/* Reporte de producción (solo si hay token) */}
      {token ? (
        <section aria-labelledby="reporte-titulo" className="section container">
          <div className="flex items-center justify-between">
            <h2 id="reporte-titulo" className="text-xl font-semibold">Reporte de producción</h2>
            <span className="text-xs text-secondary">Usuario ID: {userId ?? "-"}</span>
          </div>
          <form onSubmit={submitReporte} className="space-y-4">
            <div>
              <label htmlFor="pedido" className="block text-sm mb-1">Pedido</label>
              {pedidosLoading && (
                <p className="text-xs text-secondary">Cargando pedidos...</p>
              )}
              {pedidosError && (
                <p className="text-xs" style={{ color: "var(--danger)" }}>{pedidosError}</p>
              )}
              <select
                id="pedido"
                className="input"
                value={pedidoId}
                onChange={(e) => setPedidoId(e.target.value ? Number(e.target.value) : "")}
                disabled={pedidosLoading || !!pedidosError}
              >
                <option value="">Selecciona un pedido</option>
                {pedidos.length === 0 && !pedidosLoading && !pedidosError ? (
                  <option value="" disabled>No hay pedidos disponibles</option>
                ) : (
                  pedidos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.descripcion}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label htmlFor="avance" className="block text-sm mb-1">Avance: {avance}%</label>
              <input
                id="avance"
                type="range"
                min={0}
                max={100}
                value={avance}
                onChange={(e) => setAvance(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <label htmlFor="observaciones" className="block text-sm mb-1">Observaciones</label>
              <textarea
                id="observaciones"
                rows={3}
                placeholder="Comentario opcional..."
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                className="input"
              />
            </div>
            <button
              type="submit"
              disabled={sending || !pedidoId || !!pedidosError}
              className="btn btn-primary"
            >
              {sending ? "Enviando..." : "Enviar reporte"}
            </button>
          </form>
          <p className="text-xs text-secondary">Tus reportes aparecerán en el panel de administración en tiempo real.</p>
        </section>
      ) : (
        <section aria-labelledby="reporte-titulo" className="section container">
          <h2 id="reporte-titulo" className="text-xl font-semibold">Reporte de producción</h2>
          <p className="text-sm text-secondary">
            Para enviar reportes, primero {""}
            <Link href="/login" className="text-blue-700 hover:underline">inicia sesión</Link>.
          </p>
        </section>
      )}

      {/* Ayuda */}
      <section aria-label="Ayuda y contacto" className="section container">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">¿Necesitas ayuda?</h2>
            <p className="text-sm text-secondary">Contáctanos para recibir asesoría en tu compra.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/tienda" className="btn btn-primary">Ir a tienda</Link>
            <a href="mailto:ventas@industriasp.com" className="btn btn-outline">Escríbenos</a>
          </div>
        </div>
      </section>
    </div>
  );
}

// FallbackImage: intenta cargar WebP y cae a PNG/JPG si falla
function FallbackImage({ srcWebp, src, alt, width, height, sizes, priority = false }: { srcWebp?: string; src: string; alt: string; width: number; height: number; sizes?: string; priority?: boolean }) {
  const [current, setCurrent] = useState<string>(srcWebp || src);
  return (
    <Image
      src={current}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      unoptimized
      onError={() => {
        if (current !== src) setCurrent(src);
      }}
    />
  );
}