"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import OptimizedImage from "@/components/shared/OptimizedImage";
import Link from "next/link";

const slides = [
  { src: "/3.jpg", alt: "Banner 1 - congeladoras", headline: "Soluciones industriales confiables", cta: "Explorar tienda" },
  { src: "/4.jpg", alt: "Banner 2 - equipos acero", headline: "Equipos aceros esenciales", cta: "Ver destacados" },
  { src: "/280452-P6KFKJ-998.jpg", alt: "Banner 3 - visicooler", headline: "Rendimiento y eficiencia", cta: "Contactar" },
];

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(id);
  }, []);

  const slide = slides[index];

  return (
    <section className="relative rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
      <div className="aspect-[16/7] w-full bg-black/5">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.src}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="relative w-full h-full"
          >
            <OptimizedImage src={slide.src} alt={slide.alt} fill className="object-cover" priority />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/20 to-transparent" />
      <div className="absolute inset-0 flex items-center">
        <div className="px-6 md:px-10 max-w-3xl">
          <motion.h1
            className="text-white text-3xl md:text-5xl font-semibold leading-tight drop-shadow"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {slide.headline}
          </motion.h1>
          <motion.p
            className="text-white/90 mt-3 md:mt-4 text-sm md:text-base drop-shadow"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            Conservación superior, rendimiento y soporte técnico. Mobile-first con experiencia fluida.
          </motion.p>
          <motion.div
            className="mt-6 flex gap-3"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Link href="/tienda" className="inline-flex rounded-md bg-blue-600 px-5 py-2.5 text-white hover:bg-blue-700 transition-colors">
              {slide.cta}
            </Link>
            <Link href="#destacados" className="inline-flex rounded-md border px-5 py-2.5 bg-white/10 text-white hover:bg-white/20 transition-colors">
              Ver destacados
            </Link>
          </motion.div>
        </div>
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className={`w-2.5 h-2.5 rounded-full transition-all ${i === index ? "bg-white" : "bg-white/50 hover:bg-white"}`}
            aria-label={`Ir al slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}