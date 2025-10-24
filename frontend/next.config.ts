import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Backend local uploads
      {
        protocol: "http",
        hostname: "localhost",
        port: "3001",
        pathname: "/uploads/**",
      },
      // Promart product images domain
      {
        protocol: "https",
        hostname: "www.promart.pe",
        port: "",
        pathname: "/**",
      },
      // (Opcional) dominio sin www, por si algunas URLs vienen así
      {
        protocol: "https",
        hostname: "promart.pe",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
