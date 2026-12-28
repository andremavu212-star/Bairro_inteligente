"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { menu, rotasProntas } from "@/config/navigation";

const grupos: Record<string, string[]> = {
  "Acompanhamento": ["/", "/mapa", "/indicadores", "/relatorios", "/alertas", "/desempenho", "/analise", "/relatorios/situacao", "/pesquisa"],
  "Território": ["/territorio", "/infraestruturas", "/riscos", "/inspeccoes"],
  "Operações": ["/ocorrencias", "/ordens", "/obras", "/central"],
  "Comunidade e sistema": ["/avisos", "/participar", "/utilizadores", "/auditoria", "/dados"],
};

export function Sidebar() {
  const actual = usePathname();
  return (
    <aside className="bg-azul-escuro text-white md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:overflow-y-auto">
      <div className="border-b border-white/10 px-4 py-4">
        <p className="text-lg font-bold">Bairro Inteligente</p>
        <p className="text-white/60">WEBTEC SOLUTION</p>
      </div>
      <nav className="flex gap-4 overflow-x-auto p-2 md:flex-col md:gap-3">
        {Object.entries(grupos).map(([grupo, rotas]) => (
          <div key={grupo} className="flex md:flex-col">
            <p className="hidden px-3 pb-1 pt-2 text-white/50 md:block">{grupo}</p>
            {menu.filter((m) => rotas.includes(m.href) && rotasProntas.includes(m.href)).map((m) => (
              <Link key={m.href} href={m.href} aria-current={actual === m.href ? "page" : undefined}
                className="whitespace-nowrap rounded-md px-3 py-1.5 text-white/85 hover:bg-white/10 aria-[current=page]:bg-azul aria-[current=page]:font-semibold aria-[current=page]:text-white">
                {m.nome}
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}