"use client";
import { Pendentes } from "@/components/Pendentes";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  if (/^\/(participar|entrar)/.test(usePathname())) return <>{children}</>;
  return (
    <div className="md:flex">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <div className="flex justify-between border-b border-linha bg-white px-5 py-3 md:px-8">
          <span className="text-suave">Angola / <b className="text-texto">Icolo e Bengo</b></span>
          <Pendentes /><a href="/participar" className="font-medium text-azul hover:underline">Ver portal do cidadão</a>
        </div>
        <main className="interno mx-auto max-w-6xl px-5 py-7 md:px-8">{children}</main>
      </div>
    </div>
  );
}