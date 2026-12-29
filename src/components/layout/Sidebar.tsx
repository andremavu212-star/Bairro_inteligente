"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { menu, rotasProntas } from "@/config/navigation";
import { nomes, podeAbrir, type Papel } from "@/lib/papel";

export function Sidebar() {
  const actual = usePathname();
  const [eu, setEu] = useState<{ papel: Papel; municipio: string | null }>();
  useEffect(() => { fetch("/api/eu", { cache: "no-store" }).then(async (r) => { if (r.ok) setEu(await r.json()); }); }, []);

  async function sair() {
    await fetch("/api/sessao", { method: "DELETE" });
    location.href = "/entrar";
  }

  return (
    <aside className="bg-azul-escuro text-white md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:overflow-y-auto">
      <div className="border-b border-white/10 px-4 py-4">
        <p className="text-lg font-bold">Bairro Inteligente</p>
        <p className="text-white/60">{eu ? `${nomes[eu.papel]}${eu.municipio ? `, ${eu.municipio}` : ""}` : "A carregar..."}</p>
      </div>
      <nav className="flex gap-1 overflow-x-auto p-2 md:flex-col">
        {eu && menu.filter((m) => rotasProntas.includes(m.href) && m.href !== "/participar" && podeAbrir(eu.papel, m.href)).map((m) => (
          <Link key={m.href} href={m.href} aria-current={actual === m.href ? "page" : undefined} className="whitespace-nowrap rounded-md px-3 py-1.5 text-white/85 hover:bg-white/10 aria-[current=page]:bg-azul aria-[current=page]:font-semibold">{m.nome}</Link>
        ))}
        <button onClick={sair} className="whitespace-nowrap px-3 py-2 text-left text-white/70 hover:text-white">Terminar sessão</button>
      </nav>
    </aside>
  );
}