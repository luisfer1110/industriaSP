"use client";
import Image from "next/image";
import { getImageKitUrl } from "@/lib/imagekit";

type Props = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  fill?: boolean;
  priority?: boolean;
  useImageKit?: boolean;
};

export default function OptimizedImage({
  src,
  alt,
  width,
  height,
  className,
  fill,
  priority,
  useImageKit = true,
}: Props) {
  const endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;
  const finalSrc = useImageKit && endpoint ? getImageKitUrl(src, { q: 80, format: "webp" }) : src;

  return (
    <Image
      src={finalSrc}
      alt={alt}
      width={width}
      height={height}
      className={className}
      fill={fill}
      priority={priority}
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 1200px"
    />
  );
}