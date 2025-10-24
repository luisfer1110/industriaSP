"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { ShieldCheck, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "sonner";

// Validación con Zod
const schema = z.object({
  email: z.string().email({ message: "Email inválido" }),
  password: z.string().min(6, { message: "Mínimo 6 caracteres" }),
  remember: z.boolean().optional().default(false),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  // Prefill del email si el usuario eligió "recordar"
  useEffect(() => {
    const rememberedEmail = localStorage.getItem("remembered_email");
    if (rememberedEmail) setValue("email", rememberedEmail);
  }, [setValue]);

  const onSubmit = async (data: FormData) => {
    setStatus("loading");
    try {
      const res = await api.post("/auth/login", { email: data.email, password: data.password });
      const { access_token } = res.data;

      // Persistencia de sesión dependiendo del checkbox
      if (data.remember) {
        localStorage.setItem("token", access_token);
        localStorage.setItem("remembered_email", data.email);
      } else {
        sessionStorage.setItem("token", access_token);
        localStorage.removeItem("remembered_email");
        // Evita que quede un token obsoleto en localStorage
        localStorage.removeItem("token");
      }

      setStatus("success");
      toast.success("Inicio de sesión exitoso");
      router.push("/admin/dashboard");
    } catch (error: unknown) {
      setStatus("error");
      type AxiosErrorLike = {
        response?: { data?: { message?: unknown } };
        message?: string;
      };
      const axiosMessage = (error as AxiosErrorLike).response?.data?.message;
      const message = Array.isArray(axiosMessage)
        ? axiosMessage[0]
        : axiosMessage ?? (error instanceof Error ? error.message : "Error de autenticación");
      toast.error(String(message));
    }
  };

  const variants = useMemo(
    () => ({
      hidden: { opacity: 0, y: 10 },
      show: { opacity: 1, y: 0 },
    }),
    []
  );

  return (
    <div className="min-h-[calc(100dvh-64px)] grid place-items-center px-4 py-8 bg-[radial-gradient(ellipse_at_top,_var(--accent),_transparent_60%),_linear-gradient(120deg,_#eef2ff,_#ffffff)]">
      <div className="container">
        <motion.section
          initial="hidden"
          animate="show"
          variants={variants}
          transition={{ duration: 0.5 }}
          className="grid-2 hero p-0 overflow-hidden"
          aria-labelledby="login-title"
        >
          {/* Panel visual izquierdo */}
          <div className="hero-content p-8 flex flex-col justify-center gap-4">
            <span className="inline-flex items-center gap-2 text-sm text-secondary">
              <ShieldCheck className="size-4 text-primary" /> Seguridad moderna
            </span>
            <h1 id="login-title" className="text-3xl md:text-4xl font-bold tracking-tight">
              Enfriado perfecto, acceso inteligente
            </h1>
            <p className="text-secondary max-w-prose">
              Inicia sesión para gestionar tu catálogo, pedidos y reportes. Disfruta de una experiencia
              optimizada inspirada en los visicoolers y la estética corporativa mostrada en las referencias.
            </p>
            <ul className="grid-3">
              <li className="card p-3 text-sm">• Responsive en todos los dispositivos</li>
              <li className="card p-3 text-sm">• Transiciones suaves y accesibles</li>
              <li className="card p-3 text-sm">• Buenas prácticas de seguridad</li>
            </ul>
          </div>

          {/* Panel de formulario derecho */}
          <div className="bg-card p-8 border-l border-default">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              {/* Indicadores de estado */}
              {status === "error" && (
                <div className="rounded-card border border-red-200 bg-red-50 text-red-700 p-3 flex items-center gap-2" role="alert">
                  <AlertCircle className="size-4" />
                  Ocurrió un error al iniciar sesión. Verifica tus credenciales.
                </div>
              )}
              {status === "success" && (
                <div className="rounded-card border border-emerald-200 bg-emerald-50 text-emerald-700 p-3 flex items-center gap-2" role="status">
                  <CheckCircle2 className="size-4" />
                  Acceso concedido. Redirigiendo...
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-sm mb-1">Email</label>
                <input
                  id="email"
                  type="email"
                  className="input"
                  placeholder="tu@correo.com"
                  aria-invalid={!!errors.email}
                  {...register("email")}
                />
                {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm mb-1">Contraseña</label>
                <input
                  id="password"
                  type="password"
                  className="input"
                  placeholder="••••••"
                  aria-invalid={!!errors.password}
                  {...register("password")}
                />
                {errors.password && <p className="text-sm text-red-600 mt-1">{errors.password.message}</p>}
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input type="checkbox" className="size-4" {...register("remember")} /> Recordar credenciales
                </label>
                <Link href="/recover" className="text-sm text-primary hover:underline">
                  Recuperar contraseña
                </Link>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary w-full justify-center"
              >
                {isSubmitting ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="animate-spin size-4" /> Accediendo...
                  </span>
                ) : (
                  "Iniciar sesión"
                )}
              </button>

              <p className="text-xs text-secondary">
                Al continuar aceptas nuestras políticas de seguridad y uso responsable.
              </p>
            </form>
          </div>
        </motion.section>
      </div>
    </div>
  );
}