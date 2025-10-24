"use client";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Mail, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "sonner";

const schema = z.object({
  email: z.string().email({ message: "Email inválido" }),
});

type FormData = z.infer<typeof schema>;

export default function RecoverPage() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async ({ email }: FormData) => {
    setStatus("loading");
    try {
      // Ajusta el endpoint según tu backend (p. ej. /auth/forgot-password)
      await api.post("/auth/forgot-password", { email });
      setStatus("success");
      toast.success("Te hemos enviado instrucciones a tu correo.");
    } catch (error) {
      setStatus("error");
      toast.error("No pudimos procesar la solicitud. Intenta nuevamente.");
    }
  };

  const variants = useMemo(() => ({ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }), []);

  return (
    <div className="min-h-[calc(100dvh-64px)] grid place-items-center px-4 py-8 bg-[radial-gradient(ellipse_at_top,_var(--accent),_transparent_60%),_linear-gradient(120deg,_#eef2ff,_#ffffff)]">
      <div className="container">
        <motion.section initial="hidden" animate="show" variants={variants} transition={{ duration: 0.5 }} className="grid-2 hero p-0 overflow-hidden" aria-labelledby="recover-title">
          {/* Panel descriptivo */}
          <div className="hero-content p-8 flex flex-col justify-center gap-4">
            <span className="inline-flex items-center gap-2 text-sm text-secondary">
              <Mail className="size-4 text-primary" /> Recupera el acceso a tu cuenta
            </span>
            <h1 id="recover-title" className="text-3xl md:text-4xl font-bold tracking-tight">Recuperar contraseña</h1>
            <p className="text-secondary max-w-prose">Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.</p>
          </div>

          {/* Formulario */}
          <div className="bg-card p-8 border-l border-default">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              {status === "error" && (
                <div className="rounded-card border border-red-200 bg-red-50 text-red-700 p-3 flex items-center gap-2" role="alert">
                  <AlertCircle className="size-4" /> Ocurrió un error. Intenta nuevamente.
                </div>
              )}
              {status === "success" && (
                <div className="rounded-card border border-emerald-200 bg-emerald-50 text-emerald-700 p-3 flex items-center gap-2" role="status">
                  <CheckCircle2 className="size-4" /> Revisa tu bandeja de entrada.
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-sm mb-1">Email</label>
                <input id="email" type="email" className="input" placeholder="tu@correo.com" aria-invalid={!!errors.email} {...register("email")} />
                {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>}
              </div>

              <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full justify-center">
                {isSubmitting ? (
                  <span className="inline-flex items-center gap-2"><Loader2 className="animate-spin size-4" /> Enviando...</span>
                ) : (
                  "Enviar instrucciones"
                )}
              </button>

              <p className="text-xs text-secondary">Si no recibes el correo, revisa tu carpeta de spam o solicita nuevamente.</p>
            </form>
          </div>
        </motion.section>
      </div>
    </div>
  );
}