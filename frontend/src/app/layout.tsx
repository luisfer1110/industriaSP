import type { Metadata } from "next";
import { Geist_Mono, Poppins, Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import PublicNavBar from "@/components/store/PublicNavBar";
import Footer from "@/components/shared/Footer";
import CartProvider from "@/components/store/CartProvider";

const headingFont = Poppins({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const bodyFont = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "IndustriaSP",
  description: "Sitio web y panel administrativo de IndustriaSP",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        {/* CSS/JS separados en /public/assets */}
        <link rel="stylesheet" href="/assets/css/custom.css" />
        {/* Animate.css y AOS desde CDN para efectos suaves */}
        <link rel="stylesheet" href="https://unpkg.com/animate.css@4.1.1/animate.min.css" />
        <link rel="stylesheet" href="https://unpkg.com/aos@2.3.4/dist/aos.css" />
        <script src="https://unpkg.com/aos@2.3.4/dist/aos.js" defer></script>
        <script src="/assets/js/init.js" defer></script>
      </head>
      {/* Página fija en modo claro (blanco) */}
      <body className={`${headingFont.variable} ${bodyFont.variable} ${geistMono.variable} antialiased min-h-screen bg-background text-foreground transition-colors duration-300`}>
        <CartProvider>
          <PublicNavBar />
          <main className="mx-auto px-4 py-6">{children}</main>
          <Footer />
          <Toaster richColors position="top-right" />
        </CartProvider>
      </body>
    </html>
  );
}
