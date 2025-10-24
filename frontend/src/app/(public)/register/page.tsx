"use client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "@/lib/axios";
import { toast } from "sonner";
import { useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";

const passwordSchema = z
  .string()
  .min(8, { message: "Mínimo 8 caracteres" })
  .regex(/(?=.*[a-z])/, { message: "Debe incluir minúsculas" })
  .regex(/(?=.*[A-Z])/, { message: "Debe incluir mayúsculas" })
  .regex(/(?=.*\d)/, { message: "Debe incluir números" });

const schema = z
  .object({
    nombre: z.string().min(3, { message: "Ingresa tu nombre completo" }),
    email: z.string().email({ message: "Email inválido" }),
    password: passwordSchema,
    confirmPassword: z.string(),
    telefono: z.string().min(7, { message: "Teléfono inválido" }),
    aceptaTerminos: z.boolean().refine((val) => val === true, {
      message: "Debes aceptar los términos y condiciones",
    }),
    newsletter: z.boolean().optional(),
    recaptchaToken: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export type RegisterForm = z.infer<typeof schema>;

export default function RegisterPage() {
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<RegisterForm>({ resolver: zodResolver(schema) });

  const passwordValue = watch("password");
  const strength = getPasswordStrength(passwordValue || "");

  const onSubmit = async (data: RegisterForm) => {
    try {
      const payload = {
        nombre: data.nombre,
        email: data.email,
        password: data.password,
        telefono: data.telefono,
        aceptaTerminos: data.aceptaTerminos,
        newsletter: data.newsletter ?? false,
        recaptchaToken: captchaToken ?? undefined,
      };
      const res = await api.post("/auth/register", payload);
      toast.success(res.data?.message || "Registro exitoso. Revisa tu correo.");
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      const messageText = Array.isArray(message) ? message[0] : message;
      toast.error(messageText ?? "Error en el registro");
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-2xl font-semibold mb-2">Crear cuenta</h2>
      <p className="text-sm text-gray-600 mb-4">
        Crea tu cuenta para continuar con tu compra.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Nombre completo</label>
          <input
            type="text"
            className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-transparent px-3 py-2"
            placeholder="Juan Pérez"
            {...register("nombre")}
          />
          {errors.nombre && (
            <p className="text-sm text-red-600 mt-1">{errors.nombre.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm mb-1">Correo electrónico</label>
          <input
            type="email"
            className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-transparent px-3 py-2"
            placeholder="tu@correo.com"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm mb-1">Teléfono de contacto</label>
          <input
            type="tel"
            className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-transparent px-3 py-2"
            placeholder="999 999 999"
            {...register("telefono")}
          />
          {errors.telefono && (
            <p className="text-sm text-red-600 mt-1">{errors.telefono.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm mb-1">Contraseña</label>
          <input
            type="password"
            className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-transparent px-3 py-2"
            placeholder="••••••••"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-sm text-red-600 mt-1">{errors.password.message}</p>
          )}
          <PasswordStrengthMeter strength={strength} />
        </div>
        <div>
          <label className="block text-sm mb-1">Confirmar contraseña</label>
          <input
            type="password"
            className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-transparent px-3 py-2"
            placeholder="••••••••"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <p className="text-sm text-red-600 mt-1">{errors.confirmPassword.message}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="newsletter" {...register("newsletter")} />
          <label htmlFor="newsletter" className="text-sm">Suscribirme al newsletter</label>
        </div>
        <div className="flex items-start gap-2">
          <input type="checkbox" id="terminos" {...register("aceptaTerminos")} />
          <label htmlFor="terminos" className="text-sm">
            Acepto los términos y condiciones
          </label>
        </div>
        {errors.aceptaTerminos && (
          <p className="text-sm text-red-600 mt-1">{errors.aceptaTerminos.message}</p>
        )}
        {siteKey && (
          <div>
            <ReCAPTCHA
                sitekey={siteKey}
                onChange={(token: string | null) => {
                  setCaptchaToken(token);
                  setValue("recaptchaToken", token || undefined);
                }}
            />
          </div>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting ? "Registrando..." : "Registrarse"}
        </button>
      </form>
    </div>
  );
}

function getPasswordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++; // bonus
  return score; // 0-5
}

function PasswordStrengthMeter({ strength }: { strength: number }) {
  const labels = ["Muy débil", "Débil", "Aceptable", "Fuerte", "Muy fuerte"];
  const colors = ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-green-500", "bg-blue-600"];
  const idx = Math.max(0, Math.min(4, strength - 1));
  return (
    <div className="mt-2">
      <div className="h-2 w-full bg-gray-200 rounded">
        <div className={`h-2 rounded ${colors[idx]}`} style={{ width: `${(strength / 5) * 100}%` }} />
      </div>
      <p className="text-xs text-gray-600 mt-1">Fortaleza: {labels[idx]}</p>
    </div>
  );
}