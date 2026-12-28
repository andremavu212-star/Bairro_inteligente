"use client";
import { useState } from "react";
import { useGuardado, semBairros, semActivos, semOcorrencias, campo, botao } from "@/lib/store";

export default function Situacao() {
  const [bairros] = useGuardado("bairros", semBairros);
  const [activos] = useGuardado("activos", semActivos);
  const [ocorrencias] = useGuardado("ocorrencias", semOcorrencias);
  const [municipio, setMunicipio] = useState("");
  const [responsavel, setResponsavel] = useState("");
  const dentro = (b: string) => !municipio || b.endsWith(`, ${municipio}`);
  const a = activos.filter((x) => dentro(x.bairro));
  const o = ocorrencias.filter((x) => dentro(x.bairro));
  const linhas = [
    ["Bairros registados", bairros.filter((b) => !municipio || b.municipio === municipio).length],
    ["Infraestruturas", a.length],
    ["Activos avariados", a.filter((x) => x.estado === "Avariado").length],
    ["Activos por avaliar", a.filter((x) => x.estado === "Por avaliar").length],
    ["Ocorrências registadas", o.length],
    ["Ocorrências resolvidas", o.filter((x) => x.estado === "Resolvida").length],
  ];
  return (
    <div className="max-w-3xl space-y-4">
      <div className="nao-imprimir flex flex-wrap gap-3">
        <select value={municipio} onChange={(e) => setMunicipio(e.target.value)} className={`${campo} max-w-60`}>
          <option value="">Toda a província</option>
          {[...new Set(bairros.map((b) => b.municipio))].map((m) => <option key={m}>{m}</option>)}
        </select>
        <input value={responsavel} onChange={(e) => setResponsavel(e.target.value)} placeholder="Responsável" className={`${campo} max-w-60`} />
        <button className={botao} onClick={() => window.print()}>Imprimir ou guardar PDF</button>
      </div>
      <article className="space-y-3 border border-linha bg-white p-8">
        <h1 className="text-2xl font-semibold">Relatório de situação territorial</h1>
        <p suppressHydrationWarning>Território: {municipio || "Icolo e Bengo"}. Período: todos os registos até {new Date().toLocaleDateString("pt-PT")}.</p>
        <p>Entidade: a indicar. Responsável: {responsavel || "a indicar"}.</p>
        <table className="w-full text-left">
          <tbody className="divide-y divide-linha">
            {linhas.map(([nome, valor]) => <tr key={nome}><td className="py-2">{nome}</td><td className="py-2 text-right font-semibold">{valor}</td></tr>)}
          </tbody>
        </table>
        <p className="text-suave">Fonte: registos locais do sistema em demonstração. Limitações: dados não verificados e levantamento territorial incompleto.</p>
      </article>
    </div>
  );
}