export type Product = {
  id: number;
  name: string;
  price: number;
  image?: string;
  category: string;
};

export const PRODUCTS: Product[] = [
  { id: 1, name: "Lámina de acero", price: 120.5, image: "/globe.svg", category: "Metales" },
  { id: 2, name: "Tornillo M6", price: 0.5, image: "/file.svg", category: "Metales" },
  { id: 3, name: "Resina ABS", price: 40, image: "/next.svg", category: "Plásticos" },
  { id: 4, name: "Pintura epoxi", price: 25.9, image: "/vercel.svg", category: "Insumos" },
  { id: 5, name: "Sello de goma", price: 5.25, image: "/window.svg", category: "Plásticos" },
  { id: 6, name: "Caja de herramientas", price: 85, image: "/file.svg", category: "Equipamiento" },
];