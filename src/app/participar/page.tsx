"use client";
import Link from "next/link";
import { useGuardado } from "@/lib/store";

type Aviso = { id: string; titulo: string; texto: string; data: string };
const vazio: Aviso[] = [];
const servicos = [
  ["Comunicar um problema", "Água, iluminação, lixo, estradas ou drenagem.", "/participar/comunicar"],
  ["Acompanhar um pedido", "Consulta o estado com a tua referência.", "/participar/acompanhar"],
  ["Encontrar serviços", "Escolas, saúde, pontos de água e mercados.", "/participar/servicos"],
  ["Ver obras", "Prazos e progresso verificado.", "/participar/obras"],
];

export default function Inicio() {
  const [avisos] = useGuardado("avisos", vazio);
  return (
    <div className="space-y-8">
      <section className="malha rounded-xl px-6 py-12 text-white md:px-10">
        <h1 className="max-w-lg text-4xl font-bold leading-tight">Cuidar do bairro começa por dizer o que se passa</h1>
        <p className="mt-3 max-w-md text-white/80">Envia o teu pedido à Administração e acompanha-o até à resolução.</p>
        <Link href="/participar/comunicar" className="mt-6 inline-block rounded-md bg-ocre px-5 py-2.5 font-semibold text-azul-escuro hover:brightness-110">Comunicar um problema</Link>
      </section>
      <div className="grid gap-8 md:grid-cols-[3fr_2fr]">
        <section>
          <h2 className="mb-2 text-lg font-bold">O que precisas de fazer?</h2>
          <div className="divide-y divide-linha border-y border-linha">
            {servicos.map(([nome, texto, href]) => (
              <Link key={href} href={href} className="block px-2 py-3 hover:bg-white">
                <span className="font-semibold text-azul">{nome}</span>
                <span className="block text-suave">{texto}</span>
              </Link>
            ))}
          </div>
        </section>
        <section className="rounded-xl border border-linha bg-white p-5">
          <h2 className="text-lg font-bold">Avisos</h2>
          {avisos.length === 0 && <p className="mt-2 text-suave">Não há avisos publicados.</p>}
          {avisos.slice(0, 4).map((a) => (
            <article key={a.id} className="mt-3 border-l-3 border-ocre pl-3">
              <h3 className="font-semibold">{a.titulo}</h3>
              <p>{a.texto}</p>
              <p className="text-suave">{a.data}</p>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}