"use client";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/store/CartProvider";
import { ShoppingCart, FileText } from "lucide-react";

export type Product = {
  id: string | number;
  name: string;
  price: number;
  image?: string;
  category?: string;
};

function cleanUrl(u?: string): string | undefined {
  if (!u) return undefined;
  return u.trim().replace(/[)\s]+$/, "");
}

function isAllowedForNextImage(src: string): boolean {
  try {
    const url = new URL(src);
    const protocol = url.protocol.replace(":", "");
    const hostname = url.hostname;
    const port = url.port;
    if (protocol === "http" && hostname === "localhost" && (port === "3001" || port === "")) return true;
    if (protocol === "https" && (hostname === "www.promart.pe" || hostname === "promart.pe")) return true;
    return false;
  } catch {
    // Not a valid URL (could be a local path like /next.svg)
    return true;
  }
}

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const raw = product.image;
  const src = cleanUrl(raw) || "/next.svg";
  const canUseNextImage = isAllowedForNextImage(src);

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-4 flex flex-col">
      <div className="relative w-full h-40 bg-gray-50 dark:bg-gray-900 rounded-md overflow-hidden">
        {canUseNextImage ? (
          <Image
            src={src}
            alt={product.name}
            fill
            className="object-contain p-4"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={product.name}
            className="absolute inset-0 w-full h-full object-contain p-4"
          />
        )}
      </div>
      <div className="mt-3 flex-1">
        <h4 className="font-medium">{product.name}</h4>
        <p className="text-sm text-muted-foreground">{product.category || "General"}</p>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="font-semibold">${product.price.toFixed(2)}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => addItem({ id: product.id, name: product.name, price: product.price, image: src })}
            className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700 text-sm"
          >
            <ShoppingCart size={16} /> Agregar
          </button>
          <Link
            href={`/cotizar?productId=${encodeURIComponent(String(product.id))}&name=${encodeURIComponent(product.name)}`}
            className="inline-flex items-center gap-2 rounded-md border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-sm hover:bg-gray-50 dark:hover:bg-gray-900"
            aria-label={`Solicitar cotización de ${product.name}`}
          >
            <FileText size={16} /> Cotizar
          </Link>
        </div>
      </div>
    </div>
  );
}