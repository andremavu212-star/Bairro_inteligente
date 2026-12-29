"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const seccoes = [
  ["Início", "/participar"],
  ["Comunicar problema", "/participar/comunicar"],
  ["Acompanhar pedido", "/participar/acompanhar"],
  ["Serviços", "/participar/servicos"],
  ["Obras", "/participar/obras"], ["Transparência", "/participar/transparencia"], ["Ajuda", "/participar/ajuda"],
  // ANCORA:portal-seccoes
];

function Marca() {
  return (
    <svg aria-hidden="true" width="30" height="30" viewBox="0 0 34 34">
      <path fill="currentColor" d="M2 2h13v13H2zM19 2h13v13H19zM2 19h13v13H2z" />
      <circle cx="25.5" cy="25.5" r="6.5" fill="#e3a72f" />
    </svg>
  );
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const actual = usePathname();
  return (
    <div className="flex min-h-screen flex-col"
      style={{ background: "linear-gradient(180deg, #dfe9f6 0, #f6f7f9 26rem)" }}>
      <header className="sticky top-0 z-10 border-b border-linha bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-5">
          <Link href="/participar" className="flex items-center gap-3 py-3 text-azul-escuro">
            <Marca />
            <span className="leading-tight">
              <b className="block text-base">Bairro Inteligente</b>
              <span className="text-suave">Portal do Cidadão, Icolo e Bengo</span>
            </span>
          </Link>
          <nav className="flex gap-1 overflow-x-auto py-2">
            {seccoes.map(([nome, href]) => (
              <Link key={href} href={href} aria-current={actual === href ? "page" : undefined}
                className="whitespace-nowrap rounded-full px-4 py-2 font-medium hover:bg-azul-claro aria-[current=page]:bg-azul-escuro aria-[current=page]:text-white">
                {nome}
              </Link>
            ))}
          </nav>
          <Link href="/entrar" className="my-2 rounded-lg border border-azul px-4 py-1.5 font-semibold text-azul hover:bg-azul-claro">Acesso da Administração</Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8">{children}</main>
      <footer className="border-t-4 border-ocre bg-azul-escuro px-5 py-8 text-white/70">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-6">
          <div>
            <p className="text-base font-bold text-white">Bairro Inteligente</p>
            <p>Versão de demonstração.</p>
          </div>
          <div className="sm:text-right">
            <p className="font-semibold text-white">WEBTEC SOLUTION</p>
            <p>A tecnologia criando soluções.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}