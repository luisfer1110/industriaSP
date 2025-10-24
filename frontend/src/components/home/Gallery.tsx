"use client";
import OptimizedImage from "@/components/shared/OptimizedImage";

const galleryImages = [
  { src: "/Gemini_Generated_Image_xulto8xulto8xult.png", alt: "Galería 1" },
  { src: "/Gemini_Generated_Image_hcxhqnhcxhqnhcxh.png", alt: "Galería 2" },
  { src: "/Gemini_Generated_Image_4hgoea4hgoea4hgo.png", alt: "Galería 3" },
];

export default function Gallery() {
  return (
    <section aria-label="Galería" className="space-y-4">
      <div className="flex overflow-x-auto gap-3 snap-x snap-mandatory pb-2">
        {galleryImages.map((img, idx) => (
          <div key={idx} className="snap-center shrink-0 w-72 md:w-96 relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800">
            <div className="relative aspect-[4/3]">
              <OptimizedImage src={img.src} alt={img.alt} fill className="object-cover" />
            </div>
          </div>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        Las imágenes se cargan de forma diferida y se sirven en WebP si está configurado ImageKit.
      </p>
    </section>
  );
}