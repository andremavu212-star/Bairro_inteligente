"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { menu, rotasProntas } from "@/config/navigation";

const grupos: Record<string, string[]> = {
  "Acompanhamento": ["/", "/mapa", "/indicadores", "/desempenho", "/analise", "/alertas", "/relatorios", "/relatorios/situacao", "/pesquisa"],
  "Território": ["/territorio", "/infraestruturas", "/inspeccoes", "/riscos"],
  "Operações": ["/pedidos", "/ocorrencias", "/ordens", "/obras"],
  "Comunidade e sistema": ["/avisos", "/participar", "/utilizadores", "/auditoria", "/dados"],
  // ANCORA:grupos
};
const porPerfil: Record<string, string[]> = {
  "Técnico": ["/", "/mapa", "/infraestruturas", "/inspeccoes", "/pedidos", "/ocorrencias", "/ordens", "/pesquisa", "/participar"],
  "Fiscal": ["/", "/mapa", "/obras", "/pesquisa", "/participar"],
};
type Eu = { email: string; municipio: string | null; perfil: string };

export function Sidebar() {
  const actual = usePathname();
  const [eu, setEu] = useState<Eu>();
  useEffect(() => {
    fetch("/api/eu").then(async (r) => { if (r.ok) setEu(await r.json()); });
  }, []);

  function pode(href: string) {
    if (!eu) return href === "/";
    if (porPerfil[eu.perfil]) return porPerfil[eu.perfil].includes(href);
    if (["/utilizadores", "/auditoria", "/dados"].includes(href)) return eu.perfil === "Administrador" && !eu.municipio;
    return true;
  }
  async function sair() {
    await fetch("/api/sessao", { method: "DELETE" });
    location.href = "/entrar";
  }

  return (
    <aside className="flex flex-col bg-azul-escuro text-white md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:overflow-y-auto">
      <div className="border-b border-white/10 px-4 py-4">
        <p className="text-lg font-bold">Bairro Inteligente</p>
        <p className="text-white/60">WEBTEC SOLUTION</p>
      </div>
      <nav className="flex gap-4 overflow-x-auto p-2 md:flex-col md:gap-3">
        {Object.entries(grupos).map(([grupo, rotas]) => {
          const itens = menu.filter((m) => rotas.includes(m.href) && rotasProntas.includes(m.href) && pode(m.href));
          if (!itens.length) return null;
          return (
            <div key={grupo} className="flex md:flex-col">
              <p className="hidden px-3 pb-1 pt-2 text-white/50 md:block">{grupo}</p>
              {itens.map((m) => (
                <Link key={m.href} href={m.href} aria-current={actual === m.href ? "page" : undefined}
                  className="whitespace-nowrap rounded-md px-3 py-1.5 text-white/85 hover:bg-white/10 aria-[current=page]:bg-azul aria-[current=page]:font-semibold aria-[current=page]:text-white">
                  {m.nome}
                </Link>
              ))}
            </div>
          );
        })}
      </nav>
      {eu && (
        <div className="mt-auto border-t border-white/10 px-4 py-3">
          <p className="truncate font-semibold">{eu.email}</p>
          <p className="text-white/60">{eu.perfil}, {eu.municipio ?? "Toda a província"}</p>
          <p className="mt-2 flex gap-4">
            <Link href="/conta" className="underline">Minha conta</Link>
            <button onClick={sair} className="underline">Terminar sessão</button>
          </p>
        </div>
      )}
    </aside>
  );
}