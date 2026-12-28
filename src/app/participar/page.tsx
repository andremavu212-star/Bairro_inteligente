"use client";
import { useState } from "react";
import Link from "next/link";
import { useGuardado } from "@/lib/store";

type Aviso = { id: string; titulo: string; texto: string; data: string };
const vazio: Aviso[] = [];

const servicos = [
  ["Comunicar um problema", "Água, iluminação, lixo, estradas ou drenagem.", "/participar/comunicar", "M12 5v14M5 12h14"],
  ["Acompanhar um pedido", "Consulta o estado com a tua referência.", "/participar/acompanhar", "M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16 16l5 5"],
  ["Encontrar serviços", "Escolas, saúde, pontos de água e mercados.", "/participar/servicos", "M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12zM12 7v4M10 9h4"],
  ["Ver obras", "Prazos e progresso verificado.", "/participar/obras", "M3 21h18M5 21V9l7-5 7 5v12M10 21v-6h4v6"],
  // ANCORA:portal-servicos
];

const passos = [
  ["Envias o pedido", "Descreves o problema e o local."],
  ["A Administração valida", "Confirma e define quem resolve."],
  ["A equipa intervém", "O trabalho é registado."],
  ["Verificação e fecho", "Consultas o estado com a referência."],
];

function curva(i: number) {
  const pontos = Array.from({ length: 80 }, (_, k) => {
    const a = (k / 80) * Math.PI * 2;
    const r = (30 + i * 34) * (1 + 0.13 * Math.sin(3 * a + i * 0.3) + 0.07 * Math.sin(5 * a - i * 0.45));
    return `${(820 + r * Math.cos(a) * 1.3).toFixed(1)} ${(230 + r * Math.sin(a)).toFixed(1)}`;
  });
  return `M${pontos.join("L")}Z`;
}

export default function Inicio() {
  const [avisos] = useGuardado("avisos", vazio);
  const [estado, setEstado] = useState("");

  async function consultar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const ref = String(new FormData(e.currentTarget).get("ref"));
    setEstado("A consultar...");
    try {
      const r = await fetch(`/api/acompanhar?ref=${encodeURIComponent(ref)}`);
      if (r.ok) {
        const o = await r.json();
        setEstado(`${o.categoria}: ${o.estado}`);
      } else setEstado(r.status === 404 ? "Referência não encontrada." : "Serviço indisponível.");
    } catch {
      setEstado("Sem ligação. Tenta novamente.");
    }
  }

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-2xl text-white shadow-xl shadow-azul-escuro/20"
        style={{ background: "radial-gradient(120% 130% at 80% 30%, #17457c 0%, #0b2545 55%, #07182f 100%)" }}>
        <svg aria-hidden="true" viewBox="0 0 1100 420" preserveAspectRatio="xMaxYMid slice" className="absolute inset-0 h-full w-full" fill="none">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={curva(i)} stroke={i % 5 === 2 ? "#e3a72f" : "#9cc4f0"} strokeOpacity={i % 5 === 2 ? 0.35 : 0.14} />
          ))}
        </svg>
        <div className="relative grid items-center gap-8 p-7 md:p-12 lg:grid-cols-[1fr_20rem]">
          <div>
            <h1 className="max-w-lg text-4xl font-bold leading-tight">Cuidar do bairro começa por dizer o que se passa</h1>
            <p className="mt-4 max-w-md text-base text-white/80">Envia o teu pedido à Administração e acompanha-o até à resolução.</p>
            <Link href="/participar/comunicar" className="mt-7 inline-block rounded-lg bg-ocre px-6 py-3 text-base font-semibold text-azul-escuro hover:brightness-110">Comunicar um problema</Link>
          </div>
          <form onSubmit={consultar} className="space-y-3 rounded-xl bg-white p-5 text-texto shadow-lg">
            <label htmlFor="ref" className="block text-base font-bold">Já fizeste um pedido?</label>
            <input id="ref" name="ref" required placeholder="Referência (OCO-...)" className="w-full border border-linha bg-fundo px-3 py-2.5" />
            <button className="w-full bg-azul py-2.5 font-semibold text-white hover:bg-azul-escuro">Consultar estado</button>
            {estado && <p role="status" className="font-semibold">{estado}</p>}
          </form>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">O que precisas de fazer?</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {servicos.map(([nome, texto, href, icone]) => (
            <Link key={href} href={href} className="group rounded-xl border border-linha bg-white p-5 transition hover:-translate-y-0.5 hover:border-azul hover:shadow-lg">
              <span className="mb-4 inline-flex rounded-lg bg-azul-claro p-2.5 text-azul group-hover:bg-azul group-hover:text-white">
                <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={icone} /></svg>
              </span>
              <span className="block text-base font-semibold">{nome}</span>
              <span className="mt-1 block text-suave">{texto}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <section className="rounded-xl border border-linha bg-white p-6">
          <h2 className="mb-4 text-xl font-bold">Como funciona</h2>
          <ol className="space-y-4">
            {passos.map(([nome, texto], i) => (
              <li key={nome} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-azul-escuro font-bold text-white">{i + 1}</span>
                <span><b className="block">{nome}</b><span className="text-suave">{texto}</span></span>
              </li>
            ))}
          </ol>
        </section>
        <section className="rounded-xl border border-linha bg-white p-6">
          <h2 className="mb-4 text-xl font-bold">Avisos à comunidade</h2>
          {avisos.length === 0 && <p className="rounded-lg bg-fundo p-4 text-suave">De momento não há avisos publicados.</p>}
          {avisos.slice(0, 4).map((a) => (
            <article key={a.id} className="mb-4 border-l-4 border-ocre pl-3">
              <h3 className="font-semibold">{a.titulo}</h3>
              <p>{a.texto}</p>
              <p className="text-suave">{a.data}</p>
            </article>
          ))}
        </section>
      </div>
      {/* ANCORA:portal-inicio */}
    </div>
  );
}