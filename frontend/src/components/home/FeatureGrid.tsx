"use client";
import { Building2, ShieldCheck, Handshake, Users } from "lucide-react";

const features = [
  { icon: Building2, title: "Experiencia", desc: "Procesos eficientes y estándares modernos." },
  { icon: ShieldCheck, title: "Calidad", desc: "Seguridad y cumplimiento en cada entrega." },
  { icon: Handshake, title: "Compromiso", desc: "Acompañamiento cercano en la compra." },
  { icon: Users, title: "Equipo", desc: "Profesionales que te asesoran." },
];

export default function FeatureGrid() {
  return (
    <section aria-label="Beneficios" className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {features.map(({ icon: Icon, title, desc }) => (
        <div
          key={title}
          className="group rounded-xl border border-gray-200 dark:border-gray-800 p-6 bg-white/60 dark:bg-gray-900/40 transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center gap-2">
            <Icon size={18} className="text-blue-600" />
            <span className="font-medium">{title}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">{desc}</p>
          <div className="mt-4 h-px bg-gradient-to-r from-blue-600/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      ))}
    </section>
  );
}