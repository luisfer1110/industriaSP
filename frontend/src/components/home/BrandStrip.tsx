"use client";
import OptimizedImage from "@/components/shared/OptimizedImage";

const brands = [
  { src: "/next.svg", alt: "Marca A" },
  { src: "/globe.svg", alt: "Marca B" },
  { src: "/file.svg", alt: "Marca C" },
  { src: "/window.svg", alt: "Marca D" },
];

export default function BrandStrip() {
  return (
    <section aria-label="Marcas" className="rounded-xl border border-gray-200 dark:border-gray-800 p-6">
      <div className="flex flex-wrap items-center justify-center gap-8">
        {brands.map((b, i) => (
          <div key={i} className="opacity-70 hover:opacity-100 transition-opacity">
            <OptimizedImage src={b.src} alt={b.alt} width={120} height={32} />
          </div>
        ))}
      </div>
    </section>
  );
}