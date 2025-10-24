"use client";
import { Mail, Phone, Clock } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import Link from "next/link";

type ContactForm = {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
};

export default function ContactoPage() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactForm>({
    defaultValues: { name: "", email: "", phone: "", subject: "", message: "" }
  });

  const onSubmit = async (data: ContactForm) => {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Error al enviar el mensaje");
      toast.success("Tu mensaje fue enviado correctamente");
      reset();
    } catch {
      toast.error("No se pudo enviar el mensaje. Inténtalo nuevamente.");
    }
  };

  return (
    <div className="space-y-12">
      {/* Encabezado */}
      <section aria-label="Contacto" className="rounded-2xl border border-gray-200 dark:border-gray-800 p-8 bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-950">
        <h1 className="text-3xl md:text-4xl font-semibold">Contacto</h1>
        <p className="text-muted-foreground mt-2">Envíanos tu consulta y te responderemos a la brevedad.</p>
      </section>

      {/* Datos y Formulario */}
      <section aria-labelledby="contacto-titulo" className="space-y-4">
        <h2 id="contacto-titulo" className="text-xl font-semibold">Escríbenos</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4">
              <div className="flex items-center gap-2"><Mail size={18} /><span className="font-medium">Correo</span></div>
              <p className="text-sm text-muted-foreground mt-1"><a href="mailto:ventas@industriasp.com" className="text-blue-600 hover:underline">ventas@industriasp.com</a></p>
            </div>
            <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4">
              <div className="flex items-center gap-2"><Phone size={18} /><span className="font-medium">Teléfono</span></div>
              <p className="text-sm text-muted-foreground mt-1"><a href="tel:+541100000000" className="hover:underline">+54 11 0000-0000</a></p>
            </div>
            <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4">
              <div className="flex items-center gap-2"><Clock size={18} /><span className="font-medium">Horario</span></div>
              <p className="text-sm text-muted-foreground mt-1">Lunes a Viernes, 9:00–18:00 (GMT-3)</p>
            </div>
          </div>
          <div className="md:col-span-2">
            <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Formulario de contacto" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="text-sm font-medium">Nombre</label>
                  <input id="name" type="text" className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-700 px-3 py-2" {...register("name", { required: "Tu nombre es obligatorio" })} aria-invalid={!!errors.name || undefined} aria-describedby={errors.name ? "name-error" : undefined} />
                  {errors.name && <p id="name-error" className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label htmlFor="email" className="text-sm font-medium">Correo electrónico</label>
                  <input id="email" type="email" className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-700 px-3 py-2" {...register("email", { required: "El correo es obligatorio", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Correo inválido" } })} aria-invalid={!!errors.email || undefined} aria-describedby={errors.email ? "email-error" : undefined} />
                  {errors.email && <p id="email-error" className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="phone" className="text-sm font-medium">Teléfono (opcional)</label>
                  <input id="phone" type="tel" className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-700 px-3 py-2" {...register("phone")} />
                </div>
                <div>
                  <label htmlFor="subject" className="text-sm font-medium">Asunto (opcional)</label>
                  <input id="subject" type="text" className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-700 px-3 py-2" {...register("subject")} />
                </div>
              </div>
              <div>
                <label htmlFor="message" className="text-sm font-medium">Mensaje</label>
                <textarea id="message" className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-700 px-3 py-2 h-32" {...register("message", { required: "Cuéntanos brevemente tu necesidad" })} aria-invalid={!!errors.message || undefined} aria-describedby={errors.message ? "message-error" : undefined} />
                {errors.message && <p id="message-error" className="text-xs text-red-600 mt-1">{errors.message.message}</p>}
              </div>
              <div className="flex items-center gap-3">
                <button type="submit" disabled={isSubmitting} className="inline-flex rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50">{isSubmitting ? "Enviando..." : "Enviar"}</button>
                <span aria-live="polite" className="text-sm text-muted-foreground">Te responderemos pronto.</span>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Navegación contextual */}
      <section aria-label="Navegación entre páginas" className="rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <div className="flex flex-wrap gap-3">
          <Link href="/empresa" className="inline-flex rounded-md border border-gray-300 dark:border-gray-700 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-900 focus:outline-none focus:ring-2">Volver a Empresa</Link>
          <Link href="/ubicacion" className="inline-flex rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600">Ver Ubicación</Link>
        </div>
      </section>
    </div>
  );
}