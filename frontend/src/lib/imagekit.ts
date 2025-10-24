export type IKOptions = {
  w?: number;
  h?: number;
  q?: number;
  format?: "webp" | "avif" | "jpg" | "png";
};

export function getImageKitUrl(src: string, opts: IKOptions = {}): string {
  const endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;
  if (!endpoint) return src;
  const path = src.startsWith("/") ? src.slice(1) : src;
  const transforms: string[] = [];
  if (opts.w) transforms.push(`w-${opts.w}`);
  if (opts.h) transforms.push(`h-${opts.h}`);
  if (opts.q) transforms.push(`q-${opts.q}`);
  if (opts.format) transforms.push(`f-${opts.format}`);
  const t = transforms.length ? `tr:${transforms.join(",")}/` : "";
  return `${endpoint}/${t}${path}`;
}