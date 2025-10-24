"use client";
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/layouts/Sidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
    }
  }, [router]);

  const logout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1">
        <header className="border-b px-4 py-2 flex items-center justify-between">
          <div className="text-sm text-gray-600">Panel Administrativo</div>
          <button onClick={logout} className="text-sm border px-3 py-1 rounded">Salir</button>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}