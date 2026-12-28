"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const seccoes = [["Início", "/participar"], ["Comunicar problema", "/participar/comunicar"], ["Acompanhar pedido", "/participar/acompanhar"], ["Serviços", "/participar/servicos"], ["Obras", "/participar/obras"]];

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const actual = usePathname();
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-linha bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-5">
          <p className="py-3 text-lg font-bold text-azul-escuro">Bairro Inteligente <span className="font-normal text-suave">Icolo e Bengo</span></p>
          <nav className="flex gap-5 overflow-x-auto">
            {seccoes.map(([nome, href]) => (
              <Link key={href} href={href} aria-current={actual === href ? "page" : undefined} className="whitespace-nowrap border-b-3 border-transparent py-3 hover:text-azul aria-[current=page]:border-ocre aria-[current=page]:font-semibold">{nome}</Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-7">{children}</main>
      <footer className="bg-azul-escuro px-5 py-6 text-white/70">
        <div className="mx-auto max-w-5xl">
          <p className="font-semibold text-white">WEBTEC SOLUTION</p>
          <p>A tecnologia criando soluções. Versão de demonstração.</p>
        </div>
      </footer>
    </div>
  );
}