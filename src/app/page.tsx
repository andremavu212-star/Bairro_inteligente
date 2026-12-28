"use client";
import { ResumoCentral } from "@/components/ResumoCentral";
import { useGuardado, semBairros, semActivos, semOcorrencias } from "@/lib/store";

export default function VisaoGeral() {
  const [bairros] = useGuardado("bairros", semBairros);
  const [activos] = useGuardado("activos", semActivos);
  const [ocorrencias] = useGuardado("ocorrencias", semOcorrencias);
  const fechadas = ["Resolvida", "Rejeitada"];
  const abertas = ocorrencias.filter((o) => !fechadas.includes(o.estado));
  const indicadores = [
    ["Bairros", bairros.length],
    ["Infraestruturas", activos.length],
    ["Activos avariados", activos.filter((a) => a.estado === "Avariado").length],
    ["Ocorrências por fechar", abertas.length],
    ["Ocorrências resolvidas", ocorrencias.filter((o) => o.estado === "Resolvida").length],
  ];
  const municipios = [...new Set(bairros.map((b) => b.municipio))];

  return (
    <div className="max-w-5xl space-y-8">
      <header>
        <h1 className="text-2xl font-semibold">Visão geral</h1>
        <p className="text-suave">Dados registados neste navegador, todos os períodos.</p>
      </header>
      <dl className="grid grid-cols-2 gap-px border border-linha bg-linha lg:grid-cols-5">
        {indicadores.map(([nome, valor]) => (
          <div key={nome} className="bg-white px-4 py-4">
            <dt className="text-sm text-suave">{nome}</dt>
            <dd className="text-3xl font-semibold text-azul-escuro">{valor}</dd>
          </div>
        ))}
      </dl>
      <section>
        <h2 className="mb-3 font-semibold">Por município</h2>
        <ul className="divide-y divide-linha border border-linha bg-white">
          {municipios.length === 0 && <li className="p-5 text-suave">Regista um bairro para começar.</li>}
          {municipios.map((m) => (
            <li key={m} className="flex justify-between px-5 py-3">
              <b>{m}</b>
              <span className="text-suave">Activos: {activos.filter((a) => a.bairro.endsWith(`, ${m}`)).length}. Por fechar: {abertas.filter((o) => o.bairro.endsWith(`, ${m}`)).length}</span>
            </li>
          ))}
        </ul>
      </section>
      <ResumoCentral />
      {/* ANCORA:painel */}
    </div>
  );
}
