"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

const slides = [
  {
    src: "/redisenio/3.jpg",
    title: "Tecnología y rendimiento",
    subtitle: "Equipos industriales de alto desempeño",
    cta: { label: "Ver destacados", href: "#destacados" },
  },
  {
    src: "/redisenio/4.jpg",
    title: "Eficiencia energética",
    subtitle: "Soluciones para frío, calor y neutro",
    cta: { label: "Explorar categorías", href: "#categorias" },
  },
  {
    src: "/280452-P6KFKJ-998.jpg",
    title: "Promociones del mes",
    subtitle: "Descubre precios especiales y paquetes",
    cta: { label: "Ver promociones", href: "#promociones" },
  },
];

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative w-full h-[380px] md:h-[520px] rounded-lg overflow-hidden border" role="region" aria-label="Carrusel de promociones">
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <Image
            src={slides[index].src}
            alt={slides[index].title}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 1920px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white">
            <motion.h2
              className="text-2xl md:text-4xl font-semibold"
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              {slides[index].title}
            </motion.h2>
            <motion.p
              className="mt-1 text-sm md:text-base text-white/90"
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {slides[index].subtitle}
            </motion.p>
            <motion.div
              className="mt-3"
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <Link href={slides[index].cta.href} className="btn btn-primary">
                {slides[index].cta.label}
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="absolute bottom-3 right-4 flex items-center gap-2" aria-label="Indicadores de carrusel">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            aria-label={`Ir al slide ${i + 1}`}
            className={`w-2 h-2 rounded-full ${i === index ? "bg-white" : "bg-white/60"}`}
          />
        ))}
      </div>
    </div>
  );
}