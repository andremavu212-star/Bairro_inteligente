"use client";
import Link from "next/link";
import { useCentral, hoje } from "@/lib/central";
import { fechados, municipios } from "@/lib/fluxo";
import { useGuardado, semActivos } from "@/lib/store";

const fases: [string, string[]][] = [
  ["Por validar", ["Aberta", "Em validação"]],
  ["Por atribuir", ["Validada", "Reaberta"]],
  ["Em trabalho", ["Atribuída", "Em execução", "Suspensa"]],
  ["Por verificar", ["Em verificação"]],
  ["Resolvidas", ["Resolvida"]],
  // ANCORA:painel-fases
];

function curva(i: number) {
  const p = Array.from({ length: 72 }, (_, k) => {
    const a = (k / 72) * Math.PI * 2;
    const r = (25 + i * 30) * (1 + 0.13 * Math.sin(3 * a + i * 0.3) + 0.07 * Math.sin(5 * a - i * 0.45));
    return `${(880 + r * Math.cos(a) * 1.3).toFixed(1)} ${(90 + r * Math.sin(a)).toFixed(1)}`;
  });
  return `M${p.join("L")}Z`;
}

export default function VisaoGeral() {
  const { lista } = useCentral();
  const [activos] = useGuardado("activos", semActivos);
  const abertas = lista.filter((o) => !fechados.includes(o.estado));
  const atrasada = (p: string | null) => !!p && p < hoje();
  const urgentes = [...abertas].sort((a, b) => (a.prazo ?? "9999").localeCompare(b.prazo ?? "9999")).slice(0, 5);
  const funcionais = activos.filter((a) => a.estado === "Funcional").length;
  const avariados = activos.filter((a) => a.estado === "Avariado").length;
  const largura = (n: number) => `${activos.length ? (n / activos.length) * 100 : 0}%`;

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl text-white"
        style={{ background: "radial-gradient(120% 140% at 80% 10%, #17457c 0%, #0b2545 55%, #07182f 100%)" }}>
        <svg aria-hidden="true" viewBox="0 0 1100 300" preserveAspectRatio="xMaxYMid slice" className="absolute inset-0 h-full w-full" fill="none">
          {Array.from({ length: 10 }, (_, i) => <path key={i} d={curva(i)} stroke={i === 3 ? "#e3a72f" : "#9cc4f0"} strokeOpacity={i === 3 ? 0.4 : 0.14} />)}
        </svg>
        <div className="relative p-6 md:p-8">
          <p className="text-2xl font-bold">Visão geral do Icolo e Bengo</p>
          <p className="text-white/75">{abertas.length} pedidos por fechar, {abertas.filter((o) => atrasada(o.prazo)).length} fora do prazo.</p>
          <ol className="mt-6 grid grid-cols-2 gap-x-2 gap-y-4 md:grid-cols-5">
            {fases.map(([nome, estados]) => (
              <li key={nome}>
                <Link href="/ocorrencias" className="block border-t-4 border-ocre pt-2 hover:bg-white/10">
                  <b className="block text-4xl">{lista.filter((o) => estados.includes(o.estado)).length}</b>
                  <span className="text-white/80">{nome}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <section className="rounded-xl border border-linha bg-white p-5">
          <h2 className="mb-2 text-lg font-bold">A tratar primeiro</h2>
          {urgentes.length === 0 && <p className="text-suave">Não há pedidos por fechar.</p>}
          {urgentes.map((o) => (
            <Link key={o.id} href="/ocorrencias" className="flex justify-between gap-3 border-t border-linha py-3 hover:bg-fundo">
              <span><b className="block">{o.categoria}</b><span className="text-suave">{o.bairro}, {o.municipio}. {o.estado}</span></span>
              <span className={atrasada(o.prazo) ? "font-semibold text-critico" : "text-suave"}>{o.prazo ? o.prazo.split("-").reverse().join("/") : "Sem prazo"}</span>
            </Link>
          ))}
        </section>
        <section className="rounded-xl border border-linha bg-white p-5">
          <h2 className="mb-3 text-lg font-bold">Infraestruturas</h2>
          <p><b className="text-3xl">{activos.length}</b> registadas</p>
          <div className="my-3 flex h-3 overflow-hidden rounded-full bg-linha">
            <div className="bg-positivo" style={{ width: largura(funcionais) }} />
            <div className="bg-critico" style={{ width: largura(avariados) }} />
          </div>
          <p className="text-positivo">{funcionais} funcionais</p>
          <p className="text-critico">{avariados} avariadas</p>
          <p className="text-suave">{activos.length - funcionais - avariados} noutros estados</p>
        </section>
      </div>

      <section className="overflow-x-auto rounded-xl border border-linha bg-white">
        <table className="w-full text-left">
          <thead><tr>{["Município", "Infraestruturas", "Pedidos por fechar", "Fora do prazo"].map((c) => <th key={c} className="px-5 py-3">{c}</th>)}</tr></thead>
          <tbody className="divide-y divide-linha">
            {municipios.map((m) => {
              const p = abertas.filter((o) => o.municipio === m);
              return (
                <tr key={m}>
                  <td className="px-5 py-3 font-semibold">{m}</td>
                  <td className="px-5 py-3">{activos.filter((a) => a.bairro.endsWith(`, ${m}`)).length}</td>
                  <td className="px-5 py-3">{p.length}</td>
                  <td className="px-5 py-3">{p.filter((o) => atrasada(o.prazo)).length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      {/* ANCORA:painel */}
    </div>
  );
}